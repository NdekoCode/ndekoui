const POINTS = 40;

const WIDTH = 100;

const HEIGHT = 40;

const ROOM = 3;

// NOTE: the numbers wrap at 32 bits, so the server and the browser draw the same curve.
function scrambled(seed: number) {
  let value = Math.imul(seed, 2_654_435_761);
  value ^= value >>> 15;
  value = Math.imul(value, 3_266_489_917);
  value ^= value >>> 13;
  return value >>> 0;
}

function swingOf(seed: number) {
  const share = (scrambled(seed) % 1000) / 1000;
  return share * 2 - 1;
}

export function valuesOf(days: number, end: number) {
  const reach = 0.004 * Math.sqrt(days);
  const backwards = [end];
  let value = end;
  for (let place = 1; place < POINTS; place += 1) {
    const swing = swingOf(days * 1000 + place);
    value *= 1 - swing * reach - reach * 0.12;
    backwards.push(value);
  }
  return backwards.reverse();
}

export function curveOf(values: number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(high - low, 0.01);
  const last = values.length - 1;
  const points = values.map((value, index) => {
    const x = (index / last) * WIDTH;
    const share = (high - value) / span;
    const y = ROOM + share * (HEIGHT - ROOM * 2);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  const line = `M${points.join(' L')}`;
  const area = `${line} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z`;
  return { line, area };
}
