import { createPaintLoop } from '@/registry/core/canvas';
import { playSound } from '@/registry/core/sound';
import { near, swing } from '@/registry/core/stage-loop';
import { atRest, GUARD, jumpOf, pushOn, roomOf } from './guard-button.push';

export interface GuardSettings {
  isPushed: boolean;
  /** He is gone: it is confirmed, or on its way. */
  isBeaten: boolean;
  holdFor: number;
  onBeaten: () => void;
}
const nothing = { change: () => undefined, destroy: () => undefined };
interface Bit {
  part: SVGElement;
  x: number;
  y: number;
  right: number;
  up: number;
  age: number;
  spin: number;
}
const put = (part: Element | null | undefined, transform: string) =>
  part?.setAttribute('transform', transform);

/** Moves him, his face, the red and the letters. */
export function createGuard(host: HTMLElement, first: GuardSettings, still: boolean) {
  let settings = first;
  const parts = new Map<string, SVGElement>();
  for (const part of host.querySelectorAll<SVGElement>('[data-part]'))
    parts.set(part.dataset['part'] ?? '', part);
  const drops = [...host.querySelectorAll<SVGElement>('[data-drop]')];
  const letters = [...host.querySelectorAll<HTMLElement>('[data-letter]')];
  if (!parts.has('guard')) return nothing;
  const events = new AbortController();
  const { signal } = events;
  const push = atRest();
  let bits: Bit[] = [];
  let places: number[] = [];
  let width = 1;
  let height = 1;
  let time = 0;
  let nextDrop = 0;
  let nextTick = 0;
  let blink = 2;
  let wasBeaten = first.isBeaten;
  let effort = 0;
  /** He falls in from above when he is back. */
  const fall = { at: 0, speed: 0 };
  const eyes = { x: 0, y: 0, toX: 0, toY: 0 };

  function throwBit(x: number, y: number, right: number, up: number) {
    const part = drops.find((one) => !bits.some((bit) => bit.part === one));
    if (part) bits.push({ part, x, y, right, up, age: 0, spin: (Math.random() - 0.5) * 500 });
  }
  function paint(seconds: number): boolean {
    time += seconds;
    const { isPushed, isBeaten, holdFor } = settings;
    if (wasBeaten && !isBeaten) {
      Object.assign(push, atRest());
      Object.assign(fall, { at: still ? 0 : -70, speed: 0 });
    }
    wasBeaten = isBeaten;
    if (!isBeaten && pushOn(push, seconds, isPushed, holdFor)) {
      playSound('pop');
      if (!still)
        for (let i = 0; i < 9; i += 1)
          throwBit(width - 8, height / 2, -260 + i * 62, 130 + Math.random() * 190);
      settings = { ...settings, isBeaten: true };
      wasBeaten = true;
      settings.onBeaten();
    }
    const isGone = settings.isBeaten;
    const edge = isGone ? width : push.at * width;
    host.style.setProperty('--edge', `${edge.toFixed(2)}px`);
    effort = near(effort, isPushed ? 1 : 0, seconds, isPushed ? 9 : 4);

    const room = roomOf(edge, width);
    const falls = swing(fall, 0, seconds, { stiff: 260, calm: 15 });
    const shiver = still ? 0 : effort * Math.sin(time * 62) * (0.5 + push.at * 1.1);
    const free = Math.max(GUARD.side + GUARD.radius, edge + GUARD.radius * room + 1);
    const x = Math.min(width - GUARD.side - GUARD.radius * room, free) + shiver;
    const breath = still ? 0 : Math.sin(time * (push.rests < 2.2 ? 9 : 2.2)) * 0.022;
    const tall = 1 + (1 - room) * 0.24 - breath + Math.min(0.16, Math.abs(fall.speed) / 4200);
    const wide = Math.max(0.05, room) * (1 + breath);
    const guard = parts.get('guard');
    guard?.setAttribute('visibility', isGone ? 'hidden' : 'visible');
    put(guard, `translate(${x} ${height / 2 + fall.at}) scale(${wide} ${tall})`);
    // He leans into it, feet against the floor.
    put(parts.get('body'), `rotate(${(-effort * 13).toFixed(2)})`);
    const walk = isPushed && !still ? Math.sin(push.at * 64) * 3.2 : 0;
    put(parts.get('foot-a'), `translate(${effort * 6 + walk} 0)`);
    put(parts.get('foot-b'), `translate(${effort * 8 - walk} 0)`);
    parts.get('arms')?.setAttribute('opacity', String(Math.min(1, effort * 1.6)));

    eyes.x = near(eyes.x, isPushed ? -2.4 : eyes.toX, seconds, 12);
    eyes.y = near(eyes.y, isPushed ? 0.5 : eyes.toY, seconds, 12);
    put(parts.get('eyes'), `translate(${eyes.x} ${eyes.y})`);
    blink -= seconds;
    if (blink < 0) blink = 1.6 + Math.random() * 3;
    const isHard = isPushed && push.at > 0.52;
    const isGlad = !isPushed && push.rests < 1.7;
    for (const [name, isOn] of [
      ['open', !isHard && !isGlad],
      ['hard', isHard],
      ['glad', isGlad],
      ['brows', isPushed],
    ] as const)
      parts.get(name)?.setAttribute('visibility', isOn && !isGone ? 'inherit' : 'hidden');
    put(parts.get('open'), `scale(1 ${blink < 0.11 && !still ? 0.12 : 1 + effort * 0.2})`);
    const mouth = isHard
      ? 'M-3.6 7.6q1.2-1.7 2.4 0t2.4 0 2.4 0'
      : isGlad
        ? 'M-3.4 6q3.4 4.4 6.8 0z'
        : isPushed
          ? 'M-2.4 7.6h4.8'
          : 'M-2.4 6.6q2.4 1.8 4.8 0';
    const lips = parts.get('mouth');
    if (lips?.getAttribute('d') !== mouth) lips?.setAttribute('d', mouth);

    if (isPushed && !still) {
      nextDrop -= seconds * (0.5 + push.at * 1.4);
      if (nextDrop < 0) {
        nextDrop = 0.16;
        throwBit(x + 6, height / 2 - 17, 20 + Math.random() * 80, 90 + Math.random() * 90);
      }
      nextTick -= seconds;
      if (nextTick < 0) {
        nextTick = 0.13;
        playSound('tick', Math.round(push.at * 9) - 7);
      }
    }
    for (const bit of bits) {
      bit.age += seconds;
      bit.up -= 620 * seconds;
      bit.x += bit.right * seconds;
      bit.y -= bit.up * seconds;
      const fades = Math.max(0, 1 - bit.age / 0.75);
      bit.part.setAttribute('opacity', fades.toFixed(2));
      bit.part.setAttribute('fill', isGone ? (bit.spin > 0 ? '#f6f5f2' : '#e5383b') : '#4aa8ff');
      put(
        bit.part,
        `translate(${bit.x} ${bit.y}) rotate(${bit.spin * bit.age}) scale(${0.5 + fades * 0.5})`,
      );
    }
    for (const bit of bits) if (bit.age >= 0.75) bit.part.setAttribute('opacity', '0');
    bits = bits.filter(({ age }) => age < 0.75);

    for (const [i, letter] of letters.entries()) {
      const place = places[i] ?? 0;
      const jump = isGone || still ? 0 : jumpOf(place, x) * Math.min(1, push.at * 12);
      letter.style.transform = jump
        ? `translateY(${-jump * 37}px) rotate(${(place - x) * 0.5 * jump}deg)`
        : '';
      letter.dataset['over'] = String(place < edge);
    }
    return !isGone || bits.length > 0 || falls;
  }
  const loop = createPaintLoop(host, paint);
  const sizes = new ResizeObserver(() => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const left = host.getBoundingClientRect().left;
    const scale = host.getBoundingClientRect().width / host.offsetWidth || 1;
    places = letters.map((letter) => {
      letter.style.transform = '';
      const box = letter.getBoundingClientRect();
      return (box.left + box.width / 2 - left) / scale;
    });
    paint(0);
    loop.wake();
  });
  sizes.observe(host);
  // He keeps an eye on the pointer.
  window.addEventListener(
    'pointermove',
    (event) => {
      const box = host.getBoundingClientRect();
      const [right, down] = [
        event.clientX - box.left - 27,
        event.clientY - box.top - box.height / 2,
      ];
      const far = Math.max(60, Math.hypot(right, down));
      eyes.toX = (right / far) * 4;
      eyes.toY = (down / far) * 3;
    },
    { signal, passive: true },
  );

  return {
    change(next: GuardSettings) {
      settings = next;
      loop.wake();
    },
    destroy() {
      events.abort();
      sizes.disconnect();
      loop.destroy();
    },
  };
}
