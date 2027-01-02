import { useState } from 'react';
import { demoPictures, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { TileGallery } from './tile-gallery.component';
import { tileGalleryMeta } from './tile-gallery.meta';

const pictures = (['dunes', 'bloom', 'moon', 'tulip', 'prism', 'peak'] as const).flatMap((id) =>
  demoPictures.filter((one) => one.id === id).map(({ src, label }) => ({ src, alt: label })),
);

export function TileGalleryDemo() {
  const [columns, setColumns] = useState(12);
  return (
    <DemoStage
      name={tileGalleryMeta.name}
      settings={
        <RangeSetting
          label="Tiles across"
          min={5}
          max={24}
          step={1}
          value={columns}
          onChange={setColumns}
        />
      }
    >
      <TileGallery pictures={pictures} columns={columns} className="max-w-140" />
    </DemoStage>
  );
}
