import { seasons } from './season';

/** Runs in the head and notes the season, so its colors are there from the first moment. */
export const seasonScript = `!function(){var s=${JSON.stringify(seasons)},d=document.documentElement,q=${
  import.meta.env.DEV ? 'new URLSearchParams(location.search).get("season")' : '""'
};d.dataset.season=s.indexOf(q)>=0?q:s[Math.floor((new Date().getMonth()+1)%12/3)]}();`;
