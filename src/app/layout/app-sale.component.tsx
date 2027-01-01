import { useMatches } from 'react-router';
import { SaleStrip } from '@/modules/marketing/sale';

/**
 * Not on the pages of the library: they show offers beside the content already, and their side
 * navigation would move when the strip scrolls away.
 */
export function AppSale() {
  const isLibrary = useMatches().some(({ id }) => id.includes('library'));
  return isLibrary ? null : <SaleStrip />;
}
