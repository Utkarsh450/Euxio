import { THEME_STORAGE_KEY } from './theme-picker.config';

/** Runs in <head> before the first paint, so a saved theme never flashes the wrong colors.
 * Without one the page keeps the default from the HTML. */
export const themeScript = `try{var m=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})).state.mode;if(m==="light"||m==="dark")document.documentElement.dataset.theme=m}catch(e){}`;
