import { useCallback, useEffect, useState } from 'react';

const read = <T,>(key: string, fallback: T): T => {
  if (!key) return fallback;
  try {
    const item = window.localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch (error) {
    console.error(error);
    return fallback;
  }
};

/**
 * State kept in localStorage under `key`. An empty key means "nothing to load or save" (signed out).
 * The setter is stable for a given key and applies functional updates to the latest value, so two updates in
 * the same tick (a check-in and a lifestyle log) both land.
 */
function useLocalStorage<T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState(() => ({ key, value: read(key, initialValue) }));

  // The key changes when someone signs in: load that person's data instead of keeping the old value
  // (otherwise their first new entry would overwrite their history).
  let current = state;
  if (state.key !== key) {
    current = { key, value: read(key, initialValue) };
    setState(current);
  }

  const setValue = useCallback<React.Dispatch<React.SetStateAction<T>>>(update => {
    setState(prev => {
      const base = prev.key === key ? prev.value : read(key, initialValue);
      const value = update instanceof Function ? update(base) : update;
      if (key) {
        try {
          if (value === null) window.localStorage.removeItem(key); // null leaves nothing behind (signed out, erased)
          else window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
          console.error(error);
        }
      }
      return { key, value };
    });
    // initialValue is only a fallback for reads; callers pass literals, so it is left out on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Another tab changed the same key.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (key && e.key === key) setState({ key, value: read(key, initialValue) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [current.value, setValue];
}

export default useLocalStorage;
