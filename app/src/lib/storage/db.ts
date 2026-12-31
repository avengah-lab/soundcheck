import Dexie, { type EntityTable } from 'dexie';
import type { ArtistProfile, ShowPlan } from '../../data/schema';

export type KvRow = { key: string; value: unknown };

/**
 * User data lives in IndexedDB, separate from bundled release content, so content updates never touch it.
 * Version bumps must add an explicit upgrade function (see migrations below).
 */
export class SoundCheckDB extends Dexie {
  kv!: EntityTable<KvRow, 'key'>;
  artists!: EntityTable<ArtistProfile, 'id'>;
  shows!: EntityTable<ShowPlan, 'id'>;

  constructor(name = 'soundcheck') {
    super(name);
    this.version(1).stores({ kv: 'key', artists: 'id', shows: 'id' });
    // v2: no structural change; records schemaVersion so future migrations can branch on it.
    this.version(2)
      .stores({ kv: 'key', artists: 'id', shows: 'id' })
      .upgrade(async (tx) => {
        await tx.table('kv').put({ key: 'schemaVersion', value: 2 });
      });
  }
}

let instance: SoundCheckDB | null = null;
export const getDb = () => (instance ??= new SoundCheckDB());
export const resetDbForTests = (name: string) => (instance = new SoundCheckDB(name));
