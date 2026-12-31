import { defaults, SLIDERS, type Tuning } from './tuning.ts';

const KEY = 'swamp-chook:playtest-';
const STYLES = `
.panel { position: fixed; right: 0; top: 0; bottom: 0; width: 300px; overflow-y: auto; box-sizing: border-box; padding: 8px 12px; background: #fff; color: #222; color-scheme: light; font: 13px system-ui, sans-serif; }
.panel[hidden] { display: none; }
.panel summary { font-weight: 600; padding: 5px 0; cursor: pointer; }
.panel label { display: grid; grid-template-columns: 1fr auto; padding: 3px 0 5px; }
.panel label.changed b { color: #b03a00; }
.panel small { grid-column: 1 / 3; color: #666; }
.panel input { grid-column: 1 / 3; width: 100%; margin: 2px 0; }
.panel div { display: flex; flex-wrap: wrap; gap: 4px; padding-bottom: 6px; }
`;

function load (slot: string): Partial<Tuning> | undefined {
  try {
    const text = localStorage.getItem(KEY + slot);
    return text ? JSON.parse(text) as Partial<Tuning> : undefined;
  } catch {
    return undefined;
  }
}

function changes (tuning: Tuning): Partial<Tuning> {
  const original = defaults();
  return Object.fromEntries(Object.entries(tuning).filter(([k, v]) => v !== original[k as keyof Tuning]));
}

function save (slot: string, tuning: Tuning): void {
  try {
    // Only what was changed, so a new default gets through
    localStorage.setItem(KEY + slot, JSON.stringify(changes(tuning)));
  } catch {
    // It still works, but forgets on closing.
  }
}

/** Sliders that change `tuning` as they move. H hides them. */
export function buildPanel (tuning: Tuning): HTMLElement {
  const buttons = document.createElement('div');
  const panel = Object.assign(document.createElement('aside'), { className: 'panel' });
  panel.append(Object.assign(document.createElement('style'), { textContent: STYLES }), buttons);
  const original = defaults();
  const shown: (() => void)[] = [];
  const use = (values: Partial<Tuning>): void => {
    for (const name of Object.keys(original) as (keyof Tuning)[]) {
      const value = values[name];
      if (typeof value === 'number' && Number.isFinite(value)) {
        tuning[name] = value;
      }
    }
    shown.forEach(show => { show(); });
    save('changed', tuning);
  };

  for (const [title, group] of Object.entries(SLIDERS)) {
    const details = document.createElement('details');
    details.open = title === 'Practice' || title === 'Flying';
    details.append(Object.assign(document.createElement('summary'), { textContent: title }));
    for (const [key, [, min, max, by, help]] of Object.entries(group) as [keyof Tuning, readonly [number, number, number, number, string]][]) {
      const label = document.createElement('label');
      const value = document.createElement('b');
      const slider = Object.assign(document.createElement('input'), { type: 'range', min, max, step: by });
      label.append(key, value, slider, Object.assign(document.createElement('small'), { textContent: help }));
      label.title = `Double-click to go back to ${original[key]}`;
      const show = (): void => {
        slider.value = String(tuning[key]);
        value.textContent = String(tuning[key]);
        label.classList.toggle('changed', tuning[key] !== original[key]);
      };
      slider.addEventListener('input', () => { use({ [key]: Number(slider.value) }); });
      slider.addEventListener('change', () => { slider.blur(); }); // give the arrow keys back
      label.addEventListener('dblclick', () => { use({ [key]: original[key] }); });
      shown.push(show);
      details.append(label);
    }
    panel.append(details);
  }

  const button = (text: string, act: (self: HTMLButtonElement) => void): void => {
    const made = Object.assign(document.createElement('button'), { textContent: text });
    made.addEventListener('click', () => { act(made); made.blur(); });
    buttons.append(made);
  };
  const flash = (self: HTMLButtonElement, text: string): void => {
    const before = self.textContent;
    self.textContent = text;
    setTimeout(() => { self.textContent = before; }, 900);
  };
  for (const slot of ['A', 'B', 'C']) {
    button(`Save ${slot}`, self => { save(slot, tuning); flash(self, 'Saved'); });
    button(`Use ${slot}`, self => {
      const saved = load(slot);
      if (saved) {
        use({ ...original, ...saved });
      } else {
        flash(self, 'Empty');
      }
    });
  }
  button('Copy changes', self => {
    const text = JSON.stringify(changes(tuning), null, 2);
    navigator.clipboard.writeText(text).then(() => { flash(self, 'Copied'); }, () => { prompt('Copy this:', text); });
  });
  button('Paste', self => {
    const text = prompt('Paste copied settings');
    if (text) {
      try {
        use({ ...original, ...JSON.parse(text) as Partial<Tuning> });
      } catch {
        flash(self, 'Not settings');
      }
    }
  });
  button('Reset all', () => { use(original); });
  use(load('changed') ?? {});
  return panel;
}
