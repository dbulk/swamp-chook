export default `
/* As wide as its height leaves room for */
.page { width: min(100%, max(calc(200 * var(--px)), 100cqh - calc(100 * var(--px)))); margin: 0 auto; padding: calc(10 * var(--px)); }
.time { margin: calc(8 * var(--px)) 0; font-variant-numeric: tabular-nums; }
.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: calc(8 * var(--px)); }
.board button { aspect-ratio: 1; padding: 0; font-size: calc(32 * var(--px)); }
.covered button { color: transparent; }
`;
