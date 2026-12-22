export function downloadSequenceCsv(sequence, filename = "string-art-sequence.csv") {
  const rows = ["step,pin_index", ...sequence.map((pin, idx) => `${idx},${pin}`)];
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

export function downloadSvgFromPins(pins, sequence, size = 512, filename = "string-art.svg") {
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    `<rect width="${size}" height="${size}" fill="#0b1118"/>`,
    `<g stroke="#e8f1f5" stroke-opacity="0.28" stroke-width="0.9" fill="none">`,
  ];

  for (let i = 1; i < sequence.length; i++) {
    const a = pins[sequence[i - 1]];
    const b = pins[sequence[i]];
    if (!a || !b) continue;
    parts.push(`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`);
  }

  parts.push("</g></svg>");
  const blob = new Blob([parts.join("")], { type: "image/svg+xml;charset=utf-8;" });
  triggerDownload(blob, filename);
}

export function downloadCanvasPng(canvas, filename = "string-art-preview.png") {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (blob) triggerDownload(blob, filename);
  }, "image/png");
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
