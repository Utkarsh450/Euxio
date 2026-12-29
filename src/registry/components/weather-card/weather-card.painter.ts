import { approach, fall, fallOf, makeDrops, type Drop } from './weather-card.fall';
import type { Sky } from './weather-card.types';

/** Longer pauses do not make the rain jump ahead. */
const maxStep = 0.04;

function paintRain(pen: CanvasRenderingContext2D, drops: readonly Drop[], amount: number) {
  const { width, height } = pen.canvas;
  const unit = height / 340;
  pen.strokeStyle = 'rgb(214 232 255)';
  for (const { x, y, near } of drops.slice(0, Math.ceil(drops.length * amount))) {
    const top = y * (height + 40 * unit) - 30 * unit;
    pen.globalAlpha = near * 0.5;
    pen.lineWidth = near * 1.4 * unit;
    pen.beginPath();
    pen.moveTo(x * width, top);
    pen.lineTo(x * width - 2.5 * unit, top + near * 20 * unit);
    pen.stroke();
  }
}

function paintSnow(pen: CanvasRenderingContext2D, flakes: readonly Drop[], amount: number) {
  const { width, height } = pen.canvas;
  const unit = height / 340;
  pen.fillStyle = '#fff';
  for (const { x, y, near, phase } of flakes.slice(0, Math.ceil(flakes.length * amount))) {
    const sway = Math.sin(y * 7 + phase) * 9 * unit;
    pen.globalAlpha = near * 0.85;
    pen.beginPath();
    pen.arc(
      x * width + sway,
      y * (height + 12 * unit) - 6 * unit,
      near * 2.7 * unit,
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
}

/** Draws rain and snow. A new sky starts and stops them little by little. */
export function createPainter(pen: CanvasRenderingContext2D, first: Sky) {
  let rain = makeDrops(70);
  let snow = makeDrops(60);
  let goal = fallOf[first];
  let amount = { ...goal };

  return {
    setSky: (sky: Sky) => {
      goal = fallOf[sky];
    },
    /** True while something falls or is about to. */
    isBusy: () => amount.rain + amount.snow + goal.rain + goal.snow > 0,
    /** Goes to the end of the change at once, for people who prefer less motion. */
    settle: () => {
      amount = { ...goal };
    },
    paint: (elapsed: number) => {
      const seconds = Math.min(maxStep, elapsed);
      amount = {
        rain: approach(amount.rain, goal.rain, seconds),
        snow: approach(amount.snow, goal.snow, seconds),
      };
      rain = rain.map((drop) => fall(drop, seconds, 1.7));
      snow = snow.map((drop) => fall(drop, seconds, 0.17));
      pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
      paintRain(pen, rain, amount.rain);
      paintSnow(pen, snow, amount.snow);
    },
  };
}
