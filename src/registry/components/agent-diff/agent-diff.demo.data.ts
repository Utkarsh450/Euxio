import type { DiffFile } from './agent-diff.types';

type Change = Omit<DiffFile, 'status' | 'pending' | 'error'>;

const price = `@@ -8,7 +8,9 @@ export function PlanCard({ plan }: Props) {
   return (
     <article className={styles.card}>
       <h3>{plan.name}</h3>
-      <p>{plan.price} per month</p>
+      <p>{plan.price} per person</p>
       <Button onClick={choose}>
-        Buy now
+        Start for free
       </Button>
+      {plan.popular && <Badge>Most chosen</Badge>}
     </article>
   );
`;
const plans = `@@ -0,0 +1,5 @@
+export const plans = [
+  { name: 'Solo', price: 0 },
+  { name: 'Team', price: 12, popular: true },
+  { name: 'Company', price: 28 },
+];
`;
const banner = `@@ -1,4 +0,0 @@
-.sale-banner {
-  background: red;
-  animation: blink 1s infinite;
-}
`;

const usual: readonly Change[] = [
  { id: 'card', path: 'src/pricing/plan-card.tsx', change: 'edited', patch: price },
  { id: 'plans', path: 'src/pricing/plans.ts', change: 'added', patch: plans },
  { id: 'banner', path: 'src/pricing/sale-banner.css', change: 'removed', patch: banner },
  {
    id: 'page',
    path: 'src/pages/pricing.tsx',
    oldPath: 'src/pages/prices.tsx',
    change: 'renamed',
    patch: '',
  },
];

const rows = Array.from(
  { length: 2400 },
  (_, at) => `+  "text.${at + 1}": "Text number ${at + 1}",`,
);
const long: readonly Change[] = [
  {
    id: 'deep',
    path: 'packages/website/src/modules/checkout/components/payment-method-selection-with-saved-cards/payment-method-selection-with-saved-cards.component.tsx',
    change: 'edited',
    patch: `@@ -1,2 +1,2 @@
-const message = 'We could not charge your card. Please check the number, the date and the three digits on the back, or choose another card.';
+const message = 'We could not charge your card. Please check the number and the date, or choose another card.';
 const url = 'https://example.com/a/very/long/address/without/any/spaces/that/still/has/to/fit/on/a/small/phone';
`,
  },
  {
    id: 'texts',
    path: 'texts/en.json',
    change: 'added',
    patch: `@@ -0,0 +1,${rows.length} @@\n${rows.join('\n')}\n`,
  },
];

const many: readonly Change[] = Array.from({ length: 60 }, (_, at) => ({
  id: `page-${at + 1}`,
  path: `pages/page-${at + 1}.md`,
  change: 'edited' as const,
  patch: `@@ -1 +1 @@\n-# Page ${at + 1}, 2025\n+# Page ${at + 1}, 2026\n`,
}));

export const changes = { usual, long, many, none: [] } as const satisfies Record<
  string,
  readonly Change[]
>;
export type ChangesName = keyof typeof changes;

export const asks: Readonly<Record<ChangesName, string>> = {
  usual: 'Make the pricing page clearer.',
  long: 'Move all texts into one file.',
  many: 'Change the year on every page.',
  none: 'Is there anything left to fix?',
};
