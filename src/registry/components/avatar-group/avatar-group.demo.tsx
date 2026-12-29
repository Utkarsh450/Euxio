import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { AvatarGroup } from './avatar-group.component';
import { avatarGroupMeta } from './avatar-group.meta';

const photo = (file: number) => (
  <img loading="lazy" decoding="async" src={`/people/${file}.webp`} alt="" />
);
const tint = (color: string, initials: string) => (
  <span className="flex items-center justify-center text-white" style={{ background: color }}>
    {initials}
  </span>
);
const people = [
  { id: 'mina', name: 'Mina Okafor', detail: 'Design', avatar: photo(1) },
  { id: 'theo', name: 'Theo Lind', detail: 'Engineering', avatar: photo(2) },
  { id: 'lena', name: 'Lena Fuchs', detail: 'Research', avatar: photo(4) },
  { id: 'sami', name: 'Sami Haddad', detail: 'Writing', avatar: photo(3) },
  { id: 'aiko', name: 'Aiko Mori', detail: 'Marketing', avatar: tint('#6d4ae8', 'AM') },
  { id: 'ravi', name: 'Ravi Sen', detail: 'Support', avatar: tint('#b4470a', 'RS') },
];

export function AvatarGroupDemo() {
  const [max, setMax] = useState(4);
  return (
    <DemoStage
      opensOver
      name={avatarGroupMeta.name}
      settings={<RangeSetting label="Faces" min={2} max={6} value={max} onChange={setMax} />}
    >
      {/* Room below for the list. */}
      <div className="@2xl:self-start @2xl:pt-14">
        <AvatarGroup label="Editors" people={people} max={max} />
      </div>
    </DemoStage>
  );
}
