"use client";

import { useState } from "react";
import Link from "next/link";
import {
  RETENCION_HONORARIOS_SCHEDULE,
  calculateBoletaFromBruto,
  calculateBoletaFromLiquido,
} from "@/lib/calculators/chile2027";
import { formatCLP, formatPercent } from "@/lib/data/format";
import styles from "./Calculators.module.css";

interface BoletaCalculatorProps {
  initialAmount?: number;
  initialYear?: number;
}

const PRESET_AMOUNTS = [100000, 300000, 500000, 1000000, 1500000, 2000000, 3000000];

export function BoletaCalculator({
  initialAmount = 1000000,
  initialYear = 2027,
}: BoletaCalculatorProps) {
  const [mode, setMode] = useState<"liquido_a_bruto" | "bruto_a_liquido">("liquido_a_bruto");
  const [amountInput, setAmountInput] = useState<string>(String(initialAmount));
  const [year, setYear] = useState<number>(initialYear);

  const amount = Math.max(0, Number.parseInt(amountInput.replace(/[^\d]/g, ""), 10) || 0);

  const current =
    mode === "liquido_a_bruto"
      ? calculateBoletaFromLiquido(amount, year)
      : calculateBoletaFromBruto(amount, year);

  const comp2026 =
    mode === "liquido_a_bruto"
      ? calculateBoletaFromLiquido(amount, 2026)
      : calculateBoletaFromBruto(amount, 2026);
  const comp2027 =
    mode === "liquido_a_bruto"
      ? calculateBoletaFromLiquido(amount, 2027)
      : calculateBoletaFromBruto(amount, 2027);

  const diffRetencion = comp2027.retencion - comp2026.retencion;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Calculadora de Boleta de Honorarios {year}</h2>
        <span className={styles.rateNote}>
          Retención Ley 21.133: {formatPercent(current.rate * 100, 2)}
        </span>
      </div>

      <div className={styles.modeTabs} role="tablist" aria-label="Tipo de cálculo">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "liquido_a_bruto"}
          className={`${styles.modeTab} ${mode === "liquido_a_bruto" ? styles.modeTabActive : ""}`}
          onClick={() => setMode("liquido_a_bruto")}
        >
          Quiero recibir líquido → Calcular bruto
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "bruto_a_liquido"}
          className={`${styles.modeTab} ${mode === "bruto_a_liquido" ? styles.modeTabActive : ""}`}
          onClick={() => setMode("bruto_a_liquido")}
        >
          Tengo monto bruto → Calcular líquido
        </button>
      </div>

      <div className={styles.formGrid}>
        <div className="field-group">
          <label htmlFor="boleta-amount" className="field-label">
            {mode === "liquido_a_bruto"
              ? "Monto líquido que deseas recibir (CLP)"
              : "Monto bruto pactado en la boleta (CLP)"}
          </label>
          <input
            id="boleta-amount"
            type="number"
            inputMode="numeric"
            min="0"
            step="1000"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="boleta-year" className="field-label">
            Año tributario (tasa de retención SII)
          </label>
          <select
            id="boleta-year"
            value={year}
            onChange={(e) => setYear(Number.parseInt(e.target.value, 10))}
            className="field-select"
          >
            {RETENCION_HONORARIOS_SCHEDULE.filter((r) => r.year >= 2024).map((row) => (
              <option key={row.year} value={row.year}>
                {row.year} — {row.label} ({row.lawNote})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.resultHero}>
        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Monto Bruto (emitir en SII)</span>
          <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
            {formatCLP(current.bruto)}
          </span>
          <span className={styles.kpiSub}>Total boleta electrónica</span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>
            Retención {year} ({formatPercent(current.rate * 100, 2)})
          </span>
          <span className={`${styles.kpiValue} ${styles.kpiValueGold}`}>
            {formatCLP(current.retencion)}
          </span>
          <span className={styles.kpiSub}>Impuesto retenido (PPM)</span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Líquido a recibir</span>
          <span className={styles.kpiValue}>{formatCLP(current.liquido)}</span>
          <span className={styles.kpiSub}>Monto transferido a tu cuenta</span>
        </div>
      </div>

      <div className={styles.compareStrip}>
        <span>
          <strong>Cambio 1 de enero 2027 (15,25% → 16,00%):</strong> Para este monto, la
          retención aumenta en <strong className="num">{formatCLP(diffRetencion)}</strong> por
          boleta (<strong className="num">{formatCLP(diffRetencion * 12)}</strong> al año si
          emites 12 boletas iguales).
        </span>
        {amount >= 50000 && (
          <Link href={`/boleta-honorarios/${amount}`} className="btn btn-secondary">
            Enlace directo a {formatCLP(amount)}
          </Link>
        )}
      </div>

      <div className={styles.quickRow}>
        <span className="small muted">Montos frecuentes:</span>
        {PRESET_AMOUNTS.map((val) => (
          <button
            key={val}
            type="button"
            className={styles.quickBtn}
            onClick={() => setAmountInput(String(val))}
          >
            {formatCLP(val)}
          </button>
        ))}
      </div>
    </div>
  );
}
