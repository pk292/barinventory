// app/scan/page.tsx
"use client";
import { useState, useRef, useCallback } from "react";
import { fillLevelToLabel, fillLevelToMl } from "@/lib/bottleAnalyzer";

interface ScanResult {
  fillLevel: number;
  confidence: number;
  method: string;
}

export default function ScanPage() {
  const [image, setImage] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(110);
  const [roiTop, setRoiTop] = useState(5);
  const [roiBottom, setRoiBottom] = useState(90);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [bottleVolume, setBottleVolume] = useState(700);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target?.result as string);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = useCallback(async () => {
    if (!image) return;
    setAnalyzing(true);

    try {
      // Dynamically import to avoid SSR issues
      const { analyzeFillLevel } = await import("@/lib/bottleAnalyzer");
      const res = await analyzeFillLevel(image, threshold, roiTop, roiBottom);
      setResult(res);

      // Draw debug overlay on canvas
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const img = new Image();
          img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            // Draw ROI box
            const topPx = (roiTop / 100) * img.height;
            const bottomPx = (roiBottom / 100) * img.height;
            ctx.strokeStyle = "rgba(14, 165, 233, 0.8)";
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(0, topPx, img.width, bottomPx - topPx);

            // Draw fill level line
            const fillY = bottomPx - res.fillLevel * (bottomPx - topPx);
            ctx.strokeStyle = "rgba(251, 191, 36, 1)";
            ctx.lineWidth = 3;
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(0, fillY);
            ctx.lineTo(img.width, fillY);
            ctx.stroke();

            // Label
            ctx.fillStyle = "rgba(251, 191, 36, 1)";
            ctx.font = `bold ${Math.max(14, img.width / 20)}px sans-serif`;
            ctx.fillText(`${Math.round(res.fillLevel * 100)}%`, 8, fillY - 6);
          };
          img.src = image;
        }
      }
    } finally {
      setAnalyzing(false);
    }
  }, [image, threshold, roiTop, roiBottom]);

  const fillPct = result ? Math.round(result.fillLevel * 100) : null;
  const fillColor =
    fillPct === null ? "" :
    fillPct > 60 ? "text-emerald-400" :
    fillPct > 25 ? "text-amber-400" : "text-red-400";

  return (
    <div className="animate-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-semibold text-white">Flaschen-Scan</h1>
          <span className="badge bg-amber-500/20 text-amber-400">BETA</span>
        </div>
        <p className="text-gray-500 text-sm">
          Lade ein Foto einer Flasche hoch. Der Füllstand wird per Schwellenwert-Analyse ermittelt.
          KI-basierte Erkennung kommt in einer zukünftigen Version.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Left: Upload + Controls */}
        <div className="flex flex-col gap-4">
          {/* Upload */}
          <div className="card">
            <h2 className="text-sm font-semibold text-white mb-4">📸 Foto hochladen</h2>
            <div
              className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-sky-600 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              {image ? (
                <p className="text-sky-400 text-sm">✅ Bild geladen · Klicken zum Ändern</p>
              ) : (
                <>
                  <p className="text-3xl mb-2">📷</p>
                  <p className="text-gray-400 text-sm">Klicken oder Bild hierher ziehen</p>
                  <p className="text-gray-600 text-xs mt-1">JPG, PNG, WEBP</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>

          {/* Threshold Controls */}
          <div className="card">
            <h2 className="text-sm font-semibold text-white mb-4">🎛️ Einstellungen</h2>

            <div className="flex flex-col gap-4">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Schwellenwert (Helligkeit)
                  </label>
                  <span className="text-xs text-sky-400 font-mono">{threshold}</span>
                </div>
                <input
                  type="range" min="30" max="220" step="5"
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Niedriger = nur sehr dunkle Bereiche als Flüssigkeit gezählt
                </p>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Analyse-Bereich oben
                  </label>
                  <span className="text-xs text-sky-400 font-mono">{roiTop}%</span>
                </div>
                <input
                  type="range" min="0" max="30" step="1"
                  value={roiTop}
                  onChange={(e) => setRoiTop(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Analyse-Bereich unten
                  </label>
                  <span className="text-xs text-sky-400 font-mono">{roiBottom}%</span>
                </div>
                <input
                  type="range" min="70" max="100" step="1"
                  value={roiBottom}
                  onChange={(e) => setRoiBottom(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Flaschenvolumen (ml)
                  </label>
                  <span className="text-xs text-sky-400 font-mono">{bottleVolume}ml</span>
                </div>
                <select
                  className="input"
                  value={bottleVolume}
                  onChange={(e) => setBottleVolume(Number(e.target.value))}
                >
                  <option value={200}>200ml</option>
                  <option value={350}>350ml</option>
                  <option value={500}>500ml</option>
                  <option value={700}>700ml</option>
                  <option value={750}>750ml</option>
                  <option value={1000}>1000ml (1L)</option>
                  <option value={1500}>1500ml (1.5L)</option>
                </select>
              </div>
            </div>

            <button
              className="btn-primary w-full mt-4"
              disabled={!image || analyzing}
              onClick={analyzeImage}
            >
              {analyzing ? "Analysiere..." : "🔍 Füllstand analysieren"}
            </button>
          </div>
        </div>

        {/* Right: Result + Preview */}
        <div className="flex flex-col gap-4">
          {/* Result */}
          {result && (
            <div className="card">
              <h2 className="text-sm font-semibold text-white mb-4">📊 Ergebnis</h2>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-5xl font-bold font-mono ${fillColor}`}>
                  {fillPct}%
                </div>
                <div>
                  <p className="text-white font-medium">{fillLevelToLabel(result.fillLevel)}</p>
                  <p className="text-gray-500 text-sm">
                    ≈ {fillLevelToMl(result.fillLevel, bottleVolume)}ml von {bottleVolume}ml
                  </p>
                  <p className="text-gray-600 text-xs mt-1">
                    Methode: {result.method} · Konfidenz: {Math.round(result.confidence * 100)}%
                  </p>
                </div>
              </div>

              {/* Fill bar */}
              <div className="fill-bar h-4 mb-2">
                <div
                  className={`fill-bar-inner ${
                    fillPct! > 60 ? "bg-emerald-500" :
                    fillPct! > 25 ? "bg-amber-500" : "bg-red-500"
                  }`}
                  style={{ width: `${fillPct}%` }}
                />
              </div>

              <div className="mt-4 p-3 bg-blue-950/30 rounded-lg border border-blue-900/30">
                <p className="text-xs text-blue-300 font-medium mb-1">💡 Tipp für bessere Ergebnisse:</p>
                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                  <li>Flasche vor neutralem, hellem Hintergrund fotografieren</li>
                  <li>Gute Beleuchtung ohne starke Reflexionen</li>
                  <li>Flasche aufrecht und frontal aufnehmen</li>
                  <li>Schwellenwert anpassen bis Analyse passt</li>
                </ul>
              </div>
            </div>
          )}

          {/* Canvas Preview */}
          {image && (
            <div className="card">
              <h2 className="text-sm font-semibold text-white mb-4">
                🖼️ Vorschau {result ? "mit Analyse-Overlay" : ""}
              </h2>
              {result ? (
                <canvas
                  ref={canvasRef}
                  className="w-full rounded-lg border border-gray-800 max-h-96 object-contain"
                  style={{ imageRendering: "auto" }}
                />
              ) : (
                <img
                  src={image}
                  alt="Flasche"
                  className="w-full rounded-lg border border-gray-800 max-h-96 object-contain"
                />
              )}
            </div>
          )}

          {/* Future AI Feature Teaser */}
          <div className="card border-amber-900/30 bg-amber-950/10">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🤖</span>
              <div>
                <p className="text-amber-300 font-medium text-sm mb-1">KI-Analyse in Entwicklung</p>
                <p className="text-gray-500 text-xs">
                  Zukünftige Version: Automatische Erkennung des Füllstands mit Claude Vision API —
                  auch bei verschiedenen Flaschenformen, Beleuchtungen und Winkeln.
                  Kein manueller Schwellenwert nötig.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
