import { describe, expect, it } from 'vitest';

// Stockage local minimal pour simuler localStorage en environnement Node.
class MemoryLocalStorage {
  private m = new Map<string, string>();
  getItem(key: string): string | null {
    return this.m.has(key) ? this.m.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.m.set(key, value);
  }
  removeItem(key: string): void {
    this.m.delete(key);
  }
  clear(): void {
    this.m.clear();
  }
  key(i: number): string | null {
    return [...this.m.keys()][i] ?? null;
  }
  get length(): number {
    return this.m.size;
  }
}

const ls = new MemoryLocalStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: ls,
  configurable: true,
  writable: true,
});
// Force la branche « repli localStorage » : pas d'IndexedDB dans ce test.
Object.defineProperty(globalThis, 'indexedDB', {
  value: undefined,
  configurable: true,
  writable: true,
});

const { storage } = await import('./storage');

describe('storage (repli localStorage)', () => {
  it('écrit puis relit une valeur', async () => {
    await storage.set('t1', { xp: 12, tags: ['a', 'b'] });
    expect(await storage.get<{ xp: number; tags: string[] }>('t1', { xp: 0, tags: [] })).toEqual({
      xp: 12,
      tags: ['a', 'b'],
    });
  });

  it('retourne la valeur par défaut si la clé n’existe pas', async () => {
    expect(await storage.get('inconnu', 42)).toBe(42);
  });

  it('supprime une clé', async () => {
    await storage.set('t2', 'présent');
    await storage.del('t2');
    expect(await storage.get('t2', null)).toBeNull();
  });

  it('retombe sur la valeur par défaut si le stockage est corrompu', async () => {
    ls.setItem('mboka:corrompu', '{pas du json');
    expect(await storage.get('corrompu', 'défaut')).toBe('défaut');
  });

  it('gère les caractères accentués', async () => {
    await storage.set('t3', 'français — été 😀');
    expect(await storage.get('t3', '')).toBe('français — été 😀');
  });
});
