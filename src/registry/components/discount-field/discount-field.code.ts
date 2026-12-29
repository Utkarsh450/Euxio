/** People type codes in any case and paste them with spaces. */
export const cleanCode = (text: string) => text.replaceAll(/\s/g, '').toUpperCase();
