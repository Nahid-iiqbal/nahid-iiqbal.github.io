import { CITY_NODES, CITY_ROADS } from '../data/dhakaMapData';

const EARTH_RADIUS_KM = 6371;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export class MinHeap {
  constructor() {
    this.data = [];
  }

  get size() {
    return this.data.length;
  }

  push(item) {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop() {
    if (this.data.length === 0) return null;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  bubbleUp(idx) {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[i].priority >= this.data[parent].priority) break;
      [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
      i = parent;
    }
  }

  sinkDown(idx) {
    let i = idx;
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.data[left].priority < this.data[smallest].priority) {
        smallest = left;
      }
      if (right < n && this.data[right].priority < this.data[smallest].priority) {
        smallest = right;
      }
      if (smallest === i) break;
      [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
      i = smallest;
    }
  }
}

export function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

// Convert bundled Dhaka city graph into real lat/lng nodes & Haversine-weighted edges
export function buildFallbackGeoGraph() {
  const minLng = 90.355;
  const maxLng = 90.425;
  const minLat = 23.715;
  const maxLat = 23.795;

  const nodes = CITY_NODES.map((n, idx) => ({
    id: idx,
    name: n.name,
    lng: minLng + n.x * (maxLng - minLng),
    lat: maxLat - n.y * (maxLat - minLat),
  }));

  const adj = Array.from({ length: nodes.length }, () => []);
  const edges = [];

  for (const [a, b, isArterial] of CITY_ROADS) {
    const na = nodes[a];
    const nb = nodes[b];
    const w = haversineKm(na.lat, na.lng, nb.lat, nb.lng);
    adj[a].push({ to: b, w });
    adj[b].push({ to: a, w });
    edges.push({ a, b, w, isArterial });
  }

  return { nodes, adj, edges, source: 'fallback' };
}

export function parseOverpassGeoGraph(data) {
  if (!data?.elements) return null;
  const nodeMap = new Map();
  const ways = [];

  for (const el of data.elements) {
    if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
      nodeMap.set(el.id, { lat: el.lat, lng: el.lon });
    } else if (el.type === 'way' && Array.isArray(el.nodes) && el.nodes.length >= 2) {
      ways.push(el);
    }
  }

  if (ways.length === 0) return null;

  const osmAdj = new Map();
  const rawEdges = [];

  for (const way of ways) {
    const hw = way.tags?.highway || '';
    const isArterial = hw === 'trunk' || hw === 'primary';
    for (let i = 0; i < way.nodes.length - 1; i += 1) {
      const u = way.nodes[i];
      const v = way.nodes[i + 1];
      if (!nodeMap.has(u) || !nodeMap.has(v) || u === v) continue;
      if (!osmAdj.has(u)) osmAdj.set(u, []);
      if (!osmAdj.has(v)) osmAdj.set(v, []);
      osmAdj.get(u).push(v);
      osmAdj.get(v).push(u);
      rawEdges.push([u, v, isArterial]);
    }
  }

  // Extract largest connected component
  const visited = new Set();
  let bestComp = [];
  for (const id of osmAdj.keys()) {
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

  if (bestComp.length < 30) return null;

  const compSet = new Set(bestComp);
  const idToIdx = new Map();
  const nodes = bestComp.map((id, idx) => {
    idToIdx.set(id, idx);
    const { lat, lng } = nodeMap.get(id);
    return { id: idx, lat, lng, name: '' };
  });

  const adj = Array.from({ length: nodes.length }, () => []);
  const edges = [];
  const dedup = new Set();

  for (const [u, v, isArterial] of rawEdges) {
    if (!compSet.has(u) || !compSet.has(v)) continue;
    const a = idToIdx.get(u);
    const b = idToIdx.get(v);
    const key = edgeKey(a, b);
    if (dedup.has(key)) continue;
    dedup.add(key);

    const w = haversineKm(nodes[a].lat, nodes[a].lng, nodes[b].lat, nodes[b].lng);
    adj[a].push({ to: b, w });
    adj[b].push({ to: a, w });
    edges.push({ a, b, w, isArterial });
  }

  return { nodes, adj, edges, source: 'osm' };
}

export function findNearestNode(nodes, lat, lng) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < nodes.length; i += 1) {
    const d = haversineKm(lat, lng, nodes[i].lat, nodes[i].lng);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function createSearchState(graph, startId, targetId, algorithm = 'dijkstra') {
  const n = graph.nodes.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const settled = new Uint8Array(n);
  const heap = new MinHeap();

  dist[startId] = 0;
  const targetNode = graph.nodes[targetId];
  const h0 =
    algorithm === 'astar'
      ? haversineKm(graph.nodes[startId].lat, graph.nodes[startId].lng, targetNode.lat, targetNode.lng)
      : 0;
  heap.push({ id: startId, priority: h0 });

  return {
    algorithm,
    startId,
    targetId,
    dist,
    prev,
    settled,
    heap,
    visitedCount: 0,
    visitedEdges: [],
    frontierEdges: [],
    pathNodes: [],
    pathEdges: [],
    done: false,
    found: false,
    totalKm: 0,
    startedAt: performance.now(),
    elapsedMs: 0,
  };
}

export function stepSearch(graph, state) {
  if (!state || state.done) return;

  state.frontierEdges = [];

  while (state.heap.size > 0) {
    const top = state.heap.pop();
    const u = top.id;
    if (state.settled[u]) continue;

    state.settled[u] = 1;
    state.visitedCount += 1;

    if (state.prev[u] !== -1) {
      state.visitedEdges.push(edgeKey(u, state.prev[u]));
    }

    if (u === state.targetId) {
      state.done = true;
      state.found = true;
      state.totalKm = state.dist[u];
      state.elapsedMs = performance.now() - state.startedAt;

      const path = [];
      let curr = state.targetId;
      while (curr !== -1) {
        path.push(curr);
        curr = state.prev[curr];
      }
      path.reverse();
      state.pathNodes = path;
      for (let i = 0; i < path.length - 1; i += 1) {
        state.pathEdges.push(edgeKey(path[i], path[i + 1]));
      }
      return;
    }

    const targetNode = graph.nodes[state.targetId];
    for (const { to, w } of graph.adj[u]) {
      if (state.settled[to]) continue;
      const alt = state.dist[u] + w;
      state.frontierEdges.push(edgeKey(u, to));
      if (alt < state.dist[to]) {
        state.dist[to] = alt;
        state.prev[to] = u;
        const h =
          state.algorithm === 'astar'
            ? haversineKm(graph.nodes[to].lat, graph.nodes[to].lng, targetNode.lat, targetNode.lng)
            : 0;
        state.heap.push({ id: to, priority: alt + h });
      }
    }
    return;
  }

  state.done = true;
  state.found = false;
  state.elapsedMs = performance.now() - state.startedAt;
}
