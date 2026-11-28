import { useCallback, useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { GitCompare, MapPin, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  buildFallbackGeoGraph,
  createSearchState,
  findNearestNode,
  parseOverpassGeoGraph,
  stepSearch,
} from '../utils/pathfinding';
import { Reveal } from './reveal';

const DHAKA_CENTER = [90.396, 23.738];
const OSM_CACHE_KEY = 'dhaka_maplibre_osm_v1';

const DARK_BASEMAP_STYLE = {
  version: 8,
  sources: {
    'carto-dark': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap © CARTO',
    },
  },
  layers: [
    {
      id: 'carto-dark-layer',
      type: 'raster',
      source: 'carto-dark',
      paint: {
        'raster-opacity': 0.72,
        'raster-brightness-max': 0.75,
        'raster-contrast': 0.15,
      },
    },
  ],
};

function hasWebGL2() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}

function fallbackProject(lng, lat, width, height) {
  const minLng = 90.355;
  const maxLng = 90.425;
  const minLat = 23.715;
  const maxLat = 23.795;
  const padX = Math.max(24, width * 0.04);
  const padY = Math.max(20, height * 0.06);
  const drawW = Math.max(200, width - padX * 2);
  const drawH = Math.max(160, height - padY * 2);

  return {
    x: padX + ((lng - minLng) / (maxLng - minLng)) * drawW,
    y: padY + ((maxLat - lat) / (maxLat - minLat)) * drawH,
  };
}

function fallbackUnproject(x, y, width, height) {
  const minLng = 90.355;
  const maxLng = 90.425;
  const minLat = 23.715;
  const maxLat = 23.795;
  const padX = Math.max(24, width * 0.04);
  const padY = Math.max(20, height * 0.06);
  const drawW = Math.max(200, width - padX * 2);
  const drawH = Math.max(160, height - padY * 2);

  return {
    lng: minLng + ((x - padX) / drawW) * (maxLng - minLng),
    lat: maxLat - ((y - padY) / drawH) * (maxLat - minLat),
  };
}

