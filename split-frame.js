/**
 * 분할 액자. GIF 만들기 상태와 저장 함수는 건드리지 않는다.
 * 탭이 분할 액자일 때 헤더 초기화만 캡처 단계에서 가로챈다.
 */

const THIRD = 1 / 3;
const TWO_THIRDS = 2 / 3;
const MAX_LONG = 4096;
const MM_PER_IN = 25.4;

const RATIOS = [
  { id: '1:1', w: 1, h: 1 },
  { id: '4:5', w: 4, h: 5 },
  { id: '3:4', w: 3, h: 4 },
  { id: '9:16', w: 9, h: 16 },
  { id: '16:9', w: 16, h: 9 },
];

const PRINTS = [
  { id: '3.5x5', shortIn: 3.5, longIn: 5, portraitLabel: '3.5x5', landscapeLabel: '5x3.5' },
  { id: '4x6', shortIn: 4, longIn: 6, portraitLabel: '4x6', landscapeLabel: '6x4' },
  { id: '5x7', shortIn: 5, longIn: 7, portraitLabel: '5x7', landscapeLabel: '7x5' },
  { id: '8x10', shortIn: 8, longIn: 10, portraitLabel: '8x10', landscapeLabel: '10x8' },
  { id: 'A4', shortIn: 210 / MM_PER_IN, longIn: 297 / MM_PER_IN, portraitLabel: 'A4 세로', landscapeLabel: 'A4 가로' },
  { id: '11x14', shortIn: 11, longIn: 14, portraitLabel: '11x14', landscapeLabel: '14x11' },
];

const BORDER_COLOR = {
  white: '#ffffff',
  black: '#000000',
  yellow: '#ffd60a',
  gray: '#2c2c2e',
};

const GAP_RATIO = { none: 0, thin: 0.014, wide: 0.034 };

export const LAYOUTS = {
  2: [
    { name: '좌우', cells: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 1 },
    ] },
    { name: '위아래', cells: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 1, h: 0.5 },
    ] },
  ],
  3: [
    { name: '세로 3칸', cells: [
      { x: 0, y: 0, w: THIRD, h: 1 },
      { x: THIRD, y: 0, w: THIRD, h: 1 },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: 1 },
    ] },
    { name: '가로 3칸', cells: [
      { x: 0, y: 0, w: 1, h: THIRD },
      { x: 0, y: THIRD, w: 1, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: 1, h: THIRD },
    ] },
    { name: '큰칸 하나', cells: [
      { x: 0, y: 0, w: TWO_THIRDS, h: 1 },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: 0.5 },
      { x: TWO_THIRDS, y: 0.5, w: THIRD, h: 0.5 },
    ] },
  ],
  4: [
    { name: '2곱하기 2', cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ] },
    { name: '큰칸 하나', cells: [
      { x: 0, y: 0, w: 1, h: TWO_THIRDS },
      { x: 0, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: THIRD, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: TWO_THIRDS, w: THIRD, h: THIRD },
    ] },
    { name: '세로 4칸', cells: [
      { x: 0, y: 0, w: 0.25, h: 1 },
      { x: 0.25, y: 0, w: 0.25, h: 1 },
      { x: 0.5, y: 0, w: 0.25, h: 1 },
      { x: 0.75, y: 0, w: 0.25, h: 1 },
    ] },
  ],
  5: [
    { name: '위 2 아래 3', cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: THIRD, h: 0.5 },
      { x: THIRD, y: 0.5, w: THIRD, h: 0.5 },
      { x: TWO_THIRDS, y: 0.5, w: THIRD, h: 0.5 },
    ] },
    { name: '큰칸 하나', cells: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0.5, w: 0.25, h: 0.5 },
    ] },
  ],
  6: [
    { name: '2곱하기 3', cells: [
      { x: 0, y: 0, w: 0.5, h: THIRD },
      { x: 0.5, y: 0, w: 0.5, h: THIRD },
      { x: 0, y: THIRD, w: 0.5, h: THIRD },
      { x: 0.5, y: THIRD, w: 0.5, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: 0.5, h: THIRD },
      { x: 0.5, y: TWO_THIRDS, w: 0.5, h: THIRD },
    ] },
    { name: '3곱하기 2', cells: [
      { x: 0, y: 0, w: THIRD, h: 0.5 },
      { x: THIRD, y: 0, w: THIRD, h: 0.5 },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: 0.5 },
      { x: 0, y: 0.5, w: THIRD, h: 0.5 },
      { x: THIRD, y: 0.5, w: THIRD, h: 0.5 },
      { x: TWO_THIRDS, y: 0.5, w: THIRD, h: 0.5 },
    ] },
    { name: '큰칸 하나', cells: [
      { x: 0, y: 0, w: TWO_THIRDS, h: TWO_THIRDS },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: THIRD, w: THIRD, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: THIRD, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: TWO_THIRDS, w: THIRD, h: THIRD },
    ] },
  ],
  7: [
    { name: '위 3 아래 4', cells: [
      { x: 0, y: 0, w: THIRD, h: 0.5 },
      { x: THIRD, y: 0, w: THIRD, h: 0.5 },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: 0.5 },
      { x: 0, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.25, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0.5, w: 0.25, h: 0.5 },
    ] },
    { name: '위 2 중 3 아래 2', cells: [
      { x: 0, y: 0, w: 0.5, h: THIRD },
      { x: 0.5, y: 0, w: 0.5, h: THIRD },
      { x: 0, y: THIRD, w: THIRD, h: THIRD },
      { x: THIRD, y: THIRD, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: THIRD, w: THIRD, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: 0.5, h: THIRD },
      { x: 0.5, y: TWO_THIRDS, w: 0.5, h: THIRD },
    ] },
  ],
  8: [
    { name: '2곱하기 4', cells: [
      { x: 0, y: 0, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0, w: 0.5, h: 0.25 },
      { x: 0, y: 0.25, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.25, w: 0.5, h: 0.25 },
      { x: 0, y: 0.5, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.25 },
      { x: 0, y: 0.75, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.75, w: 0.5, h: 0.25 },
    ] },
    { name: '4곱하기 2', cells: [
      { x: 0, y: 0, w: 0.25, h: 0.5 },
      { x: 0.25, y: 0, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0, w: 0.25, h: 0.5 },
      { x: 0, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.25, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0.5, w: 0.25, h: 0.5 },
    ] },
    { name: '위 3 중 3 아래 2', cells: [
      { x: 0, y: 0, w: THIRD, h: THIRD },
      { x: THIRD, y: 0, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: THIRD },
      { x: 0, y: THIRD, w: THIRD, h: THIRD },
      { x: THIRD, y: THIRD, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: THIRD, w: THIRD, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: 0.5, h: THIRD },
      { x: 0.5, y: TWO_THIRDS, w: 0.5, h: THIRD },
    ] },
  ],
  9: [
    { name: '3곱하기 3', cells: [
      { x: 0, y: 0, w: THIRD, h: THIRD },
      { x: THIRD, y: 0, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: 0, w: THIRD, h: THIRD },
      { x: 0, y: THIRD, w: THIRD, h: THIRD },
      { x: THIRD, y: THIRD, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: THIRD, w: THIRD, h: THIRD },
      { x: 0, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: THIRD, y: TWO_THIRDS, w: THIRD, h: THIRD },
      { x: TWO_THIRDS, y: TWO_THIRDS, w: THIRD, h: THIRD },
    ] },
  ],
};

