#!/usr/bin/env node
/**
 * Fetches live Chilean economic indicators & FX rates and atomically writes
 * verified JSON snapshots to src/lib/data/snapshots/.
 *
 * Run via: pnpm run snapshot:update
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_DIR = path.resolve(__dirname, "../src/lib/data/snapshots");

const TIMEOUT_MS = 10000;

async function fetchJson(url, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "IndicadorChile-SnapshotBot/1.0" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      const ct = res.headers.get("content-type") || "";
      const text = await res.text();
      if (ct.includes("text/html") || text.trim().startsWith("<")) {
        throw new Error(`Unexpected HTML response from ${url}`);
      }
      return JSON.parse(text);
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }
  throw lastError;
}

async function writeAtomicJson(filename, data) {
  await fs.mkdir(SNAPSHOT_DIR, { recursive: true });
  const target = path.join(SNAPSHOT_DIR, filename);
  const tmp = `${target}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  await fs.rename(tmp, target);
}

function parseGaelDecimal(raw) {
  if (typeof raw === "number") return raw;
  if (typeof raw !== "string") return NaN;
  const normalized = raw.trim().replace(/\./g, "").replace(",", ".");
  return Number.parseFloat(normalized);
}

async function main() {
  const startedAt = new Date().toISOString();
  const summary = { updatedAt: startedAt, sources: {} };

  // 1. mindicador.cl latest indicators
  console.log("Fetching mindicador.cl/api ...");
  const mindicador = await fetchJson("https://mindicador.cl/api");
  if (!mindicador?.uf?.valor || !mindicador?.dolar?.valor || !mindicador?.utm?.valor) {
    throw new Error("mindicador.cl/api failed schema validation");
  }
  await writeAtomicJson("mindicador-latest.json", mindicador);
  summary.sources.mindicador = {
    fecha: mindicador.fecha,
    uf: mindicador.uf.valor,
    dolar: mindicador.dolar.valor,
    utm: mindicador.utm.valor,
  };

  // 2. Boostr economy indicators (live IPC + redundant UF/USD/EUR/UTM)
  console.log("Fetching api.boostr.cl/economy/indicators.json ...");
  const boostr = await fetchJson("https://api.boostr.cl/economy/indicators.json");
  if (boostr?.status !== "success" || !boostr?.data?.uf?.value || !boostr?.data?.ipc) {
    throw new Error("boostr economy API failed schema validation");
  }
  await writeAtomicJson("boostr-indicators.json", boostr);
  summary.sources.boostr = {
    uf: boostr.data.uf,
    ipc: boostr.data.ipc,
    utm: boostr.data.utm,
  };

  // 3. Gael Monedas (FX pairs only — exclude UF and UTM which can be stale in Gael)
  console.log("Fetching api.gael.cloud/general/public/monedas ...");
  const gaelRaw = await fetchJson("https://api.gael.cloud/general/public/monedas");
  if (!Array.isArray(gaelRaw) || gaelRaw.length < 30) {
    throw new Error("gael monedas failed schema validation");
  }
  const EXCLUDED_CODES = new Set(["UF", "UTM", "IVP"]);
  const cleanedMonedas = gaelRaw
    .map((item) => ({
      codigo: String(item.Codigo || "").trim().toUpperCase(),
      nombre: String(item.Nombre || "").trim().replace(/\s+/g, " "),
      valor: parseGaelDecimal(item.Valor),
    }))
    .filter((item) => item.codigo && !EXCLUDED_CODES.has(item.codigo) && Number.isFinite(item.valor) && item.valor > 0);

  if (cleanedMonedas.length < 30) {
    throw new Error(`Expected >= 30 valid FX currencies from Gael, got ${cleanedMonedas.length}`);
  }
  await writeAtomicJson("gael-monedas.json", {
    fetchedAt: startedAt,
    count: cleanedMonedas.length,
    currencies: cleanedMonedas,
  });
  summary.sources.gael = { count: cleanedMonedas.length };

  // 4. Historical series from mindicador.cl
  const seriesTargets = [
    { slug: "uf", year: 2026 },
    { slug: "dolar", year: 2026 },
    { slug: "utm", year: 2026 },
    { slug: "euro", year: 2026 },
    { slug: "tpm", year: 2026 },
    { slug: "libra_cobre", year: 2026 },
    { slug: "imacec", year: 2026 },
    { slug: "tasa_desempleo", year: 2026 },
    { slug: "ipc", year: 2025 },
  ];

  summary.sources.series = {};
  for (const { slug, year } of seriesTargets) {
    const url = `https://mindicador.cl/api/${slug}/${year}`;
    console.log(`Fetching ${url} ...`);
    const payload = await fetchJson(url);
    if (!Array.isArray(payload?.serie) || payload.serie.length === 0) {
      throw new Error(`Empty series for ${slug}/${year}`);
    }
    await writeAtomicJson(`series-${slug}-${year}.json`, payload);
    summary.sources.series[`${slug}_${year}`] = payload.serie.length;
  }

  await writeAtomicJson("meta.json", summary);
  console.log("Snapshots updated successfully:", JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error("Snapshot update failed:", err);
  process.exit(1);
});
