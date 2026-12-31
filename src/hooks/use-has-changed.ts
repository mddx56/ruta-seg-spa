import { useRef } from 'react';

/** true desde que el valor deja de ser el inicial: sirve para animar cambios y no la primera aparición. */
export function useHasChanged<T>(value: T): boolean {
  const initial = useRef(value);
  const changed = useRef(false);
  changed.current ||= initial.current !== value;
  return changed.current;
}
