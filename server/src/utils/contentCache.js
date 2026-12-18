// Lightweight in-memory TTL cache for read-only IELTS curriculum content
// (passages, listening tests, writing/speaking prompts, vocabulary categories).
// Invalidated automatically on admin CRUD mutations; bypassed under NODE_ENV=test
// so direct SQL fixtures in tests never observe stale cached values.

const store = new Map();

function isDisabled() {
  return process.env.NODE_ENV === 'test';
}

export async function getOrSet(key, ttlMs, loader) {
  if (isDisabled()) return loader();

  const now = Date.now();
  const entry = store.get(key);
  if (entry && entry.expiresAt > now) {
    return entry.value;
  }

  const value = await loader();
  if (value !== null && value !== undefined) {
    store.set(key, { value, expiresAt: now + ttlMs });
  }
  return value;
}

export function invalidate(prefix) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}
