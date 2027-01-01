import { sale } from './sale.content';

const KEY = 'component-library-sale-closed';

/** Runs in the head after the season is known, so people who closed the strip never see it flash. */
export const closedSaleScript = `try{var c=document.documentElement.dataset;if(localStorage.getItem(${JSON.stringify(
  KEY,
)})===${JSON.stringify(sale?.id ?? '')}+"-"+c.season)c.saleClosed=""}catch(e){}`;

export function closeSale(id: string): void {
  const { dataset } = document.documentElement;
  dataset['saleClosed'] = '';
  try {
    window.localStorage.setItem(KEY, `${id}-${dataset['season']}`);
  } catch {
    // Without storage it comes back on the next visit.
  }
}
