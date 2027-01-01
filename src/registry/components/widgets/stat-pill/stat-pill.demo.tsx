import { HeartIcon } from '@phosphor-icons/react/dist/csr/Heart';
import { SneakerMoveIcon } from '@phosphor-icons/react/dist/csr/SneakerMove';
import { StarIcon } from '@phosphor-icons/react/dist/csr/Star';
import { UserPlusIcon } from '@phosphor-icons/react/dist/csr/UserPlus';
import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { StatPill } from './stat-pill.component';
import { statPillMeta } from './stat-pill.meta';

const thousands = (value: number) => value.toLocaleString('en-US');

export function StatPillDemo() {
  const [tick, setTick] = useState(0);
  return (
    <WidgetStage
      name={statPillMeta.name}
      size="wide"
      fixed={['corners']}
      every={1100}
      onTick={() => setTick(tick + 1)}
    >
      {(tone) => (
        <div className="grid grid-cols-2 gap-3">
          <StatPill
            tone={tone}
            icon={<UserPlusIcon weight="fill" />}
            label="New followers"
            accent="cyan"
            value={37 + tick}
          />
          <StatPill
            tone={tone}
            icon={<HeartIcon weight="fill" />}
            label="Likes"
            accent="red"
            value={986 + tick * 2}
          />
          <StatPill
            tone={tone}
            icon={<StarIcon weight="fill" />}
            label="Stars"
            accent="yellow"
            value={4813 + Math.floor(tick / 2)}
            format={thousands}
          />
          <StatPill
            tone={tone}
            icon={<SneakerMoveIcon weight="fill" />}
            label="Steps"
            accent="green"
            value={6215 + tick * 5}
            format={thousands}
          />
        </div>
      )}
    </WidgetStage>
  );
}
