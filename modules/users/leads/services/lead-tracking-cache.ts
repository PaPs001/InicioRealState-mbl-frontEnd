export const LEAD_CACHE_TTL = 20 * 60 * 1000;

type Entry = { value: unknown; expiresAt: number };

// Shared by screens; pending requests survive navigation and are reused.
export class LeadTrackingCache {
  private token: string | null = null;
  private entries = new Map<string, Entry>();
  private pending = new Map<string, Promise<unknown>>();

  useSession(token: string | null) {
    if (this.token === token) return;
    this.token = token;
    this.clear();
  }

  clear = () => {
    this.entries.clear();
    this.pending.clear();
  };

  peek<T>(key: string): T | undefined {
    const entry = this.entries.get(key);
    return entry && entry.expiresAt > Date.now() ? entry.value as T : undefined;
  }

  set<T>(key: string, value: T, ttl = LEAD_CACHE_TTL) {
    this.entries.set(key, { value, expiresAt: Date.now() + ttl });
  }

  async get<T>(key: string, load: () => Promise<T>): Promise<T> {
    const entry = this.entries.get(key);
    if (entry && entry.expiresAt > Date.now()) return entry.value as T;
    this.entries.delete(key);
    const existing = this.pending.get(key);
    if (existing) return existing as Promise<T>;
    const request = Promise.resolve().then(load);
    this.pending.set(key, request);
    try {
      const value = await request;
      // An invalidation/session change must not be undone by an older response.
      if (this.pending.get(key) === request) {
        this.entries.set(key, { value, expiresAt: Date.now() + LEAD_CACHE_TTL });
      }
      return value;
    } finally {
      if (this.pending.get(key) === request) this.pending.delete(key);
    }
  }

  update<T>(key: string, update: (value: T) => T) {
    const entry = this.entries.get(key);
    if (entry && entry.expiresAt > Date.now()) {
      entry.value = update(entry.value as T);
    }
  }
}

export const leadTrackingCache = new LeadTrackingCache();
