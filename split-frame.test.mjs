import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

globalThis.document = {
  getElementById() {
    return null;
  },
  querySelector() {
    return null;
  },
};

const {
  LAYOUTS,
  cellPixels,
  coverRect,
  getFrameState,
  panelBitmapSize,
  storedSourceSize,
} = await import('./split-frame.js');

const close = (a, b) => Math.abs(a - b) < 1e-9;

function sameCell(actual, expected) {
  return close(actual.x, expected.x)
    && close(actual.y, expected.y)
    && close(actual.w, expected.w)
    && close(actual.h, expected.h);
}

function tilesUnitSquare(cells) {
  const n = 12;
  const hits = Array.from({ length: n }, () => Array(n).fill(0));
  cells.forEach((cell) => {
    const x0 = cell.x * n;
    const y0 = cell.y * n;
    const x1 = (cell.x + cell.w) * n;
    const y1 = (cell.y + cell.h) * n;
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const cx = x + 0.5;
        const cy = y + 0.5;
        if (cx > x0 + 1e-6 && cx < x1 - 1e-6 && cy > y0 + 1e-6 && cy < y1 - 1e-6) {
          hits[y][x] += 1;
        }
      }
    }
  });
  return hits.every((row) => row.every((count) => count === 1));
}

const THIRD = 1 / 3;
const TWO_THIRDS = 2 / 3;

