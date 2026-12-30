import { useSearchParams } from 'react-router';
import { useHydrated } from '@/shared/lib/use-hydrated';
import { readKind } from './showcase.library';

/** The part of the library in the address. The static HTML does not know it, so it starts with all. */
export function useKind() {
  const [params] = useSearchParams();
  return readKind(useHydrated() ? params.get('show') : null);
}