export default function RealMapDijkstra() {
  const mapContainerRef = useRef(null);
  const canvasRef = useRef(null);
  const mapRef = useRef(null);

  const graphRef = useRef(buildFallbackGeoGraph());
  const startIdRef = useRef(2); // BUET / Polashi
  const targetIdRef = useRef(50); // Gulshan 1
  const searchRef = useRef(null);
  const runningRef = useRef(false);
  const pathProgressRef = useRef(0);
  const rafRef = useRef(null);

  const [mode, setMode] = useState('dijkstra'); // 'dijkstra' | 'astar' | 'compare'
  const [clickTarget, setClickTarget] = useState('start'); // 'start' | 'target'
  const [speed, setSpeed] = useState(3);
  const [running, setRunning] = useState(false);
  const [graphSource, setGraphSource] = useState('bundled');
  const [telemetry, setTelemetry] = useState({
    visited: 0,
    queueSize: 0,
    distanceKm: 0,
    elapsedMs: 0,
    dijkstraVisited: null,
    astarVisited: null,
  });

  const speedRef = useRef(speed);
  const modeRef = useRef(mode);
  const clickTargetRef = useRef(clickTarget);
  const comparePhaseRef = useRef('dijkstra');

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    clickTargetRef.current = clickTarget;
  }, [clickTarget]);

  const drawFrame = useCallback(() => {
    const map = mapRef.current;
    const canvas = canvasRef.current;
    const graph = graphRef.current;
    if (!canvas || !graph) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Project all nodes using MapLibre when available, or 2D geo-projection fallback
    const projected = graph.nodes.map((n) =>
      map ? map.project([n.lng, n.lat]) : fallbackProject(n.lng, n.lat, width, height),
    );

    // Draw base road network subtly
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
    ctx.beginPath();
    for (const { a, b } of graph.edges) {
      const pa = projected[a];
      const pb = projected[b];
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    }
    ctx.stroke();

    const search = searchRef.current;
    if (search) {
      // Build fast edge lookup by key
      const edgeByKey = new Map();
      for (const e of graph.edges) {
        const k = e.a < e.b ? `${e.a}-${e.b}` : `${e.b}-${e.a}`;
        edgeByKey.set(k, e);
      }

      // Draw visited road segments in glowing electric cyan
      if (search.visitedEdges.length > 0) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const k of search.visitedEdges) {
          const e = edgeByKey.get(k);
          if (!e) continue;
          const pa = projected[e.a];
          const pb = projected[e.b];
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
        }
        ctx.stroke();
      }

      // Brighter flash on active frontier edges (#67e8f9)
      if (search.frontierEdges.length > 0) {
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#67e8f9';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        for (const k of search.frontierEdges) {
          const e = edgeByKey.get(k);
          if (!e) continue;
          const pa = projected[e.a];
          const pb = projected[e.b];
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Animate reconstructed shortest path in thick glowing amber/gold (#fbbf24)
      if (search.done && search.found && search.pathNodes.length >= 2) {
        const totalSegs = search.pathNodes.length - 1;
        const limit = Math.min(totalSegs, pathProgressRef.current);
        const fullSegs = Math.floor(limit);
        const partial = limit - fullSegs;

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 12;
        ctx.beginPath();

        const p0 = projected[search.pathNodes[0]];
        ctx.moveTo(p0.x, p0.y);

        for (let i = 0; i < fullSegs; i += 1) {
          const pn = projected[search.pathNodes[i + 1]];
          ctx.lineTo(pn.x, pn.y);
        }

        if (fullSegs < totalSegs && partial > 0) {
          const pa = projected[search.pathNodes[fullSegs]];
          const pb = projected[search.pathNodes[fullSegs + 1]];
          ctx.lineTo(pa.x + (pb.x - pa.x) * partial, pa.y + (pb.y - pa.y) * partial);
        }

        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }

    // Draw Start (emerald) & Target (rose/amber) markers
    const startProj = projected[startIdRef.current];
    const targetProj = projected[targetIdRef.current];

    if (startProj) {
      ctx.beginPath();
      ctx.arc(startProj.x, startProj.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(startProj.x, startProj.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }

    if (targetProj) {
      ctx.beginPath();
      ctx.arc(targetProj.x, targetProj.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(targetProj.x, targetProj.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }
  }, []);

  const resetSimulation = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    searchRef.current = null;
    pathProgressRef.current = 0;
    setTelemetry({
      visited: 0,
      queueSize: 0,
      distanceKm: 0,
      elapsedMs: 0,
      dijkstraVisited: null,
      astarVisited: null,
    });
    drawFrame();
  }, [drawFrame]);

  const startSearch = useCallback(
    (algoOverride = null) => {
      const graph = graphRef.current;
      if (!graph) return;

      const activeAlgo =
        algoOverride || (modeRef.current === 'compare' ? 'dijkstra' : modeRef.current);

      if (!algoOverride && modeRef.current === 'compare') {
        comparePhaseRef.current = 'dijkstra';
      }

      searchRef.current = createSearchState(
        graph,
        startIdRef.current,
        targetIdRef.current,
        activeAlgo,
      );
      pathProgressRef.current = 0;
      runningRef.current = true;
      setRunning(true);
    },
    [],
  );

  // Initialize MapLibre GL (with graceful 2D fallback if WebGL2 is unavailable) + Overpass OSM fetch + animation loop
  useEffect(() => {
    if (!mapContainerRef.current) return undefined;

    let map = null;
    if (hasWebGL2()) {
      try {
        map = new MapLibreMap({
          container: mapContainerRef.current,
          style: DARK_BASEMAP_STYLE,
          center: DHAKA_CENTER,
          zoom: 13.2,
          attributionControl: false,
        });
        mapRef.current = map;

        map.addControl(new NavigationControl({ showCompass: false }), 'top-right');

        const handleMoveOrZoom = () => drawFrame();
        map.on('move', handleMoveOrZoom);
        map.on('zoom', handleMoveOrZoom);
        map.on('resize', handleMoveOrZoom);
        map.on('load', handleMoveOrZoom);

        map.on('click', (e) => {
          const graph = graphRef.current;
          if (!graph || runningRef.current) return;
          const nearest = findNearestNode(graph.nodes, e.lngLat.lat, e.lngLat.lng);
          if (clickTargetRef.current === 'start') {
            startIdRef.current = nearest;
            setClickTarget('target');
          } else {
            targetIdRef.current = nearest;
            setClickTarget('start');
          }
          searchRef.current = null;
          pathProgressRef.current = 0;
          drawFrame();
        });
      } catch {
        map = null;
        mapRef.current = null;
      }
    }

    // Fallback click handler on canvas container when WebGL2 is unavailable
    const containerEl = mapContainerRef.current;
    const handleFallbackClick = (e) => {
      if (mapRef.current || runningRef.current) return;
      const graph = graphRef.current;
      const canvas = canvasRef.current;
      if (!graph || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const { lat, lng } = fallbackUnproject(
        e.clientX - rect.left,
        e.clientY - rect.top,
        rect.width,
        rect.height,
      );
      const nearest = findNearestNode(graph.nodes, lat, lng);
      if (clickTargetRef.current === 'start') {
        startIdRef.current = nearest;
        setClickTarget('target');
      } else {
        targetIdRef.current = nearest;
        setClickTarget('start');
      }
      searchRef.current = null;
      pathProgressRef.current = 0;
      drawFrame();
    };

    if (!map) {
      containerEl.addEventListener('click', handleFallbackClick);
      drawFrame();
    }

    // Fetch live OpenStreetMap roads via Overpass API
    let cancelled = false;
    const fetchOsmRoads = async () => {
      try {
        const cached = sessionStorage.getItem(OSM_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          const osmGraph = parseOverpassGeoGraph(parsed);
          if (osmGraph && !cancelled) {
            graphRef.current = osmGraph;
            startIdRef.current = findNearestNode(osmGraph.nodes, 23.7261, 90.3925); // BUET
            targetIdRef.current = findNearestNode(osmGraph.nodes, 23.7495, 90.4095); // Hatirjheel/Rampura
            setGraphSource('osm');
            drawFrame();
            return;
          }
        }

        const bbox = '23.720,90.382,23.754,90.416';
        const query = `[out:json][timeout:10];(way["highway"~"trunk|primary|secondary|tertiary"](${bbox}););out body;>;out skel qt;`;
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: `data=${encodeURIComponent(query)}`,
        });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        const osmGraph = parseOverpassGeoGraph(json);
        if (!osmGraph || cancelled) return;

        try {
          sessionStorage.setItem(OSM_CACHE_KEY, JSON.stringify(json));
        } catch {
          // Ignore storage quota errors
        }

        graphRef.current = osmGraph;
        startIdRef.current = findNearestNode(osmGraph.nodes, 23.7261, 90.3925);
        targetIdRef.current = findNearestNode(osmGraph.nodes, 23.7495, 90.4095);
        setGraphSource('osm');
        drawFrame();
      } catch {
        // Keep bundled fallback Dhaka road graph
      }
    };

    fetchOsmRoads();

    // Main rAF simulation loop
    const tick = () => {
      const search = searchRef.current;
      const graph = graphRef.current;

      if (runningRef.current && search && graph) {
        if (!search.done) {
          const steps = speedRef.current;
          for (let i = 0; i < steps && !search.done; i += 1) {
            stepSearch(graph, search);
          }

          setTelemetry((prev) => ({
            ...prev,
            visited: search.visitedCount,
            queueSize: search.heap.size,
            distanceKm: search.done && search.found ? search.totalKm : prev.distanceKm,
            elapsedMs: search.done ? search.elapsedMs : performance.now() - search.startedAt,
          }));
        } else if (search.found && pathProgressRef.current < search.pathNodes.length - 1) {
          pathProgressRef.current = Math.min(
            search.pathNodes.length - 1,
            pathProgressRef.current + Math.max(0.6, speedRef.current * 0.35),
          );
        } else {
          // Search & path animation finished
          if (modeRef.current === 'compare' && comparePhaseRef.current === 'dijkstra') {
            const dVisited = search.visitedCount;
            setTelemetry((prev) => ({ ...prev, dijkstraVisited: dVisited }));
            comparePhaseRef.current = 'astar';
            startSearch('astar');
          } else {
            if (modeRef.current === 'compare' && comparePhaseRef.current === 'astar') {
              setTelemetry((prev) => ({ ...prev, astarVisited: search.visitedCount }));
            }
            runningRef.current = false;
            setRunning(false);
          }
        }
        drawFrame();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      containerEl.removeEventListener('click', handleFallbackClick);
      if (map) {
        map.remove();
      }
      mapRef.current = null;
    };
  }, [drawFrame, startSearch]);

  return (
    <section
      id="map-sim"
      className="flex min-h-[100svh] flex-col justify-center border-t border-[#1e293b]/50 py-6 md:h-[100svh] md:py-8"
    >
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Live Geospatial Routing • {graphSource === 'osm' ? 'OpenStreetMap' : 'Dhaka Graph'}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
              Real-Map Dijkstra Simulation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Algorithm Mode */}
            <div className="flex rounded-xl border border-[#1e293b] bg-[#0f131c] p-1 font-mono text-[11px]">
              {[
                { id: 'dijkstra', label: 'Dijkstra' },
                { id: 'astar', label: 'A*' },
                { id: 'compare', label: 'Compare' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={running}
                  onClick={() => setMode(opt.id)}
                  className={`rounded-lg px-2.5 py-1 transition-colors ${
                    mode === opt.id
                      ? 'bg-cyan-400 font-semibold text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startSearch()}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 font-mono text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-colors hover:bg-cyan-300 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Run {mode === 'astar' ? 'A*' : mode === 'compare' ? 'Compare' : 'Dijkstra'}
            </button>

            <button
              type="button"
              onClick={resetSimulation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1e293b] bg-[#0f131c] px-3 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </Reveal>

      {/* Interactive Map + Synchronized Canvas Overlay */}
      <div
        data-lenis-prevent
        className="relative mt-4 h-[430px] w-full overflow-hidden rounded-2xl border border-[#1e293b] bg-[#090b10] md:h-[460px]"
      >
        <div ref={mapContainerRef} className="h-full w-full" />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Top-left Click Mode Indicator & Speed Slider */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-[#1e293b] bg-[#090b10]/90 px-3 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setClickTarget((prev) => (prev === 'start' ? 'target' : 'start'))}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-200"
          >
            <MapPin
              className={`h-3.5 w-3.5 ${
                clickTarget === 'start' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            />
            <span>
              Click map to set:{' '}
              <strong
                className={clickTarget === 'start' ? 'text-emerald-400' : 'text-rose-400'}
              >
                {clickTarget === 'start' ? 'Start' : 'Target'}
              </strong>
            </span>
          </button>

          <span className="h-3.5 w-px bg-[#1e293b]" />

          <label className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
            <span>Speed: {speed}x</span>
            <input
              type="range"
              min="1"
              max="20"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="h-1 w-20 accent-cyan-400"
            />
          </label>
        </div>

        {/* Bottom Live Monospace Telemetry */}
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1e293b] bg-[#090b10]/90 px-4 py-2.5 font-mono text-[11px] backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-5">
            <span>
              <span className="text-slate-500">Visited: </span>
              <span className="text-cyan-300">{telemetry.visited}</span>
            </span>
            <span>
              <span className="text-slate-500">Queue: </span>
              <span className="text-sky-300">{telemetry.queueSize}</span>
            </span>
            <span>
              <span className="text-slate-500">Distance: </span>
              <span className="text-amber-300">{telemetry.distanceKm.toFixed(2)} km</span>
            </span>
            <span>
              <span className="text-slate-500">Elapsed: </span>
              <span className="text-slate-200">{Math.round(telemetry.elapsedMs)} ms</span>
            </span>
          </div>

          {(telemetry.dijkstraVisited !== null || telemetry.astarVisited !== null) && (
            <div className="flex items-center gap-3 text-[11px]">
              <GitCompare className="h-3.5 w-3.5 text-cyan-400" />
              {telemetry.dijkstraVisited !== null && (
                <span className="text-slate-300">
                  Dijkstra: <strong className="text-cyan-300">{telemetry.dijkstraVisited}</strong>
                </span>
              )}
              {telemetry.astarVisited !== null && (
                <span className="text-slate-300">
                  A*: <strong className="text-amber-300">{telemetry.astarVisited}</strong>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
