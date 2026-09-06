import { useState, useEffect } from 'react';

/**
 * Debounce a value — useful for search inputs to avoid filtering on every keystroke.
 * @param {*} value
 * @param {number} delayMs
 */
export function useDebouncedValue(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export default useDebouncedValue;
