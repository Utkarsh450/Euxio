import { useState } from 'react';
import { demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { CubeGallery } from './cube-gallery.component';
import { cubeGalleryMeta } from './cube-gallery.meta';

const pictures = (['tulip', 'dunes', 'peak', 'moon', 'bloom', 'prism'] as const).flatMap((id) =>
  demoPictures.filter((one) => one.id === id).map(({ src, label }) => ({ src, alt: label })),
);

export function CubeGalleryDemo() {
  const [columns, setColumns] = useState(12);
  return (
    <DemoStage
      name={cubeGalleryMeta.name}
      settings={
        <RangeSetting
          label="Cubes across"
          min={5}
          max={24}
          step={1}
          value={columns}
          onChange={setColumns}
        />
      }
    >
      <CubeGallery pictures={pictures} columns={columns} className="max-w-140" />
    </DemoStage>
  );
}
