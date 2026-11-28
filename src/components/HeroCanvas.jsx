import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { CITY_NODES, CITY_ROADS } from '../data/dhakaMapData';

const OSM_CACHE_KEY = 'dhaka_osm_roads_v1';
const BBOX = '23.720,90.380,23.752,90.415'; // Central Dhaka (BUET, Shahbagh, Dhanmondi, Motijheel)

function projectNormalized(rawNodes, rawEdges, width, height) {
  const padX = Math.max(20, width * 0.03);
  const padY = Math.max(18, height * 0.05);
  const drawW = Math.max(200, width - padX * 2);
  const drawH = Math.max(160, height - padY * 2);

  const nodes = rawNodes.map((n, idx) => ({
    id: idx,
    name: n.name || '',
    x: padX + n.nx * drawW,
    y: padY + n.ny * drawH,
  }));

  const adj = Array.from({ length: nodes.length }, () => []);
  const edges = [];

  for (const [a, b, isArterial] of rawEdges) {
    if (a === b || !nodes[a] || !nodes[b]) continue;
    const dist = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
    const w = isArterial ? dist * 0.65 : dist;
    adj[a].push({ to: b, w });
    adj[b].push({ to: a, w });
    edges.push({ a, b, isArterial });
  }

  return { nodes, adj, edges };
}

function buildFallbackData() {
  return {
    rawNodes: CITY_NODES.map((n) => ({ name: n.name, nx: n.x, ny: n.y })),
    rawEdges: CITY_ROADS,
  };
}

function parseOsmOverpass(data) {
  if (!data?.elements) return null;
  const nodeMap = new Map();
  const ways = [];

  for (const el of data.elements) {
    if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
      nodeMap.set(el.id, { lat: el.lat, lon: el.lon });
    } else if (el.type === 'way' && Array.isArray(el.nodes) && el.nodes.length >= 2) {
      ways.push(el);
    }
  }

  if (ways.length === 0) return null;

  // Build adjacency on OSM node IDs to extract largest connected component
  const usedIds = new Set();
  const osmAdj = new Map();
  const rawOsmEdges = [];

  for (const way of ways) {
    const hw = way.tags?.highway || '';
    const isArterial = hw === 'trunk' || hw === 'primary';
    for (let i = 0; i < way.nodes.length - 1; i += 1) {
      const u = way.nodes[i];
      const v = way.nodes[i + 1];
      if (!nodeMap.has(u) || !nodeMap.has(v) || u === v) continue;
      usedIds.add(u);
      usedIds.add(v);
      if (!osmAdj.has(u)) osmAdj.set(u, []);
      if (!osmAdj.has(v)) osmAdj.set(v, []);
      osmAdj.get(u).push(v);
      osmAdj.get(v).push(u);
      rawOsmEdges.push([u, v, isArterial]);
    }
  }

  // Find largest connected component so every Dijkstra run is reachable
  const visited = new Set();
  let bestComp = [];
  for (const id of usedIds) {
    if (visited.has(id)) continue;
    const comp = [];
    const q = [id];
    visited.add(id);
    while (q.length > 0) {
      const curr = q.shift();
      comp.push(curr);
      for (const nxt of osmAdj.get(curr) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          q.push(nxt);
        }
      }
    }
    if (comp.length > bestComp.length) bestComp = comp;
  }

  if (bestComp.length < 20) return null;

  const compSet = new Set(bestComp);
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;

  for (const id of bestComp) {
    const { lat, lon } = nodeMap.get(id);
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
  }

  const latSpan = Math.max(0.001, maxLat - minLat);
  const lonSpan = Math.max(0.001, maxLon - minLon);

  const idToIdx = new Map();
  const rawNodes = bestComp.map((id, idx) => {
    idToIdx.set(id, idx);
    const { lat, lon } = nodeMap.get(id);
    return {
      name: '',
      nx: (lon - minLon) / lonSpan,
      ny: 1 - (lat - minLat) / latSpan,
    };
  });

  const rawEdges = [];
  const edgeDedup = new Set();
  for (const [u, v, isArterial] of rawOsmEdges) {
    if (!compSet.has(u) || !compSet.has(v)) continue;
    const a = idToIdx.get(u);
    const b = idToIdx.get(v);
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (edgeDedup.has(key)) continue;
    edgeDedup.add(key);
    rawEdges.push([a, b, isArterial]);
  }

  return { rawNodes, rawEdges };
}

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function initDijkstra(graph, width, height, prevPair = null) {
  const { nodes, adj } = graph;
  if (nodes.length < 4) return null;

  const minSeparation = Math.hypot(width, height) * 0.38;
  let source = 0;
  let target = nodes.length - 1;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const s = Math.floor(Math.random() * nodes.length);
    if (adj[s].length === 0) continue;

    const far = nodes.filter(
      (n) =>
        n.id !== s &&
        adj[n.id].length > 0 &&
        Math.hypot(n.x - nodes[s].x, n.y - nodes[s].y) >= minSeparation,
    );
    const pool = far.length > 0 ? far : nodes.filter((n) => n.id !== s && adj[n.id].length > 0);
    if (pool.length > 0) {
      const t = pool[Math.floor(Math.random() * pool.length)].id;
      if (!prevPair || s !== prevPair.source || t !== prevPair.target) {
        source = s;
        target = t;
        break;
      }
    }
  }

  const dist = new Array(nodes.length).fill(Infinity);
  const prev = new Array(nodes.length).fill(-1);
  dist[source] = 0;

  return {
    source,
    target,
    dist,
    prev,
    visited: new Set(),
    frontier: new Set([source]),
    relaxedEdges: new Set(),
    activeEdges: [],
    pathEdges: new Set(),
    pathNodes: new Set(),
    pathList: [],
    done: false,
    doneAt: 0,
  };
}

