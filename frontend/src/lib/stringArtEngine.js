export function generateCirclePins(count = 180, size = 512, padding = 24) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - padding;
  const pins = [];
  for (let i = 0; i < count; i++) {
    const angle = (2 * Math.PI * i) / count;
    pins.push({
      id: i,
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    });
  }
  return pins;
}

function sampleLineDarkness(gray, width, height, p1, p2, samples = 80) {
  let sum = 0;
  for (let s = 1; s < samples; s++) {
    const t = s / samples;
    const x = Math.round(p1.x + (p2.x - p1.x) * t);
    const y = Math.round(p1.y + (p2.y - p1.y) * t);
    if (x >= 0 && x < width && y >= 0 && y < height) {
      sum += 255 - gray[y * width + x];
    }
  }
  return sum / samples;
}

export function buildPortraitSequence(gray, size, pins, options = {}) {
  const lines = options.lines ?? 1400;
  const minGap = options.minGap ?? 18;
  const working = new Float32Array(gray);
  const sequence = [0];
  let current = 0;

  for (let step = 0; step < lines; step++) {
    let bestPin = -1;
    let bestScore = -1;

    for (let candidate = 0; candidate < pins.length; candidate++) {
      const diff = Math.abs(candidate - current);
      const wrapDiff = Math.min(diff, pins.length - diff);
      if (wrapDiff < minGap) continue;

      const score = sampleLineDarkness(working, size, size, pins[current], pins[candidate], 60);
      if (score > bestScore) {
        bestScore = score;
        bestPin = candidate;
      }
    }

    if (bestPin === -1) break;
    sequence.push(bestPin);

    const p1 = pins[current];
    const p2 = pins[bestPin];
    for (let s = 0; s <= 60; s++) {
      const t = s / 60;
      const x = Math.round(p1.x + (p2.x - p1.x) * t);
      const y = Math.round(p1.y + (p2.y - p1.y) * t);
      if (x >= 0 && x < size && y >= 0 && y < size) {
        const idx = y * size + x;
        working[idx] = Math.min(255, working[idx] + 22);
      }
    }
    current = bestPin;
  }

  return sequence;
}

export function buildMandalaSequence(pinCount = 180, symmetry = 12, rings = 6) {
  const step = Math.max(1, Math.floor(pinCount / symmetry));
  const sequence = [];

  for (let r = 1; r <= rings; r++) {
    const skip = Math.max(2, Math.floor((pinCount / (rings * 2)) * r));
    for (let s = 0; s < symmetry; s++) {
      const start = (s * step + r * 3) % pinCount;
      const end = (start + skip) % pinCount;
      sequence.push(start, end);
    }
  }
  return sequence;
}

export function rasterizeTextToGray(text, size = 512, fontSize = 84) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "#000000";
  ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText((text || "STRING").slice(0, 14), size / 2, size / 2);

  const img = ctx.getImageData(0, 0, size, size).data;
  const gray = new Uint8ClampedArray(size * size);
  for (let i = 0; i < size * size; i++) {
    gray[i] = img[i * 4];
  }
  return gray;
}

export function applyOfflineAiPatchBlend(baseGray, patchGray, strength = 0.65) {
  const out = new Uint8ClampedArray(baseGray.length);
  for (let i = 0; i < baseGray.length; i++) {
    out[i] = Math.round(baseGray[i] * (1 - strength) + patchGray[i] * strength);
  }
  return out;
}
