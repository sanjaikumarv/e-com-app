interface StorageEntry<T> {
  data: T;
  expiration?: number;
  createdAt: number;
}

class BrowserDatabase {
  getItem<T = unknown>(location: string): T | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const raw = window.localStorage.getItem(location);
      if (!raw) {
        return null;
      }
      const entry = JSON.parse(raw) as StorageEntry<T>;
      const { data, expiration, createdAt } = entry;
      const MILLISECONDS_TO_SECONDS = 1000;

      if (
        expiration &&
        Date.now() - createdAt > expiration * MILLISECONDS_TO_SECONDS
      ) {
        window.localStorage.removeItem(location);
        return null;
      }

      return data;
    } catch {
      return null;
    }
  }

  setItem<T>(data: T, location: string, expiration?: number): void {
    if (typeof window === 'undefined') {
      return;
    }

    const entry: StorageEntry<T> = {
      data,
      expiration,
      createdAt: Date.now(),
    };
    window.localStorage.setItem(location, JSON.stringify(entry));
  }

  deleteItem(location: string): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.removeItem(location);
  }
}

const browserDB = new BrowserDatabase();

export default browserDB;
