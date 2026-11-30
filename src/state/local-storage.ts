export function readLocalStorage(key: string): unknown {
  try {
    const value = globalThis.localStorage.getItem(key);
    return value === null ? undefined : JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function writeLocalStorage(key: string, value: unknown): void {
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // При недоступном хранилище изменения остаются в памяти страницы.
  }
}
