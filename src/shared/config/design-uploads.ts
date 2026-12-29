/**
 * Whether people can send us their designs, and whether those are shown. Build with
 * `VITE_DESIGN_UPLOADS=off` to leave all of it out. Our own picks stay, because they only link.
 */
export const takesDesigns = import.meta.env['VITE_DESIGN_UPLOADS'] !== 'off';
