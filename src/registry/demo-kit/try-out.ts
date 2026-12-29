/** "sweep" moves a pointer over the demo, "press" clicks its middle. */
export type TryOutKind = 'sweep' | 'press';

/** When a person does one of these on the demo, it is theirs. */
export const REAL = ['pointermove', 'pointerdown', 'keydown'] as const;

const SWEEP = 1300;
const HOLD = 260;
/** No real pointer has this number, so a demo never mixes the two up. */
const POINTER = 7001;

const upFrom = (element: Element | null) => {
  const all: Element[] = [];
  for (let one = element; one; one = one.parentElement) all.push(one);
  return all;
};

/** Shows a demo in use without a hand on it. Ends early once a real pointer or key arrives. */
export function tryOut(stage: HTMLElement, kind: TryOutKind): () => void {
  let over: Element | null = null;
  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let done = false;
  let spot = { clientX: 0, clientY: 0 };

  const send = (target: Element, type: string, more: PointerEventInit = {}) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: !/enter|leave/.test(type),
        cancelable: true,
        pointerId: POINTER,
        pointerType: 'mouse',
        isPrimary: true,
        ...spot,
        ...more,
      }),
    );

  /** A browser says which elements a pointer enters and leaves, so this does too. */
  function goTo(next: Element | null) {
    if (next === over) return;
    const [before, after] = [upFrom(over), upFrom(next)];
    if (over) send(over, 'pointerout', { relatedTarget: next });
    for (const one of before) if (!after.includes(one)) send(one, 'pointerleave');
    if (next) send(next, 'pointerover', { relatedTarget: over });
    for (const one of after.toReversed()) if (!before.includes(one)) send(one, 'pointerenter');
    over = next;
  }

  function moveTo(x: number, y: number) {
    const box = stage.getBoundingClientRect();
    spot = { clientX: box.left + box.width * x, clientY: box.top + box.height * y };
    const hit = document.elementFromPoint(spot.clientX, spot.clientY);
    if (!hit || !stage.contains(hit)) return false;
    goTo(hit);
    send(hit, 'pointermove');
    return true;
  }

  function stop() {
    if (done) return;
    done = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    for (const type of REAL) stage.removeEventListener(type, giveWay, true);
    if (over) goTo(null);
  }
  function giveWay(event: Event) {
    if (event.isTrusted) stop();
  }
  for (const type of REAL) stage.addEventListener(type, giveWay, true);

  if (kind === 'press') {
    const target = moveTo(0.5, 0.5) ? over : null;
    if (!target) {
      stop();
      return stop;
    }
    send(target, 'pointerdown', { button: 0, buttons: 1 });
    timer = setTimeout(() => {
      send(target, 'pointerup', { button: 0 });
      send(target, 'click', { button: 0, detail: 1 });
      stop();
    }, HOLD);
    return () => {
      if (!done) send(target, 'pointercancel');
      stop();
    };
  }

  let start: number | null = null;
  const step = (now: number) => {
    start ??= now;
    const part = Math.min(1, (now - start) / SWEEP);
    const eased = part * part * (3 - 2 * part);
    moveTo(0.14 + eased * 0.72, 0.5 + Math.sin(part * Math.PI * 2) * 0.12);
    if (part < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  frame = requestAnimationFrame(step);
  return stop;
}
