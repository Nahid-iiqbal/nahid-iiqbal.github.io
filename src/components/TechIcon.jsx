import {
  Atom,
  Boxes,
  Compass,
  Cpu,
  Database,
  Flame,
  Globe,
  Layers,
  MapPin,
  ScanEye,
  Server,
  Terminal,
  Wind,
} from 'lucide-react';

export default function TechIcon({ name, className = 'h-4 w-4' }) {
  switch (name) {
    case 'C++':
      return (
        <span className="font-mono text-[10px] font-bold tracking-tighter text-sky-400">
          C++
        </span>
      );
    case 'TypeScript':
      return (
        <span className="font-mono text-[10px] font-bold text-blue-400">TS</span>
      );
    case 'JavaScript':
      return (
        <span className="font-mono text-[10px] font-bold text-amber-300">JS</span>
      );
    case 'Python':
      return (
        <span className="font-mono text-[10px] font-bold text-emerald-400">PY</span>
      );
    case 'Java':
      return (
        <span className="font-mono text-[10px] font-bold text-orange-400">JV</span>
      );
    case 'SQL':
    case 'PostgreSQL':
      return <Database className={`${className} text-sky-400`} />;
    case 'React':
      return <Atom className={`${className} text-cyan-400`} />;
    case 'Node.js':
      return <Server className={`${className} text-emerald-400`} />;
    case 'Express':
      return <Layers className={`${className} text-slate-300`} />;
    case 'CesiumJS':
      return <Globe className={`${className} text-cyan-300`} />;
    case 'Leaflet':
      return <MapPin className={`${className} text-emerald-300`} />;
    case 'Tailwind CSS':
      return <Wind className={`${className} text-sky-400`} />;
    case 'Qt6':
      return <Boxes className={`${className} text-emerald-400`} />;
    case 'JavaFX':
      return <Compass className={`${className} text-orange-300`} />;
    case 'OpenCV':
      return <ScanEye className={`${className} text-indigo-400`} />;
    case 'PyTorch':
      return <Flame className={`${className} text-orange-400`} />;
    case 'Multithreading':
      return <Cpu className={`${className} text-cyan-400`} />;
    case 'Linux':
      return <Terminal className={`${className} text-amber-300`} />;
    default:
      return <Cpu className={`${className} text-slate-400`} />;
  }
}
