import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { NowPlaying } from './now-playing.component';
import { nowPlayingMeta } from './now-playing.meta';

const songs = [
  { title: 'Low Tide', artist: 'Deep Work Radio', art: '/art/bloom.webp', duration: 215 },
  { title: 'Golden Waves', artist: 'Lumi', art: '/art/dunes.webp', duration: 184 },
  { title: 'Midnight Static', artist: 'Echo Valley', art: '/art/ink.webp', duration: 168 },
];

export function NowPlayingDemo() {
  const [index, setIndex] = useState(0);
  const [position, setPosition] = useState(83);
  const [playing, setPlaying] = useState(true);
  const song = songs[index] ?? { title: '', artist: '', art: '', duration: 0 };
  const go = (step: number) => () => {
    setIndex((index + step + songs.length) % songs.length);
    setPosition(0);
  };
  return (
    <WidgetStage
      name={nowPlayingMeta.name}
      size="wide"
      every={250}
      onTick={() => {
        if (playing) setPosition(position >= song.duration ? 0 : position + 0.25);
      }}
    >
      {(tone) => (
        <NowPlaying
          tone={tone}
          {...song}
          position={position}
          playing={playing}
          onPlayingChange={setPlaying}
          onPositionChange={setPosition}
          onPrevious={go(-1)}
          onNext={go(1)}
        />
      )}
    </WidgetStage>
  );
}
