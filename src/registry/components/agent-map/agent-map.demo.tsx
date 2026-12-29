import {
  Compass,
  CreditCard,
  Database,
  Globe,
  Mail,
  PenLine,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import type { PixelActivity } from '@/registry/core/pixel-mark';
import { AgentMap } from './agent-map.component';
import { agentMapMeta } from './agent-map.meta';

/** What the team does, one moment after the other. */
const moments: readonly Readonly<Record<string, readonly [PixelActivity, string]>>[] = [
  {
    lead: ['thinking', 'Splitting the restock into three jobs.'],
    buyer: ['queued', 'Waits for the price list.'],
    scout: ['searching', 'Comparing oat milk at 12 suppliers.'],
    writer: ['writing', 'Drafting the note for the shop.'],
  },
  {
    lead: ['thinking', 'Reading what Scout found.'],
    buyer: ['waiting', 'Wants to pay Nordmilk €1,240. You have to agree.'],
    scout: ['done', 'Found 3 suppliers under €1.10 a liter.'],
    writer: ['writing', 'Adding the new prices to the note.'],
  },
  {
    lead: ['searching', 'Checking the order against last week.'],
    buyer: ['writing', 'Filling in the order for 480 liters.'],
    scout: ['done', 'Found 3 suppliers under €1.10 a liter.'],
    writer: ['done', 'The note is in the shop inbox.'],
  },
];
const rates = [
  [6, 21, 9, 0, 14, 26, 8, 3],
  [4, 9, 12, 1, 5, 4, 11, 7],
  [16, 3, 2, 12, 9, 2, 3, 9],
] as const;

export function AgentMapDemo() {
  const [moment, setMoment] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [selected, setSelected] = useState<string | null>('scout');
  const [traffic, setTraffic] = useState(1);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => setMoment((moment + 1) % moments.length), 4200);
    return () => clearTimeout(timer);
  }, [moment, playing]);

  const now = moments[moment] ?? {};
  const agent = (id: string) => {
    const [activity, doing] = now[id] ?? (['queued', ''] as const);
    return { id, activity, doing };
  };
  const rate = (index: number) => Math.round((rates[moment]?.[index] ?? 0) * traffic);
  return (
    <DemoStage
      soft
      name={agentMapMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <RangeSetting
          label="Traffic"
          min={0}
          max={3}
          step={0.25}
          unit="×"
          value={traffic}
          onChange={setTraffic}
        />
      }
    >
      <div className="flex max-h-full w-full justify-center overflow-y-auto rounded-2xl p-1 max-sm:pt-11">
        <AgentMap
          title="Weekly restock"
          selected={selected}
          onSelectedChange={setSelected}
          columns={[
            {
              title: 'Leads',
              nodes: [
                {
                  ...agent('lead'),
                  label: 'Planner',
                  role: 'Claude Opus 5.6',
                  icon: <Compass className="text-[#1f6bff]" />,
                },
              ],
            },
            {
              title: 'Agents',
              nodes: [
                {
                  ...agent('buyer'),
                  label: 'Buyer',
                  role: 'Orders',
                  icon: <ShoppingCart className="text-[#ff7a1a]" />,
                },
                {
                  ...agent('scout'),
                  label: 'Scout',
                  role: 'Research',
                  icon: <Search className="text-[#00a3a3]" />,
                },
                {
                  ...agent('writer'),
                  label: 'Writer',
                  role: 'Messages',
                  icon: <PenLine className="text-[#e8437f]" />,
                },
              ],
            },
            {
              title: 'Tools',
              nodes: [
                {
                  id: 'pay',
                  label: 'Payments',
                  role: 'Shop account',
                  icon: <CreditCard className="text-[#12a150]" />,
                },
                {
                  id: 'stock',
                  label: 'Stock',
                  role: 'inventory.db',
                  icon: <Database className="text-[#f5a300]" />,
                },
                {
                  id: 'web',
                  label: 'Web',
                  role: '12 suppliers',
                  icon: <Globe className="text-[#1f6bff]" />,
                },
                {
                  id: 'mail',
                  label: 'Mail',
                  role: 'shop@acme.com',
                  icon: <Mail className="text-[#e5383b]" />,
                },
              ],
            },
          ]}
          links={[
            { from: 'lead', to: 'buyer', rate: rate(0) },
            { from: 'lead', to: 'scout', rate: rate(1) },
            { from: 'lead', to: 'writer', rate: rate(2) },
            { from: 'buyer', to: 'pay', rate: rate(3) },
            { from: 'buyer', to: 'stock', rate: rate(4) },
            { from: 'scout', to: 'web', rate: rate(5) },
            { from: 'writer', to: 'mail', rate: rate(6) },
          ]}
        />
      </div>
    </DemoStage>
  );
}