function stepDijkstra(graph, state, now = performance.now()) {
  if (!state || state.done) return;

  let u = -1;
  let best = Infinity;
  for (const id of state.frontier) {
    if (!state.visited.has(id) && state.dist[id] < best) {
      best = state.dist[id];
      u = id;
    }
  }

  state.activeEdges = [];

  if (u === -1 || u === state.target) {
    state.done = true;
    state.doneAt = now;
    if (u === state.target) {
      state.visited.add(u);
      const ordered = [];
      let curr = state.target;
      while (curr !== -1) {
        ordered.push(curr);
        state.pathNodes.add(curr);
        const p = state.prev[curr];
        if (p !== -1) {
          state.pathEdges.add(edgeKey(curr, p));
        }
        curr = p;
      }
      state.pathList = ordered.reverse();
    }
    return;
  }

  state.frontier.delete(u);
  state.visited.add(u);

  for (const { to, w } of graph.adj[u]) {
    if (state.visited.has(to)) continue;
    const alt = state.dist[u] + w;
    state.activeEdges.push(edgeKey(u, to));
    state.relaxedEdges.add(edgeKey(u, to));
    if (alt < state.dist[to]) {
      state.dist[to] = alt;
      state.prev[to] = u;
      state.frontier.add(to);
    }
  }
}

