import { useEffect, useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { MusicCard } from './music-card.component';
import { musicCardMeta } from './music-card.meta';

const songs = [
  { id: 'bloom', title: 'Soft Focus', artist: 'The Petals', duration: 146 },
  { id: 'dunes', title: 'Slow Waves', artist: 'Coastline', duration: 203 },
  { id: 'peak', title: 'First Light', artist: 'Rosa Ridge', duration: 178 },
] as const;

export function MusicCardDemo() {
  const [id, setId] = useState<string>(songs[0].id);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(38);
  const song = songs.find((one) => one.id === id) ?? songs[0];

  // Stands in for a real player.
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => setTime((now) => (now + 0.25) % song.duration), 250);
    return () => clearInterval(timer);
  }, [playing, song.duration]);

  return (
    <DemoStage
      enlarge="center"
      name={musicCardMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <label className={setting.row}>
          Song
          <select
            value={id}
            onChange={(event) => {
              setId(event.target.value);
              setTime(0);
            }}
            className={setting.select}
          >
            {songs.map((one) => (
              <option key={one.id} value={one.id}>
                {one.title}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <MusicCard
        title={song.title}
        artist={song.artist}
        cover={
          <img
            loading="lazy"
            decoding="async"
            src={`/art/${song.id}.webp`}
            alt=""
            draggable={false}
          />
        }
        duration={song.duration}
        time={time}
        onTimeChange={setTime}
        playing={playing}
        onPlayingChange={setPlaying}
      />
    </DemoStage>
  );
}
