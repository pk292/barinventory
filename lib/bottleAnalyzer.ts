// lib/bottleAnalyzer.ts
/**
 * Bottle Fill Level Analyzer
 * 
 * This module handles fill-level detection from images.
 * Currently implements threshold-based pixel analysis.
 * 
 * Future: Integrate with AI vision API (e.g. Claude vision, OpenAI vision)
 * for more accurate detection across different bottle shapes.
 */

export interface FillAnalysisResult {
  fillLevel: number;       // 0.0 to 1.0
  confidence: number;      // 0.0 to 1.0
  method: "threshold" | "ai";
  debugInfo?: {
    liquidPixels: number;
    totalPixels: number;
    thresholdUsed: number;
  };
}

/**
 * Analyze fill level from image using canvas pixel analysis.
 * The threshold controls how "dark" a pixel must be to count as liquid.
 * 
 * @param imageDataUrl - Base64 image data URL
 * @param threshold - 0–255: lower = only very dark pixels count as liquid
 * @param roiTop - Region of interest top % (0–100), default 5
 * @param roiBottom - Region of interest bottom % (0–100), default 95
 */
export async function analyzeFillLevel(
  imageDataUrl: string,
  threshold: number = 128,
  roiTop: number = 5,
  roiBottom: number = 95
): Promise<FillAnalysisResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }

      ctx.drawImage(img, 0, 0);

      const roiTopPx = Math.floor((roiTop / 100) * img.height);
      const roiBottomPx = Math.floor((roiBottom / 100) * img.height);
      const roiHeight = roiBottomPx - roiTopPx;

      if (roiHeight <= 0) {
        reject(new Error("Invalid ROI"));
        return;
      }

      const imageData = ctx.getImageData(0, roiTopPx, img.width, roiHeight);
      const data = imageData.data;

      // For each row (from bottom up), check if it's "liquid" (dark enough)
      const rowsPerPixel = roiHeight;
      const liquidRows: boolean[] = new Array(rowsPerPixel).fill(false);

      for (let row = 0; row < roiHeight; row++) {
        let liquidPixelCount = 0;
        let totalPixels = 0;

        for (let col = 0; col < img.width; col++) {
          const idx = (row * img.width + col) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          // Luminance
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

          if (luminance < threshold) {
            liquidPixelCount++;
          }
          totalPixels++;
        }

        // Row is "liquid" if >30% of pixels are dark
        liquidRows[row] = liquidPixelCount / totalPixels > 0.3;
      }

      // Find the topmost liquid row from the bottom
      let liquidRowCount = 0;
      let inLiquid = false;
      for (let row = roiHeight - 1; row >= 0; row--) {
        if (liquidRows[row]) {
          inLiquid = true;
          liquidRowCount++;
        } else if (inLiquid) {
          // Allow small gaps (noise)
          break;
        }
      }

      const fillLevel = Math.min(1.0, liquidRowCount / roiHeight);
      const totalLiquidPixels = liquidRows.filter(Boolean).length;

      resolve({
        fillLevel,
        confidence: 0.75, // threshold method confidence
        method: "threshold",
        debugInfo: {
          liquidPixels: totalLiquidPixels,
          totalPixels: roiHeight,
          thresholdUsed: threshold,
        },
      });
    };

    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = imageDataUrl;
  });
}

/**
 * FUTURE: AI-powered fill level analysis
 * Uncomment and configure when ready to integrate vision AI
 */
/*
export async function analyzeFillLevelWithAI(
  imageDataUrl: string
): Promise<FillAnalysisResult> {
  const response = await fetch("/api/analyze-bottle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: imageDataUrl }),
  });
  const result = await response.json();
  return {
    fillLevel: result.fillLevel,
    confidence: result.confidence,
    method: "ai",
  };
}
*/

/**
 * Convert fill level (0–1) to human-readable label
 */
export function fillLevelToLabel(fillLevel: number): string {
  if (fillLevel >= 0.9) return "Voll (90–100%)";
  if (fillLevel >= 0.75) return "Fast voll (75–90%)";
  if (fillLevel >= 0.5) return "Halb voll (50–75%)";
  if (fillLevel >= 0.25) return "Viertel voll (25–50%)";
  if (fillLevel > 0.05) return "Fast leer (5–25%)";
  return "Leer / vernachlässigbar";
}

/**
 * Convert fill level (0–1) to quantity in ml
 */
export function fillLevelToMl(fillLevel: number, bottleVolumeMl: number): number {
  return Math.round(fillLevel * bottleVolumeMl);
}
