export default `
.page { box-sizing: border-box; height: 100%; min-height: calc(240 * var(--px)); display: flex; flex-direction: column; user-select: none; -webkit-user-select: none; }
.page[hidden] { display: none; }
header { padding: calc(8 * var(--px)) calc(10 * var(--px)); }
.field { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.field canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.status { position: absolute; left: calc(12 * var(--px)); top: calc(8 * var(--px)); margin: 0; color: #222; font-size: calc(15 * var(--px)); line-height: 1.4; white-space: pre-line; font-variant-numeric: tabular-nums; pointer-events: none; }
.meter { display: block; width: calc(160 * var(--px)); height: calc(10 * var(--px)); margin-bottom: calc(6 * var(--px)); border: 1px solid #222; border-radius: calc(5 * var(--px)); overflow: hidden; }
.meter span { display: block; height: 100%; background: #3a4a78; transform-origin: left; }
.meter.full span { background: #c8452f; }
`;
