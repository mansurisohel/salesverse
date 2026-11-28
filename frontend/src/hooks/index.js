import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';

export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useAuth() {
  return useSelector(s => s.auth);
}

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initial;
    } catch { return initial; }
  });
  const set = useCallback((v) => {
    try { setValue(v); localStorage.setItem(key, JSON.stringify(v)); }
    catch {}
  }, [key]);
  return [value, set];
}

export function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; });
  return ref.current;
}