test('layouts 2 through 6 stay the same', () => {
  assert.deepEqual(LAYOUTS[2].map((layout) => layout.name), ['좌우', '위아래']);
  assert.deepEqual(LAYOUTS[3].map((layout) => layout.name), ['세로 3칸', '가로 3칸', '큰칸 하나']);
  assert.deepEqual(LAYOUTS[4].map((layout) => layout.name), ['2곱하기 2', '큰칸 하나', '세로 4칸']);
  assert.deepEqual(LAYOUTS[5].map((layout) => layout.name), ['위 2 아래 3', '큰칸 하나']);
  assert.deepEqual(LAYOUTS[6].map((layout) => layout.name), ['2곱하기 3', '3곱하기 2', '큰칸 하나']);
  assert.ok(sameCell(LAYOUTS[5][0].cells[0], { x: 0, y: 0, w: 0.5, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[5][0].cells[2], { x: 0, y: 0.5, w: THIRD, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[6][0].cells[0], { x: 0, y: 0, w: 0.5, h: THIRD }));
  assert.ok(sameCell(LAYOUTS[6][1].cells[2], { x: TWO_THIRDS, y: 0, w: THIRD, h: 0.5 }));
  assert.equal(LAYOUTS[6][0].cells.length, 6);
});

test('layouts 7, 8, and 9 fill the frame in row-major order', () => {
  assert.deepEqual(LAYOUTS[7].map((layout) => layout.name), ['위 3 아래 4', '위 2 중 3 아래 2']);
  assert.deepEqual(LAYOUTS[8].map((layout) => layout.name), ['2곱하기 4', '4곱하기 2', '위 3 중 3 아래 2']);
  assert.deepEqual(LAYOUTS[9].map((layout) => layout.name), ['3곱하기 3']);

  assert.ok(sameCell(LAYOUTS[7][0].cells[0], { x: 0, y: 0, w: THIRD, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[7][0].cells[3], { x: 0, y: 0.5, w: 0.25, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[7][0].cells[6], { x: 0.75, y: 0.5, w: 0.25, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[7][1].cells[0], { x: 0, y: 0, w: 0.5, h: THIRD }));
  assert.ok(sameCell(LAYOUTS[7][1].cells[2], { x: 0, y: THIRD, w: THIRD, h: THIRD }));
  assert.ok(sameCell(LAYOUTS[7][1].cells[5], { x: 0, y: TWO_THIRDS, w: 0.5, h: THIRD }));

  assert.ok(sameCell(LAYOUTS[8][0].cells[0], { x: 0, y: 0, w: 0.5, h: 0.25 }));
  assert.ok(sameCell(LAYOUTS[8][0].cells[7], { x: 0.5, y: 0.75, w: 0.5, h: 0.25 }));
  assert.ok(sameCell(LAYOUTS[8][1].cells[0], { x: 0, y: 0, w: 0.25, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[8][1].cells[7], { x: 0.75, y: 0.5, w: 0.25, h: 0.5 }));
  assert.ok(sameCell(LAYOUTS[8][2].cells[0], { x: 0, y: 0, w: THIRD, h: THIRD }));
  assert.ok(sameCell(LAYOUTS[8][2].cells[6], { x: 0, y: TWO_THIRDS, w: 0.5, h: THIRD }));
  assert.ok(sameCell(LAYOUTS[8][2].cells[7], { x: 0.5, y: TWO_THIRDS, w: 0.5, h: THIRD }));

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      assert.ok(sameCell(LAYOUTS[9][0].cells[row * 3 + col], {
        x: col * THIRD,
        y: row * THIRD,
        w: THIRD,
        h: THIRD,
      }));
    }
  }

  [7, 8, 9].forEach((count) => {
    LAYOUTS[count].forEach((layout) => {
      assert.equal(layout.cells.length, count, layout.name);
      assert.equal(tilesUnitSquare(layout.cells), true, layout.name);
    });
  });
});

test('every existing layout still tiles the frame once', () => {
  [2, 3, 4, 5, 6].forEach((count) => {
    LAYOUTS[count].forEach((layout) => {
      assert.equal(layout.cells.length, count, layout.name);
      assert.equal(tilesUnitSquare(layout.cells), true, layout.name);
    });
  });
});

test('panel gutters stay even, including uneven rows', () => {
  const gap = 20;
  const width = 400;
  const height = 600;
  const rects = LAYOUTS[7][0].cells.map((cell) => cellPixels(cell, width, height, gap));
  const topRight = rects[0].x + rects[0].w;
  assert.ok(close(rects[1].x - topRight, gap));
  const bottomRight = rects[3].x + rects[3].w;
  assert.ok(close(rects[4].x - bottomRight, gap));
  assert.ok(close(rects[3].y - (rects[0].y + rects[0].h), gap));
  assert.ok(close(rects[0].x, gap));
  assert.ok(close(rects[2].x + rects[2].w, width - gap));
  assert.ok(close(rects[6].y + rects[6].h, height - gap));
});

test('nine full-resolution photos are downscaled, six are not', () => {
  assert.deepEqual(storedSourceSize(8000, 6000, 6), { w: 8000, h: 6000, shrink: false });
  assert.deepEqual(storedSourceSize(8000, 6000, 9), { w: 2048, h: 1536, shrink: true });
  assert.deepEqual(storedSourceSize(1600, 1200, 9), { w: 1600, h: 1200, shrink: false });
  assert.equal(storedSourceSize(4032, 3024, 7).shrink, true);
  assert.equal(storedSourceSize(4032, 3024, 8).shrink, true);
  assert.ok(Math.max(storedSourceSize(4032, 3024, 9).w, storedSourceSize(4032, 3024, 9).h) <= 2048);

  const fitted = panelBitmapSize(8000, 6000, 900, 700);
  assert.equal(fitted.shrink, true);
  assert.ok(fitted.w <= 2048);
  assert.ok(fitted.h <= 2048);
  assert.ok(fitted.w < 8000 && fitted.h < 6000);
  const small = panelBitmapSize(400, 300, 900, 700);
  assert.equal(small.shrink, false);
  assert.deepEqual(small, { w: 400, h: 300, shrink: false });
});

test('frame state keeps nine photo slots and layout choices', () => {
  const frame = getFrameState();
  assert.equal(frame.photos.length, 9);
  assert.deepEqual(frame.layoutIdx, { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 });
  assert.equal(frame.split, 4);
});

test('cover math is unchanged for a centered crop', () => {
  const cover = coverRect(400, 200, 100, 100, 0.5, 0.5);
  assert.ok(close(cover.dh, 100));
  assert.ok(close(cover.dw, 200));
  assert.ok(close(cover.dx, -50));
  assert.ok(close(cover.dy, 0));
});

test('the split control and service worker expose the new counts', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  [2, 3, 4, 5, 6, 7, 8, 9].forEach((count) => {
    assert.match(html, new RegExp(`data-split="${count}"`));
  });
  const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  assert.match(worker, /gif-maker-v6/);
  assert.doesNotMatch(worker, /gif-maker-v5/);
});
