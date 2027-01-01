export const priceText = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export const within = (amount: number, max: number) => Math.min(max, Math.max(0, amount));
