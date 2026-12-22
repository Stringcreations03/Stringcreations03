import { useEffect, useMemo, useRef, useState } from "react";
import {
  applyOfflineAiPatchBlend,
  buildMandalaSequence,
  buildPortraitSequence,
  generateCirclePins,
  rasterizeTextToGray,
} from "@/lib/stringArtEngine";
import {
  downloadCanvasPng,
  downloadSequenceCsv,
  downloadSvgFromPins,
} from "@/lib/stringArtExport";

const MODES = ["Portrait", "Mandala", "Text", "AI-patch"];
const SIZE = 512;

export default function StringArtStudio() {
  const [mode, setMode] = useState("Portrait");
  const [pinCount, setPinCount] = useState(180);
  const [linesCount, setLinesCount] = useState(1200);
  const [textInput, setTextInput] = useState("STRING");
  const [patchStrength, setPatchStrength] = useState(0.65);
  const [sourceGray, setSourceGray] = useState(() => rasterizeTextToGray("STRING", SIZE, 88));
  const [patchGray, setPatchGray] = useState(() => rasterizeTextToGray("ART", SIZE, 96));
  const [sequence, setSequence] = useState([]);

  const canvasRef = useRef(null);
  const pins = useMemo(() => generateCirclePins(pinCount, SIZE, 24), [pinCount]);

  const handleImageUpload = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = SIZE;
        c.height = SIZE;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, SIZE, SIZE);
        const scale = Math.min(SIZE / img.width, SIZE / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
        const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
        const gray = new Uint8ClampedArray(SIZE * SIZE);
        for (let i = 0; i < SIZE * SIZE; i++) gray[i] = data[i * 4];
        setter(gray);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let seq = [];
    if (mode === "Mandala") {
      seq = buildMandalaSequence(pinCount, 12, 6);
    } else if (mode === "Text") {
      const gray = rasterizeTextToGray(textInput, SIZE, 84);
      seq = buildPortraitSequence(gray, SIZE, pins, { lines: linesCount, minGap: 14 });
    } else if (mode === "AI-patch") {
      const blended = applyOfflineAiPatchBlend(sourceGray, patchGray, patchStrength);
      seq = buildPortraitSequence(blended, SIZE, pins, { lines: linesCount, minGap: 16 });
    } else {
      seq = buildPortraitSequence(sourceGray, SIZE, pins, { lines: linesCount, minGap: 18 });
    }
    setSequence(seq);
  }, [mode, pinCount, linesCount, textInput, patchStrength, sourceGray, patchGray, pins]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0b1118";
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.strokeStyle = "rgba(232, 241, 245, 0.28)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 1; i < sequence.length; i++) {
      const a = pins[sequence[i - 1]];
      const b = pins[sequence[i]];
      if (!a || !b) continue;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  }, [pins, sequence]);

  return (
    <section
      className="relative rounded-2xl border border-white/10 overflow-hidden p-6 text-slate-100"
      style={{
        backgroundImage: "linear-gradient(rgba(8,14,22,0.88), rgba(8,14,22,0.94)), url('/branding/background.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <img
            src="/branding/logo.jpg"
            alt="Stringcreations03 logo"
            className="h-11 w-11 rounded-lg object-cover border border-white/15"
          />
          <div>
            <h2 className="text-xl font-semibold">Offline String Art Studio</h2>
            <p className="text-xs text-slate-300">
              Pins: {pinCount} · Steps: {sequence.length} · Zero external API required
            </p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border ${
                mode === m
                  ? "bg-sky-500/25 border-sky-400 text-white"
                  : "bg-slate-900/70 border-white/10 text-slate-300"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            width={SIZE}
            height={SIZE}
            className="w-full max-w-[460px] rounded-xl border border-white/15 bg-[#0b1118]"
          />
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => downloadCanvasPng(canvasRef.current, `${mode.toLowerCase()}-preview.png`)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/15 text-sm"
            >
              Export PNG
            </button>
            <button
              type="button"
              onClick={() => downloadSvgFromPins(pins, sequence, SIZE, `${mode.toLowerCase()}.svg`)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/15 text-sm"
            >
              Export SVG
            </button>
            <button
              type="button"
              onClick={() => downloadSequenceCsv(sequence, `${mode.toLowerCase()}-nails.csv`)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/15 text-sm"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 bg-slate-950/75 border border-white/10 rounded-xl p-4">
          <label className="block text-sm">
            Pins: {pinCount}
            <input
              type="range"
              min={90}
              max={300}
              value={pinCount}
              onChange={(e) => setPinCount(Number(e.target.value))}
              className="w-full mt-1"
            />
          </label>

          {mode !== "Mandala" && (
            <label className="block text-sm">
              Thread Lines: {linesCount}
              <input
                type="range"
                min={300}
                max={2400}
                step={100}
                value={linesCount}
                onChange={(e) => setLinesCount(Number(e.target.value))}
                className="w-full mt-1"
              />
            </label>
          )}

          {mode === "Text" && (
            <label className="block text-sm">
              Text
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="mt-1 w-full rounded-lg bg-slate-900 border border-white/15 px-3 py-2 text-sm"
              />
            </label>
          )}

          {(mode === "Portrait" || mode === "AI-patch") && (
            <label className="block text-sm">
              Base Image (Portrait / AI-patch)
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, setSourceGray)}
                className="mt-1 block w-full text-xs text-slate-300"
              />
            </label>
          )}

          {mode === "AI-patch" && (
            <>
              <label className="block text-sm">
                Patch Image (Offline Blend)
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, setPatchGray)}
                  className="mt-1 block w-full text-xs text-slate-300"
                />
              </label>
              <label className="block text-sm">
                Patch Blend Strength: {Math.round(patchStrength * 100)}%
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={patchStrength}
                  onChange={(e) => setPatchStrength(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>
            </>
          )}

          <div className="pt-3 border-t border-white/10 flex items-center gap-3">
            <img
              src="/branding/instagram_qr.jpg"
              alt="Instagram QR"
              className="h-16 w-16 rounded-lg object-cover border border-white/15"
            />
            <div className="text-xs text-slate-300">
              <p className="font-medium text-slate-100">Instagram & Orders</p>
              <p>Offline build માં QR અને logo સ્થાનિક રીતે bundle થયેલા રહેશે.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
