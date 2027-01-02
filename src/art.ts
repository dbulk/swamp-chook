import type { Cast } from './robber.ts';
import type { Scene } from './scene.ts';
import type { KindName } from './thief.ts';
import type { Course } from './world.ts';

/** The thieves that have their models. The rest are boxes. Each is a file of its own, as they're most of the download. */
export const CASTS: Partial<Record<KindName, () => Promise<Cast>>> = {
  stoat: async () => (await import('./stoat-poses.ts')).THE_STOAT,
  'old stoat': async () => (await import('./stoat-poses.ts')).THE_OLD_STOAT,
  possum: async () => (await import('./possum-poses.ts')).THE_POSSUM,
  hedgehog: async () => (await import('./hedgehog-poses.ts')).THE_HEDGEHOG,
  rat: async () => (await import('./rat-poses.ts')).THE_RAT,
  catfish: async () => (await import('./catfish-poses.ts')).THE_CATFISH,
  gull: async () => (await import('./gull-poses.ts')).THE_GULL,
  kahu: async () => (await import('./kahu-poses.ts')).THE_KAHU,
  kea: async () => (await import('./kea-poses.ts')).THE_KEA,
  falcon: async () => (await import('./falcon-poses.ts')).THE_FALCON
};
/** The levels that have their art. The rest are gray boxes. */
const SCENES: Record<string, (() => Promise<new () => Scene>) | undefined> = {
  Northland: async () => (await import('./northland-scene.ts')).NorthlandScene,
  'Waitomo Caves': async () => (await import('./waitomo-scene.ts')).WaitomoScene,
  Rotorua: async () => (await import('./rotorua-scene.ts')).RotoruaScene,
  'Lake Taupō': async () => (await import('./taupo-scene.ts')).TaupoScene,
  'Waikato River': async () => (await import('./waikato-scene.ts')).WaikatoScene,
  'Cook Strait': async () => (await import('./strait-scene.ts')).StraitScene,
  Punakaiki: async () => (await import('./punakaiki-scene.ts')).PunakaikiScene,
  'Franz Josef': async () => (await import('./glacier-scene.ts')).GlacierScene,
  Aoraki: async () => (await import('./aoraki-scene.ts')).AorakiScene,
  'Milford Sound': async () => (await import('./milford-scene.ts')).MilfordScene
};

/** What a level is drawn with. Without one or the other, it's boxes. */
export interface Art { cast?: Cast; Scene?: new () => Scene }

const loaded = new Map<Course, Art>();
const loading = new Map<Course, Promise<void>>();

/** A level's art, once it's here */
export const artFor = (course: Course): Art | undefined => loaded.get(course);

/** Fetches a level's art, if it isn't here. What can't be fetched is left as boxes until the next time it's asked for. */
export function prepare (course: Course): Promise<void> {
  const already = loading.get(course);
  if (already) {
    return already;
  }
  const { name, chase } = course;
  const both = Promise.allSettled([chase && CASTS[chase.kind]?.(), SCENES[name]?.()]).then(([cast, scene]) => {
    loaded.set(course, { cast: cast.status === 'fulfilled' ? cast.value : undefined, Scene: scene.status === 'fulfilled' ? scene.value : undefined });
    if (cast.status === 'rejected' || scene.status === 'rejected') {
      loading.delete(course);
    }
  });
  loading.set(course, both);
  return both;
}
