import type { Card } from './card.ts';
import type { Grass } from './reeds.ts';
import type { KindName } from './thief.ts';

/** The thieves that have a card. Each is fetched on its own. The stoat's first one ends the opening. */
export const CARDS: Partial<Record<KindName, () => Promise<new (lawn?: Grass) => Card>>> = {
  stoat: async () => (await import('./stoat-card.ts')).StoatCard,
  possum: async () => (await import('./possum-card.ts')).PossumCard,
  hedgehog: async () => (await import('./hedgehog-card.ts')).HedgehogCard
};