const PANEL_SOURCE_MAX = 2048;
const EMPTY_PHOTOS = () => [null, null, null, null, null, null, null, null, null];
const EMPTY_LAYOUT_IDX = () => ({ 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 });

const EMPTY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="9" cy="10" r="1.3" fill="currentColor" stroke="none"></circle><path d="M4 16.5l4.2-3.4 3.1 2.4 2.4-1.8L20 17"></path></svg>`;

const state = {
  tab: 'gif',
  sizeMode: 'ratio',
  ratioId: '4:5',
  printId: '4x6',
  orient: 'portrait',
  split: 4,
  layoutIdx: EMPTY_LAYOUT_IDX(),
  gapId: 'thin',
  borderId: 'white',
  sizeId: '2048',
  photos: EMPTY_PHOTOS(),
  selected: null,
  resultUrl: null,
  resultFile: null,
  composing: false,
};

let pickMode = null;
let drag = null;
let toastTimer = null;
let started = false;

const $ = (id) => document.getElementById(id);

export function cellPixels(cell, W, H, gap) {
  const x0 = cell.x * W;
  const y0 = cell.y * H;
  const x1 = (cell.x + cell.w) * W;
  const y1 = (cell.y + cell.h) * H;
  const left = cell.x < 0.0001 ? gap : x0 + gap / 2;
  const top = cell.y < 0.0001 ? gap : y0 + gap / 2;
  const right = cell.x + cell.w > 0.9999 ? W - gap : x1 - gap / 2;
  const bottom = cell.y + cell.h > 0.9999 ? H - gap : y1 - gap / 2;
  return { x: left, y: top, w: Math.max(1, right - left), h: Math.max(1, bottom - top) };
}

export function coverRect(pw, ph, cw, ch, ox, oy) {
  const s = Math.max(cw / pw, ch / ph);
  const dw = pw * s;
  const dh = ph * s;
  return { dx: (cw - dw) * ox, dy: (ch - dh) * oy, dw, dh };
}

export function storedSourceSize(width, height, split) {
  const long = Math.max(width, height);
  if (split < 7 || long <= PANEL_SOURCE_MAX) {
    return { w: width, h: height, shrink: false };
  }
  const scale = PANEL_SOURCE_MAX / long;
  return {
    w: Math.max(1, Math.round(width * scale)),
    h: Math.max(1, Math.round(height * scale)),
    shrink: true,
  };
}

export function panelBitmapSize(photoW, photoH, rectW, rectH) {
  const cover = coverRect(photoW, photoH, rectW, rectH, 0.5, 0.5);
  let dw = cover.dw;
  let dh = cover.dh;
  const long = Math.max(dw, dh);
  if (long > PANEL_SOURCE_MAX) {
    const scale = PANEL_SOURCE_MAX / long;
    dw *= scale;
    dh *= scale;
  }
  const w = Math.max(1, Math.round(dw));
  const h = Math.max(1, Math.round(dh));
  if (w >= photoW && h >= photoH) return { w: photoW, h: photoH, shrink: false };
  return { w, h, shrink: true };
}

function aspectOf(s) {
  if (s.sizeMode === 'ratio') {
    const ratio = RATIOS.find((item) => item.id === s.ratioId) || RATIOS[1];
    return { w: ratio.w, h: ratio.h };
  }
  const print = PRINTS.find((item) => item.id === s.printId) || PRINTS[1];
  if (s.orient === 'landscape') return { w: print.longIn, h: print.shortIn };
  return { w: print.shortIn, h: print.longIn };
}

export function computeOutput(s) {
  const aspect = aspectOf(s);
  let w;
  let h;
  if (s.sizeMode === 'print' && String(s.sizeId) === '300') {
    w = Math.round(aspect.w * 300);
    h = Math.round(aspect.h * 300);
  } else {
    const longEdge = Number(s.sizeId) === 1080 ? 1080 : 2048;
    if (aspect.w >= aspect.h) {
      w = longEdge;
      h = Math.round((longEdge * aspect.h) / aspect.w);
    } else {
      h = longEdge;
      w = Math.round((longEdge * aspect.w) / aspect.h);
    }
  }
  let capped = false;
  const long = Math.max(w, h);
  if (long > MAX_LONG) {
    capped = true;
    const scale = MAX_LONG / long;
    w = Math.round(w * scale);
    h = Math.round(h * scale);
    if (w >= h) w = MAX_LONG;
    else h = MAX_LONG;
  }
  return { w, h, capped };
}

export function getFrameState() {
  return {
    tab: state.tab,
    sizeMode: state.sizeMode,
    ratioId: state.ratioId,
    printId: state.printId,
    orient: state.orient,
    split: state.split,
    layoutIdx: { ...state.layoutIdx },
    gapId: state.gapId,
    borderId: state.borderId,
    sizeId: state.sizeId,
    selected: state.selected,
    composing: state.composing,
    output: computeOutput(state),
    photos: state.photos.map((photo) => (photo
      ? { url: photo.url, w: photo.w, h: photo.h, ox: photo.ox, oy: photo.oy }
      : null)),
  };
}

function currentLayout() {
  const list = LAYOUTS[state.split];
  const idx = state.layoutIdx[state.split] || 0;
  return list[Math.min(idx, list.length - 1)];
}

function currentSizeLabel() {
  if (state.sizeMode === 'ratio') return state.ratioId;
  const print = PRINTS.find((item) => item.id === state.printId) || PRINTS[1];
  return state.orient === 'landscape' ? print.landscapeLabel : print.portraitLabel;
}

function fileName() {
  const label = currentSizeLabel().replace(/:/g, 'x').replace(/\s+/g, '_');
  return `분할액자_${label}.png`;
}

function gapPixels(w, h) {
  return (GAP_RATIO[state.gapId] || 0) * Math.min(w, h);
}

function filledCount() {
  let count = 0;
  for (let i = 0; i < state.split; i += 1) if (state.photos[i]) count += 1;
  return count;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function showToast(message, duration = 2700) {
  const toast = $('toastEl');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('opacity-0', '-translate-y-2');
  toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, duration);
}

function releasePhoto(photo) {
  if (!photo) return;
  if (photo.url) URL.revokeObjectURL(photo.url);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => {
      img.onload = null;
      img.onerror = null;
      reject(new Error('timeout'));
    }, 20000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('error'));
    };
    img.src = url;
  });
}

async function drawableToJpeg(drawable, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(drawable, 0, 0, width, height);
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function shrinkPhoto(photo) {
  const target = storedSourceSize(photo.w, photo.h, state.split);
  if (!target.shrink) return photo;
  let bitmap = null;
  try {
    const response = await fetch(photo.url);
    const blob = await response.blob();
    bitmap = await createImageBitmap(blob, {
      resizeWidth: target.w,
      resizeHeight: target.h,
      resizeQuality: 'high',
      imageOrientation: 'from-image',
    });
  } catch (err) {
    bitmap = null;
  }
  try {
    let jpeg = null;
    let width = target.w;
    let height = target.h;
    if (bitmap) {
      width = bitmap.width || target.w;
      height = bitmap.height || target.h;
      jpeg = await drawableToJpeg(bitmap, width, height);
    } else {
      const img = await loadImage(photo.url);
      jpeg = await drawableToJpeg(img, target.w, target.h);
    }
    if (!jpeg) return photo;
    const url = URL.createObjectURL(jpeg);
    URL.revokeObjectURL(photo.url);
    return { url, w: width, h: height, ox: photo.ox, oy: photo.oy };
  } catch (err) {
    return photo;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      try { bitmap.close(); } catch (err) { /* 이미 닫힌 비트맵 */ }
    }
  }
}

async function shrinkLoadedPhotos() {
  for (let i = 0; i < state.photos.length; i += 1) {
    const photo = state.photos[i];
    if (!photo) continue;
    const next = await shrinkPhoto(photo);
    if (next !== photo) state.photos[i] = next;
  }
}

async function photoFromBitmap(bitmap) {
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('empty');
    return { url, w: img.naturalWidth, h: img.naturalHeight, ox: 0.5, oy: 0.5 };
  } catch (err) {
    URL.revokeObjectURL(url);
    return null;
  }
}

async function decodePhoto(file) {
  const url = URL.createObjectURL(file);
  let img = null;
  try {
    img = await loadImage(url);
  } catch (err) {
    img = null;
  }
  let bitmap = null;
  if (typeof createImageBitmap === 'function') {
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (err) {
      bitmap = null;
    }
  }
  const imgW = img && img.naturalWidth ? img.naturalWidth : 0;
  const imgH = img && img.naturalHeight ? img.naturalHeight : 0;
  const bmpW = bitmap && bitmap.width ? bitmap.width : 0;
  const bmpH = bitmap && bitmap.height ? bitmap.height : 0;
  try {
    if (bmpW > 0 && (bmpW !== imgW || bmpH !== imgH)) {
      const oriented = await photoFromBitmap(bitmap);
      URL.revokeObjectURL(url);
      return oriented;
    }
    if (imgW > 0 && imgH > 0) {
      return { url, w: imgW, h: imgH, ox: 0.5, oy: 0.5 };
    }
    URL.revokeObjectURL(url);
    return null;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      try { bitmap.close(); } catch (err) { /* 이미 닫힌 비트맵 */ }
    }
  }
}

function setPhoto(index, photo) {
  releasePhoto(state.photos[index]);
  photo.ox = 0.5;
  photo.oy = 0.5;
  state.photos[index] = photo;
}

function clearPhoto(index) {
  releasePhoto(state.photos[index]);
  state.photos[index] = null;
  if (state.selected === index) state.selected = null;
}

function placeMany(photos) {
  const empties = [];
  for (let i = 0; i < state.split; i += 1) {
    if (!state.photos[i]) empties.push(i);
  }
  if (empties.length === 0) {
    const count = Math.min(photos.length, state.split);
    for (let i = 0; i < count; i += 1) setPhoto(i, photos[i]);
    for (let i = count; i < photos.length; i += 1) releasePhoto(photos[i]);
    return;
  }
  const count = Math.min(photos.length, empties.length);
  for (let i = 0; i < count; i += 1) setPhoto(empties[i], photos[i]);
  for (let i = count; i < photos.length; i += 1) releasePhoto(photos[i]);
}

function openPicker(mode) {
  const input = $('sfFileInput');
  if (!input) return;
  pickMode = mode;
  input.value = '';
  input.multiple = mode.type === 'multi';
  input.click();
}

async function onFilesChosen(event) {
  const input = event.target;
  const files = [...(input.files || [])];
  input.value = '';
  const mode = pickMode;
  pickMode = null;
  if (!files.length || !mode) return;
  const loaded = [];
  let bad = 0;
  for (const file of files) {
    let photo = await decodePhoto(file);
    if (photo && state.split >= 7) photo = await shrinkPhoto(photo);
    if (photo) loaded.push(photo);
    else bad += 1;
  }
  if (bad > 0) {
    showToast(`읽을 수 없는 사진이 ${bad}장 있어요. 다른 사진을 골라 주세요.`);
  }
  if (!loaded.length) return;
  if (mode.type === 'multi') {
    placeMany(loaded);
  } else {
    setPhoto(mode.index, loaded[0]);
    state.selected = mode.index;
    for (let i = 1; i < loaded.length; i += 1) releasePhoto(loaded[i]);
  }
  render();
}

function previewBox(aspectW, aspectH) {
  const wrap = $('sfStageWrap');
  const maxW = Math.min(330, wrap && wrap.clientWidth ? wrap.clientWidth : 330);
  const maxH = 380;
  let w = maxW;
  let h = (maxW * aspectH) / aspectW;
  if (h > maxH) {
    h = maxH;
    w = (maxH * aspectW) / aspectH;
  }
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) };
}

function renderStage() {
  drag = null;
  const stage = $('sfStage');
  if (!stage) return;
  const aspect = aspectOf(state);
  const box = previewBox(aspect.w, aspect.h);
  const gap = gapPixels(box.w, box.h);
  const layout = currentLayout();
  stage.style.width = `${box.w}px`;
  stage.style.height = `${box.h}px`;
  stage.style.background = BORDER_COLOR[state.borderId] || '#ffffff';
  stage.replaceChildren();
  for (let i = 0; i < state.split; i += 1) {
    const rect = cellPixels(layout.cells[i], box.w, box.h, gap);
    const photo = state.photos[i];
    const cell = document.createElement('div');
    cell.className = `sf-cell${photo ? ' is-filled' : ''}${state.selected === i ? ' is-selected' : ''}`;
    cell.dataset.index = String(i);
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-label', photo ? `${i + 1}번 칸` : `${i + 1}번 칸, 사진 넣기`);
    cell.style.left = `${rect.x}px`;
    cell.style.top = `${rect.y}px`;
    cell.style.width = `${rect.w}px`;
    cell.style.height = `${rect.h}px`;
    if (photo) {
      const img = document.createElement('img');
      img.src = photo.url;
      img.alt = '';
      img.draggable = false;
      img.style.objectPosition = `${photo.ox * 100}% ${photo.oy * 100}%`;
      cell.appendChild(img);
    } else {
      const empty = document.createElement('div');
      empty.className = 'sf-empty';
      empty.innerHTML = `${EMPTY_ICON}<span>${i + 1}</span>`;
      cell.appendChild(empty);
    }
    stage.appendChild(cell);
  }
  updateSelectionUI();
}

function renderLayouts() {
  const root = $('sfLayouts');
  if (!root) return;
  const list = LAYOUTS[state.split];
  const active = state.layoutIdx[state.split] || 0;
  root.replaceChildren();
  list.forEach((layout, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `sf-layout-btn${index === active ? ' is-selected' : ''}`;
    btn.dataset.layout = String(index);
    btn.setAttribute('aria-label', layout.name);
    btn.setAttribute('aria-pressed', index === active ? 'true' : 'false');
    const grid = document.createElement('span');
    grid.className = 'sf-layout-grid';
    layout.cells.forEach((cell) => {
      const part = document.createElement('span');
      part.className = 'sf-layout-cell';
      part.style.left = `${cell.x * 100}%`;
      part.style.top = `${cell.y * 100}%`;
      part.style.width = `${cell.w * 100}%`;
      part.style.height = `${cell.h * 100}%`;
      grid.appendChild(part);
    });
    btn.appendChild(grid);
    root.appendChild(btn);
  });
}

function firstPhoto() {
  for (let i = 0; i < state.photos.length; i += 1) {
    if (state.photos[i]) return state.photos[i];
  }
  return null;
}

let printTries = 0;

function renderPrints() {
  const row = $('sfPrintRow');
  if (!row || state.sizeMode !== 'print') return;
  const width = row.clientWidth;
  if (!width) {
    if (state.tab !== 'frame' || printTries > 8) return;
    printTries += 1;
    requestAnimationFrame(renderPrints);
    return;
  }
  printTries = 0;
  const gap = 4;
  const items = PRINTS.map((print) => {
    const wIn = state.orient === 'landscape' ? print.longIn : print.shortIn;
    const hIn = state.orient === 'landscape' ? print.shortIn : print.longIn;
    const label = state.orient === 'landscape' ? print.landscapeLabel : print.portraitLabel;
    return { ...print, wIn, hIn, label };
  });
  const sum = items.reduce((total, item) => total + item.wIn, 0);
  const scale = Math.max(0.1, (width - gap * (items.length - 1) - 1) / sum);
  const photo = firstPhoto();
  row.replaceChildren();
  items.forEach((item) => {
    const fw = Math.max(16, Math.floor(item.wIn * scale));
    const fh = Math.max(18, Math.round(item.hIn * scale));
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `sf-print${item.id === state.printId ? ' is-selected' : ''}`;
    btn.dataset.print = item.id;
    btn.style.setProperty('--fw', String(fw));
    btn.style.setProperty('--fh', String(fh));
    btn.setAttribute('aria-pressed', item.id === state.printId ? 'true' : 'false');
    btn.setAttribute('aria-label', item.label);
    const easel = document.createElement('span');
    easel.className = 'sf-easel';
    const back = document.createElement('span');
    back.className = 'sf-easel-back';
    const foot = document.createElement('span');
    foot.className = 'sf-easel-foot';
    const wood = document.createElement('span');
    wood.className = 'sf-wood';
    const mat = document.createElement('span');
    mat.className = 'sf-mat';
    const inner = document.createElement('span');
    inner.className = 'sf-mat-inner';
    if (photo) {
      const img = document.createElement('img');
      img.src = photo.url;
      img.alt = '';
      img.draggable = false;
      inner.appendChild(img);
    }
    mat.appendChild(inner);
    wood.appendChild(mat);
    easel.append(back, foot, wood);
    const label = document.createElement('span');
    label.className = 'sf-print-label';
    label.textContent = item.label;
    btn.append(easel, label);
    row.appendChild(btn);
  });
}

function updateSelectionUI() {
  const tools = $('sfTools');
  const label = $('sfToolsLabel');
  const stage = $('sfStage');
  if (!tools || !stage) return;
  stage.querySelectorAll('.sf-cell').forEach((cell) => {
    cell.classList.toggle('is-selected', Number(cell.dataset.index) === state.selected);
  });
  const photo = state.selected == null ? null : state.photos[state.selected];
  if (state.selected == null || state.selected >= state.split || !photo) {
    tools.hidden = true;
    return;
  }
  tools.hidden = false;
  label.textContent = `${state.selected + 1}번 칸, 끌어서 위치 조정`;
}

function render() {
  const screen = $('sfScreen');
  if (!screen) return;
  screen.classList.toggle('is-active', state.tab === 'frame');
  screen.classList.toggle('is-print', state.sizeMode === 'print');
  const gifMain = document.querySelector('main');
  if (gifMain) gifMain.classList.toggle('hidden', state.tab === 'frame');
  $('sfTabGif').setAttribute('aria-selected', state.tab === 'gif' ? 'true' : 'false');
  $('sfTabFrame').setAttribute('aria-selected', state.tab === 'frame' ? 'true' : 'false');

  $('sfSizeLabel').textContent = currentSizeLabel();
  pressGroup('sfSizeMode', 'data-mode', state.sizeMode);
  pressGroup('sfRatioChips', 'data-ratio', state.ratioId);
  $('sfRatioChips').querySelectorAll('.sf-chip').forEach((chip) => {
    chip.classList.toggle('is-selected', chip.dataset.ratio === state.ratioId);
  });
  pressGroup('sfOrient', 'data-orient', state.orient);
  pressGroup('sfSplit', 'data-split', String(state.split));
  pressGroup('sfGap', 'data-gap', state.gapId);
  $('sfBorders').querySelectorAll('.sf-color').forEach((btn) => {
    const on = btn.dataset.border === state.borderId;
    btn.classList.toggle('is-selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  pressGroup('sfSizeOpts', 'data-size', String(state.sizeId));

  if (state.selected != null && (state.selected >= state.split || !state.photos[state.selected])) {
    state.selected = null;
  }

  const output = computeOutput(state);
  $('sfOutSize').textContent = `${output.w} x ${output.h}`;
  const cap = $('sfCapNote');
  cap.textContent = output.capped
    ? '아이폰 canvas 한계를 고려해 긴 변을 4096px로 줄였어요.'
    : '큰 크기는 긴 변 4096px까지만 저장해요.';
  cap.classList.toggle('is-capped', output.capped);

  const count = filledCount();
  const done = count === state.split;
  $('sfProgressCount').textContent = `${count}/${state.split}`;
  $('sfProgressFill').style.width = `${(count / state.split) * 100}%`;
  $('sfProgress').classList.toggle('is-done', done);
  const track = $('sfProgressTrack');
  track.setAttribute('aria-valuemax', String(state.split));
  track.setAttribute('aria-valuenow', String(count));
  $('sfHint').textContent = done
    ? '모든 칸이 채워졌어요. 칸을 눌러 교체하거나 끌어서 위치를 맞추세요.'
    : '빈 칸을 눌러 사진을 넣어 주세요';

  const need = state.split - count;
  const needEl = $('sfSaveNeed');
  const saveBtn = $('sfSaveBtn');
  if (state.composing) {
    saveBtn.disabled = true;
    saveBtn.textContent = '합성하는 중';
    needEl.hidden = true;
  } else if (need > 0) {
    saveBtn.disabled = true;
    saveBtn.textContent = '분할 액자 저장';
    needEl.hidden = false;
    needEl.textContent = `사진 ${need}장 더 넣어 주세요`;
  } else {
    saveBtn.disabled = false;
    saveBtn.textContent = '분할 액자 저장';
    needEl.hidden = true;
  }

  renderLayouts();
  renderPrints();
  renderStage();
}

function pressGroup(id, attr, value) {
  const root = $(id);
  if (!root) return;
  root.querySelectorAll(`[${attr}]`).forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.getAttribute(attr) === value ? 'true' : 'false');
  });
}

function selectCell(index) {
  if (!state.photos[index] || index >= state.split) return;
  state.selected = index;
  updateSelectionUI();
}

function onPointerDown(event) {
  const cell = event.target.closest('.sf-cell');
  const stage = $('sfStage');
  if (!cell || !stage.contains(cell)) return;
  const index = Number(cell.dataset.index);
  if (!state.photos[index]) return;
  event.preventDefault();
  cell.setPointerCapture(event.pointerId);
  const rect = cell.getBoundingClientRect();
  const photo = state.photos[index];
  drag = {
    index,
    pointerId: event.pointerId,
    cell,
    startX: event.clientX,
    startY: event.clientY,
    ox: photo.ox,
    oy: photo.oy,
    cw: rect.width,
    ch: rect.height,
    moved: false,
  };
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.moved && Math.hypot(dx, dy) <= 4) return;
  drag.moved = true;
  const photo = state.photos[drag.index];
  if (!photo) return;
  const scale = Math.max(drag.cw / photo.w, drag.ch / photo.h);
  const dw = photo.w * scale;
  const dh = photo.h * scale;
  if (Math.abs(dw - drag.cw) > 0.5) photo.ox = clamp(drag.ox + dx / (drag.cw - dw), 0, 1);
  if (Math.abs(dh - drag.ch) > 0.5) photo.oy = clamp(drag.oy + dy / (drag.ch - dh), 0, 1);
  const img = drag.cell.querySelector('img');
  if (img) img.style.objectPosition = `${photo.ox * 100}% ${photo.oy * 100}%`;
}

function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const index = drag.index;
  drag = null;
  selectCell(index);
}

async function imageOf(photo) {
  const img = await loadImage(photo.url);
  if (!img.naturalWidth) throw new Error('empty');
  return img;
}

async function decodeForPanel(photo, rect) {
  const img = await imageOf(photo);
  const target = panelBitmapSize(photo.w, photo.h, rect.w, rect.h);
  if (!target.shrink || typeof createImageBitmap !== 'function') {
    return { image: img, w: photo.w, h: photo.h, close() {} };
  }
  try {
    const bitmap = await createImageBitmap(img, {
      resizeWidth: target.w,
      resizeHeight: target.h,
      resizeQuality: 'high',
    });
    return {
      image: bitmap,
      w: bitmap.width || target.w,
      h: bitmap.height || target.h,
      close() {
        try { bitmap.close(); } catch (err) { /* 이미 닫힌 비트맵 */ }
      },
    };
  } catch (err) {
    return { image: img, w: photo.w, h: photo.h, close() {} };
  }
}

async function composePng() {
  const output = computeOutput(state);
  const canvas = document.createElement('canvas');
  canvas.width = output.w;
  canvas.height = output.h;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = BORDER_COLOR[state.borderId] || '#ffffff';
    ctx.fillRect(0, 0, output.w, output.h);
    const gap = gapPixels(output.w, output.h);
    const layout = currentLayout();
    if (state.split >= 7) {
      for (let index = 0; index < state.split; index += 1) {
        const photo = state.photos[index];
        const rect = cellPixels(layout.cells[index], output.w, output.h, gap);
        const decoded = await decodeForPanel(photo, rect);
        try {
          const cover = coverRect(decoded.w, decoded.h, rect.w, rect.h, photo.ox, photo.oy);
          ctx.save();
          ctx.beginPath();
          ctx.rect(rect.x, rect.y, rect.w, rect.h);
          ctx.clip();
          ctx.drawImage(decoded.image, rect.x + cover.dx, rect.y + cover.dy, cover.dw, cover.dh);
          ctx.restore();
        } finally {
          decoded.close();
        }
      }
    } else {
      const photos = [];
      for (let i = 0; i < state.split; i += 1) photos.push(state.photos[i]);
      const images = await Promise.all(photos.map((photo) => imageOf(photo)));
      images.forEach((img, index) => {
        const photo = photos[index];
        const rect = cellPixels(layout.cells[index], output.w, output.h, gap);
        const cover = coverRect(photo.w, photo.h, rect.w, rect.h, photo.ox, photo.oy);
        ctx.save();
        ctx.beginPath();
        ctx.rect(rect.x, rect.y, rect.w, rect.h);
        ctx.clip();
        ctx.drawImage(img, rect.x + cover.dx, rect.y + cover.dy, cover.dw, cover.dh);
        ctx.restore();
      });
    }
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function releaseResult() {
  if (state.resultUrl) {
    URL.revokeObjectURL(state.resultUrl);
    state.resultUrl = null;
  }
  state.resultFile = null;
  const img = $('sfResultImg');
  if (img) img.removeAttribute('src');
}

function closeResult() {
  $('sfResultModal').classList.add('hidden');
  releaseResult();
}

function showResult(blob, output) {
  releaseResult();
  const url = URL.createObjectURL(blob);
  const name = fileName();
  state.resultUrl = url;
  state.resultFile = new File([blob], name, { type: 'image/png' });
  const img = $('sfResultImg');
  img.src = url;
  img.alt = '완성된 분할 액자';
  $('sfResultBadge').textContent = `PNG, 칸 ${state.split}개`;
  $('sfMetaSize').textContent = formatBytes(blob.size);
  $('sfMetaDims').textContent = `${output.w} x ${output.h}`;
  $('sfMetaLabel').textContent = `${currentSizeLabel()}, ${currentLayout().name}`;
  $('sfResultModal').classList.remove('hidden');
}

async function saveFrame() {
  if (state.composing || filledCount() !== state.split) return;
  state.composing = true;
  render();
  const output = computeOutput(state);
  try {
    const blob = await composePng();
    if (!blob) {
      showToast('합성에 실패했어요. 다시 시도해 주세요.');
      return;
    }
    showResult(blob, output);
  } catch (err) {
    showToast('합성에 실패했어요. 다시 시도해 주세요.');
  } finally {
    state.composing = false;
    render();
  }
}

async function shareResult() {
  const file = state.resultFile;
  const url = state.resultUrl;
  if (!file) return;
  if (navigator.share) {
    try {
      const shareData = { files: [file], title: '분할 액자' };
      if (!navigator.canShare || navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  if (!url) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('분할 액자 파일을 다운로드했어요.');
}

function resetFrame() {
  state.photos.forEach(releasePhoto);
  state.photos = EMPTY_PHOTOS();
  state.sizeMode = 'ratio';
  state.ratioId = '4:5';
  state.printId = '4x6';
  state.orient = 'portrait';
  state.split = 4;
  state.layoutIdx = EMPTY_LAYOUT_IDX();
  state.gapId = 'thin';
  state.borderId = 'white';
  state.sizeId = '2048';
  state.selected = null;
  state.composing = false;
  pickMode = null;
  closeResult();
  render();
  showToast('분할 액자를 초기화했어요.');
}

function setTab(tab) {
  state.tab = tab;
  render();
  if (tab === 'frame') requestAnimationFrame(render);
}

function bind() {
  $('sfTabGif').addEventListener('click', () => setTab('gif'));
  $('sfTabFrame').addEventListener('click', () => setTab('frame'));

  $('resetBtn').addEventListener('click', (event) => {
    if (state.tab !== 'frame') return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    resetFrame();
  }, true);

  $('sfSizeMode').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-mode]');
    if (!btn) return;
    const mode = btn.dataset.mode;
    if (mode === state.sizeMode) return;
    state.sizeMode = mode;
    state.sizeId = mode === 'print' ? '300' : '2048';
    render();
  });

  $('sfRatioChips').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-ratio]');
    if (!btn || state.ratioId === btn.dataset.ratio) return;
    state.ratioId = btn.dataset.ratio;
    render();
  });

  $('sfOrient').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-orient]');
    if (!btn || state.orient === btn.dataset.orient) return;
    state.orient = btn.dataset.orient;
    render();
  });

  $('sfSplit').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-split]');
    if (!btn) return;
    const split = Number(btn.dataset.split);
    if (!LAYOUTS[split] || split === state.split) return;
    state.split = split;
    if (split >= 7) {
      shrinkLoadedPhotos().then(() => render()).catch(() => render());
      return;
    }
    render();
  });

  $('sfLayouts').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-layout]');
    if (!btn) return;
    state.layoutIdx[state.split] = Number(btn.dataset.layout);
    render();
  });

  $('sfGap').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-gap]');
    if (!btn || state.gapId === btn.dataset.gap) return;
    state.gapId = btn.dataset.gap;
    render();
  });

  $('sfBorders').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-border]');
    if (!btn || state.borderId === btn.dataset.border) return;
    state.borderId = btn.dataset.border;
    render();
  });

  $('sfSizeOpts').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-size]');
    if (!btn || String(state.sizeId) === btn.dataset.size) return;
    state.sizeId = btn.dataset.size;
    render();
  });

  $('sfPrintRow').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-print]');
    if (!btn || state.printId === btn.dataset.print) return;
    state.printId = btn.dataset.print;
    render();
  });

  const stage = $('sfStage');
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('click', (event) => {
    const cell = event.target.closest('.sf-cell');
    if (!cell) return;
    const index = Number(cell.dataset.index);
    if (!state.photos[index]) openPicker({ type: 'cell', index });
  });
  stage.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const cell = event.target.closest('.sf-cell');
    if (!cell) return;
    event.preventDefault();
    const index = Number(cell.dataset.index);
    if (!state.photos[index]) openPicker({ type: 'cell', index });
    else selectCell(index);
  });

  $('sfMultiBtn').addEventListener('click', () => openPicker({ type: 'multi' }));
  $('sfFileInput').addEventListener('change', (event) => {
    onFilesChosen(event).catch(() => {
      showToast('읽을 수 없는 사진이 1장 있어요. 다른 사진을 골라 주세요.');
    });
  });
  $('sfReplaceBtn').addEventListener('click', () => {
    if (state.selected == null) return;
    openPicker({ type: 'replace', index: state.selected });
  });
  $('sfClearBtn').addEventListener('click', () => {
    if (state.selected == null) return;
    clearPhoto(state.selected);
    render();
  });
  $('sfSaveBtn').addEventListener('click', () => { saveFrame(); });
  $('sfShareBtn').addEventListener('click', () => { shareResult(); });
  $('sfCloseResultBtn').addEventListener('click', closeResult);
  $('sfTweakBtn').addEventListener('click', closeResult);
  $('sfResultModal').addEventListener('click', (event) => {
    if (event.target === $('sfResultModal')) closeResult();
  });

  const screen = $('sfScreen');
  if (typeof ResizeObserver === 'function') {
    let timer = null;
    let lastWidth = -1;
    const observer = new ResizeObserver(() => {
      if (state.tab !== 'frame' || drag) return;
      const width = screen.clientWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (state.tab === 'frame' && !drag) render();
      }, 80);
    });
    observer.observe(screen);
  }
}

function start() {
  if (started || !$('sfScreen')) return;
  started = true;
  bind();
  render();
}

start();
