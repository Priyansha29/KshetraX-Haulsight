import { Truck } from 'lucide-react';

function Wheel({ x, r = 8 }) {
  return (
    <g transform={`translate(${x} ${44 - r})`}>
      <circle r={r} fill="#14171a" stroke="#8b9196" strokeWidth="1.6" strokeDasharray="2 1" />
      <circle r={r * 0.59} fill="#5d6266" stroke="#25282b" />
      <circle r={r * 0.34} fill="#ffbd30" />
    </g>
  );
}

export default function VehicleIcon({ type }) {
  if (!['dumper', 'grader', 'excavator'].includes(type)) return <Truck className="amber" />;
  return (
    <svg viewBox="0 0 80 48" className="machine" fill="#ffbe2d" aria-hidden="true">
      <ellipse cx="40" cy="44" rx="35" ry="2" fill="#080a0b" opacity=".65" />
      {type === 'dumper' && <>
        <path d="M9 26h58v10H9z" fill="#b47813" />
        <path d="M3 9h45l6-5h18v4H56L43 27H14z" />
        <path d="M9 12h39L40 24H16z" fill="#d99216" />
        <path d="M17 11l6 14m3-14 4 14m6-14 1 14" stroke="#ffc344" strokeWidth="3" />
        <path d="M47 24l9-14h11l3 9 5 2v10H47z" />
        <path d="M58 12h7l2 7h-9zm-2 0-4 7h4zM68 23h7v6h-7z" fill="#26323a" />
        <path d="M67 20H53V10M3 9h44" stroke="#ffdf89" strokeWidth="2" fill="none" />
        <path d="M43 29h7v8h-7z" fill="#858889" />
        <Wheel x={24} r={10} /><Wheel x={60} r={10} />
      </>}
      {type === 'excavator' && <>
        <rect x="9" y="32" width="43" height="12" rx="6" fill="#35393d" stroke="#93999d" strokeWidth="2" strokeDasharray="3 1" />
        <path d="M14 38h32" stroke="#161a1e" strokeWidth="6" strokeLinecap="round" />
        <path d="M5 29v-9h20V10h10l6 12v7zM37 22L53 2l6 1 12 27h-5L55 10 41 28z" />
        <path d="M28 12h6l4 9H28zM9 22h10v4H9z" fill="#293338" />
        <path d="M65 29h8l2 11-14 2-5-4 8-1zM6 29h35v3H6z" fill="#c88b1d" />
        <path d="M40 18L52 4m7 6 9 13" stroke="#fff0bb" strokeWidth="1.5" />
      </>}
      {type === 'grader' && <>
        <path d="M2 20h22V7h13l4 16 27 2 4 9h-6l-3-5H36l-5 6H4z" />
        <path d="M27 10h8l2 12H27zM6 22h14v5H6z" fill="#273239" />
        <path d="M19 8h20M23 14V4" stroke="#d8941b" strokeWidth="2" />
        <path d="M42 27l6 12 6-12" fill="none" stroke="#999" strokeWidth="3" />
        <path d="M36 36l21-2-3 8-18 1z" fill="#da9416" />
        <Wheel x={12} /><Wheel x={29} /><Wheel x={68} />
      </>}
    </svg>
  );
}
