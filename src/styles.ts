export default `
.page { box-sizing: border-box; height: 100%; min-height: calc(240 * var(--px)); display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; }
.page[hidden] { display: none; }
header { padding: calc(8 * var(--px)) calc(10 * var(--px)); }
.field { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.field canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.status { position: absolute; left: calc(12 * var(--px)); top: calc(8 * var(--px)); margin: 0; padding: calc(7 * var(--px)) calc(10 * var(--px)) calc(4 * var(--px)); border-radius: calc(10 * var(--px)); background: #fff8e8d9; color: #222; font-size: calc(15 * var(--px)); line-height: 1.4; white-space: pre-line; font-variant-numeric: tabular-nums; pointer-events: none; }
.telling .status { display: none; }
.meter { display: block; width: calc(160 * var(--px)); height: calc(10 * var(--px)); margin-bottom: calc(6 * var(--px)); border: 1px solid #222; border-radius: calc(5 * var(--px)); overflow: hidden; }
.meter span { display: block; height: 100%; background: #3a4a78; transform-origin: left; }
.meter.full span { background: #c8452f; }
dialog:has(.report) { width: min(calc(860 * var(--px)), calc(100% - calc(24 * var(--px)))); }
.report canvas { display: block; width: 100%; height: min(calc(400 * var(--px)), 52cqh); border-radius: calc(14 * var(--px)); touch-action: none; }
.choices button { white-space: pre-line; } /* for places with two names */
.awards { display: flex; flex-wrap: wrap; justify-content: center; gap: calc(8 * var(--px)); margin: calc(12 * var(--px)) 0 calc(16 * var(--px)); }
.awards span { padding: calc(6 * var(--px)) calc(14 * var(--px)); border-radius: calc(20 * var(--px)); background: #ffd23f; color: #2a1d4a; font-weight: 800; }
.awards span:nth-child(even) { background: #8df0d2; }
`;
