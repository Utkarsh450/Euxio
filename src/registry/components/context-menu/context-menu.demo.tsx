import { Copy, Download, FolderInput, Heart, Pencil, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { ContextMenu } from './context-menu.component';
import { contextMenuMeta } from './context-menu.meta';

const photos = [
  { id: 'dunes', name: 'Dunes', src: '/art/dunes.webp' },
  { id: 'peak', name: 'Peak', src: '/art/peak.webp' },
  { id: 'bloom', name: 'Bloom', src: '/art/bloom.webp' },
];
const albums = ['Favorites', 'Travel', 'Wallpapers'];

export function ContextMenuDemo() {
  const [message, setMessage] = useState('Right-click a photo, or hold it on a phone');
  const [locked, setLocked] = useState(false);
  return (
    <DemoStage
      name={contextMenuMeta.name}
      settings={
        <label className={setting.row}>
          Lock deleting
          <input
            type="checkbox"
            checked={locked}
            onChange={(event) => setLocked(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <div className="w-full max-w-100">
        <div className="flex gap-2.5">
          {photos.map(({ id, name, src }) => {
            const say = (what: string) => () => setMessage(`${name}: ${what}`);
            return (
              <ContextMenu
                key={id}
                label={`Actions for ${name}`}
                className="min-w-0 flex-1"
                items={[
                  { id: 'like', label: 'Like', icon: <Heart />, onSelect: say('liked') },
                  { id: 'rename', label: 'Rename', icon: <Pencil />, onSelect: say('renamed') },
                  {
                    id: 'copy',
                    label: 'Copy',
                    icon: <Copy />,
                    shortcut: '⌘C',
                    onSelect: say('copied'),
                  },
                  {
                    id: 'move',
                    label: 'Move to',
                    icon: <FolderInput />,
                    items: albums.map((album) => ({
                      id: album,
                      label: album,
                      onSelect: say(`moved to ${album}`),
                    })),
                  },
                  { id: 'share', label: 'Share', icon: <Share2 />, onSelect: say('shared') },
                  {
                    id: 'save',
                    label: 'Download',
                    icon: <Download />,
                    onSelect: say('downloaded'),
                  },
                  {
                    id: 'delete',
                    label: 'Delete',
                    icon: <Trash2 />,
                    danger: true,
                    separated: true,
                    disabled: locked,
                    onSelect: say('deleted, well, not really'),
                  },
                ]}
              >
                <button
                  type="button"
                  onClick={say('opened')}
                  className="group block w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-3 focus-visible:ring-offset-background"
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={src}
                    alt=""
                    draggable={false}
                    className="aspect-3/4 w-full rounded-2xl object-cover transition-transform duration-200 group-active:scale-98"
                  />
                  <span className="mt-2 block text-center text-sm font-medium">{name}</span>
                </button>
              </ContextMenu>
            );
          })}
        </div>
        <output className="mt-3 block text-center text-sm text-muted-foreground">{message}</output>
      </div>
    </DemoStage>
  );
}
