"use client";

import { useState } from "react";
import Link from "next/link";
import { formatCLP, formatDateShortCL, formatNumberCL } from "@/lib/data/format";
import styles from "./Calculators.module.css";

interface QuickUfConverterProps {
  ufValor: number;
  ufFecha: string;
  initialUf?: number;
  compact?: boolean;
}

const QUICK_UF = [1, 5, 10, 25, 50, 100, 500, 1000, 2500, 5000];

export function QuickUfConverter({
  ufValor,
  ufFecha,
  initialUf = 10,
  compact = false,
}: QuickUfConverterProps) {
  const [ufInput, setUfInput] = useState<string>(String(initialUf));
  const [clpInput, setClpInput] = useState<string>(
    String(Math.round(initialUf * ufValor))
  );

  const ufNum = Number.parseFloat(ufInput.replace(",", ".")) || 0;
  const clpNum = Number.parseFloat(clpInput.replace(",", ".")) || 0;

  const handleUfChange = (raw: string) => {
    setUfInput(raw);
    const parsed = Number.parseFloat(raw.replace(",", "."));
    if (Number.isFinite(parsed) && parsed >= 0) {
      setClpInput(String(Math.round(parsed * ufValor)));
    } else {
      setClpInput("0");
    }
  };

  const handleClpChange = (raw: string) => {
    setClpInput(raw);
    const parsed = Number.parseFloat(raw.replace(",", "."));
    if (Number.isFinite(parsed) && parsed >= 0 && ufValor > 0) {
      setUfInput((parsed / ufValor).toFixed(4).replace(/\.?0+$/, ""));
    } else {
      setUfInput("0");
    }
  };

  const applyPreset = (val: number) => {
    setUfInput(String(val));
    setClpInput(String(Math.round(val * ufValor)));
  };

  const slugAmount =
    ufNum > 0 && ufNum <= 10_000_000
      ? Number.isInteger(ufNum)
        ? String(ufNum)
        : ufNum.toFixed(2).replace(/\.?0+$/, "")
      : "100";

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Conversor UF ↔ Pesos Chilenos</h2>
        <span className={styles.rateNote}>
          1 UF = {formatCLP(ufValor, 2)} ({formatDateShortCL(ufFecha)})
        </span>
      </div>

      <div className={styles.formGrid}>
        <div className="field-group">
          <label htmlFor="uf-converter-uf" className="field-label">
            Monto en UF
          </label>
          <input
            id="uf-converter-uf"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={ufInput}
            onChange={(e) => handleUfChange(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="uf-converter-clp" className="field-label">
            Equivalente en Pesos (CLP)
          </label>
          <input
            id="uf-converter-clp"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={clpInput}
            onChange={(e) => handleClpChange(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>
      </div>

      <div className={styles.resultHero2}>
        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Equivalencia exacta</span>
          <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
            {formatCLP(ufNum * ufValor, 0)}
          </span>
          <span className={styles.kpiSub}>
            {formatNumberCL(ufNum, Number.isInteger(ufNum) ? 0 : 2)} UF ×{" "}
            {formatCLP(ufValor, 2)}
          </span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Exacto con centavos</span>
          <span className={styles.kpiValue}>{formatCLP(ufNum * ufValor, 2)}</span>
          <span className={styles.kpiSub}>
            {formatCLP(clpNum, 0)} = {formatNumberCL(clpNum / ufValor, 4)} UF
          </span>
        </div>
      </div>

      <div className={styles.quickRow} aria-label="Montos frecuentes en UF">
        <span className="small muted">Montos rápidos:</span>
        {QUICK_UF.slice(0, compact ? 7 : 10).map((val) => (
          <button
            key={val}
            type="button"
            className={styles.quickBtn}
            onClick={() => applyPreset(val)}
          >
            {formatNumberCL(val, 0)} UF
          </button>
        ))}
      </div>

      <div className={styles.actionRow}>
        <Link href={`/uf/${slugAmount}`} className="btn btn-primary">
          Ver ficha completa de {formatNumberCL(Number.parseFloat(slugAmount), 0)} UF
        </Link>
        <Link href="/indicador/uf" className="btn btn-secondary">
          Historial UF 2026
        </Link>
      </div>
    </div>
  );
}
