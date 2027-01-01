import { useEffect, useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { LoadingCard } from './loading-card.component';
import { loadingCardMeta } from './loading-card.meta';

export function LoadingCardDemo() {
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(1600);

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setLoading(false), wait);
    return () => clearTimeout(timer);
  }, [loading, wait]);

  return (
    <DemoStage
      name={loadingCardMeta.name}
      settings={
        <label className={setting.row}>
          Connection
          <select
            value={wait}
            onChange={(event) => {
              setWait(Number(event.target.value));
              setLoading(true);
            }}
            className={setting.select}
          >
            <option value={100}>Fast</option>
            <option value={1600}>Normal</option>
            <option value={4000}>Slow</option>
          </select>
        </label>
      }
    >
      <div className="flex w-full flex-col items-center gap-5">
        <LoadingCard loading={loading} media lines={2}>
          <img
            loading="lazy"
            decoding="async"
            src="/art/tiles/7.webp"
            alt=""
            width={288}
            height={162}
            className="aspect-[16/9] w-full object-cover"
          />
          <div className="p-5">
            <h4 className="text-sm font-medium">Glass in motion</h4>
            <p className="mt-1.5 text-sm text-muted-foreground">
              An example card. Reload it, and nothing jumps.
            </p>
          </div>
        </LoadingCard>
        <button
          type="button"
          onClick={() => setLoading(true)}
          className="h-10 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground transition-transform active:scale-95"
        >
          Reload card
        </button>
      </div>
    </DemoStage>
  );
}