export default function HeroCanvas() {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId;
    let width = 0;
    let height = 0;
    let mapData = buildFallbackData();
    let isRealOsm = false;
    let graph = null;
    let state = null;
    let lastStep = 0;
    let cancelled = false;

    const STEP_INTERVAL_MS = 18;
    const HOLD_PATH_MS = 2200;

    const rebuild = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      graph = projectNormalized(mapData.rawNodes, mapData.rawEdges, width, height);
      state = initDijkstra(graph, width, height);

      if (prefersReducedMotion && graph && state) {
        while (!state.done) {
          stepDijkstra(graph, state, performance.now());
        }
      }
    };

    // Load real OpenStreetMap road network for Central Dhaka (BUET/Shahbagh/Dhanmondi)
    const loadRealOsmMap = async () => {
      try {
        const cached = sessionStorage.getItem(OSM_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.rawNodes?.length && parsed?.rawEdges?.length) {
            mapData = parsed;
            isRealOsm = true;
            rebuild();
            return;
          }
        }

        const query = `[out:json][timeout:10];(way["highway"~"trunk|primary|secondary|tertiary"](${BBOX}););out body;>;out skel qt;`;
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: `data=${encodeURIComponent(query)}`,
        });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        const osmGraph = parseOsmOverpass(json);
        if (!osmGraph || cancelled) return;

        mapData = osmGraph;
        isRealOsm = true;
        try {
          sessionStorage.setItem(OSM_CACHE_KEY, JSON.stringify(osmGraph));
        } catch {
          // Ignore storage quota errors
        }
        rebuild();
      } catch {
        // Keep embedded Dhaka road graph fallback if offline or rate-limited
      }
    };

    const draw = (now) => {
      if (!graph || !state) return;

      if (!prefersReducedMotion) {
        const stepsPerTick = isRealOsm ? 8 : 2;
        if (!state.done && now - lastStep >= STEP_INTERVAL_MS) {
          for (let s = 0; s < stepsPerTick && !state.done; s += 1) {
            stepDijkstra(graph, state, now);
          }
          lastStep = now;
        } else if (state.done && now - state.doneAt >= HOLD_PATH_MS) {
          state = initDijkstra(graph, width, height, {
            source: state.source,
            target: state.target,
          });
          lastStep = now;
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Draw real road segments
      for (const { a, b, isArterial } of graph.edges) {
        const key = edgeKey(a, b);
        const na = graph.nodes[a];
        const nb = graph.nodes[b];

        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);

        if (state.pathEdges.has(key)) {
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.95)';
          ctx.lineWidth = 3;
          ctx.shadowColor = 'rgba(52, 211, 153, 0.85)';
          ctx.shadowBlur = 14;
        } else if (state.activeEdges.includes(key)) {
          ctx.strokeStyle = 'rgba(167, 139, 250, 0.9)';
          ctx.lineWidth = 1.8;
          ctx.shadowColor = 'rgba(139, 92, 246, 0.6)';
          ctx.shadowBlur = 6;
        } else if (state.relaxedEdges.has(key)) {
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.42)';
          ctx.lineWidth = isArterial ? 1.6 : 1.05;
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = isArterial
            ? 'rgba(51, 65, 85, 0.72)'
            : 'rgba(30, 41, 59, 0.55)';
          ctx.lineWidth = isArterial ? 1.5 : 0.85;
          ctx.shadowBlur = 0;
        }

        ctx.stroke();
      }

      ctx.shadowBlur = 0;

      // Traveling GPS pulse along shortest path
      if (!prefersReducedMotion && state.done && state.pathList.length >= 2) {
        const segCount = state.pathList.length - 1;
        const t = ((now - state.doneAt) / 1400) % 1;
        const scaled = t * segCount;
        const idx = Math.min(segCount - 1, Math.floor(scaled));
        const localT = scaled - idx;
        const from = graph.nodes[state.pathList[idx]];
        const to = graph.nodes[state.pathList[idx + 1]];
        const px = from.x + (to.x - from.x) * localT;
        const py = from.y + (to.y - from.y) * localT;

        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw source & destination pins
      const pulse = prefersReducedMotion ? 0 : (Math.sin(now * 0.005) + 1) * 0.5;
      for (const endpoint of [
        { id: state.source, color: '#22d3ee', ring: `rgba(34, 211, 238, ${0.55 - pulse * 0.25})`, label: 'SRC' },
        { id: state.target, color: '#34d399', ring: `rgba(52, 211, 153, ${0.55 - pulse * 0.25})`, label: 'DST' },
      ]) {
        const node = graph.nodes[endpoint.id];
        if (!node) continue;

        ctx.beginPath();
        ctx.arc(node.x, node.y, 10 + pulse * 5, 0, Math.PI * 2);
        ctx.strokeStyle = endpoint.ring;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = endpoint.color;
        ctx.shadowColor = endpoint.color;
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = endpoint.color;
        const alignRight = node.x > width * 0.78;
        ctx.textAlign = alignRight ? 'right' : 'left';
        ctx.fillText(
          node.name || endpoint.label,
          alignRight ? node.x - 12 : node.x + 12,
          node.y + 4,
        );
        ctx.textAlign = 'left';
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(draw);
      }
    };

    rebuild();
    loadRealOsmMap();
    animationId = requestAnimationFrame(draw);
    window.addEventListener('resize', rebuild);

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', rebuild);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full opacity-85 [mask-image:radial-gradient(ellipse_at_center,black_65%,transparent_98%)]"
    />
  );
}
