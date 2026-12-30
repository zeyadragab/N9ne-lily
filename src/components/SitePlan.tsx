// A planting plan drawn the way landscape drawings show it: contour lines, and trees seen from above.
// One site is lit: the first visit. Drawn once at build time, no script in the browser.
const W = 760, H = 600, CX = 370, CY = 300;
const r1 = (n: number) => Math.round(n * 10) / 10;
const at = (k: number, a: number) => {
  const r = k * (1 + 0.17 * Math.sin(2 * a + 0.6 + k / 260) + 0.09 * Math.sin(3 * a - 1.1) + 0.035 * Math.sin(5 * a + k / 70));
  return [r1(CX + r * 1.2 * Math.cos(a)), r1(CY + r * 0.86 * Math.sin(a))] as const;
};
const line = (k: number) => `M${Array.from({ length: 120 }, (_, i) => at(k, (i / 120) * Math.PI * 2).join(' ')).join('L')}Z`;
const contours = Array.from({ length: 11 }, (_, i) => line(34 + i * 25));

// ring, angle, size
const trees = [[134, 0.35, 21], [159, 0.62, 15], [134, 2.5, 25], [184, 2.28, 17], [209, 3.55, 22], [234, 3.78, 14], [184, 4.75, 24], [209, 5.02, 16], [234, 5.85, 23], [259, 1.35, 20], [234, 1.6, 13], [84, 4.1, 14], [259, 2.95, 15]] as const;

function Tree({ x, y, r }: { x: number; y: number; r: number }) {
  const spokes = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + r;
    return `M${r1(x)} ${r1(y)}L${r1(x + Math.cos(a) * r * 0.82)} ${r1(y + Math.sin(a) * r * 0.82)}`;
  }).join('');
  return <g><circle cx={x} cy={y} r={r} /><path d={spokes} /></g>;
}

export function SitePlan() {
  const [x, y] = at(84, 5.7);
  return (
    <svg className="plan" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <g className="contours">{contours.map((d, i) => <path key={i} d={d} pathLength={1} className={i % 4 === 0 ? 'major' : undefined} />)}</g>
      <g className="trees">{trees.map(([k, a, r]) => { const [tx, ty] = at(k, a); return <Tree key={`${k}-${a}`} x={tx} y={ty} r={r} />; })}</g>
      <g className="lit"><circle className="halo" cx={x} cy={y} r={46} /><Tree x={x} y={y} r={30} /><circle className="dot" cx={x} cy={y} r={5} /></g>
    </svg>
  );
}
