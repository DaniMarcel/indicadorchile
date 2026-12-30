"use client";

import { useState } from "react";
import { formatCLP, formatNumberCL } from "@/lib/data/format";
import type { CurrencyRate } from "@/lib/data/types";
import styles from "./Calculators.module.css";

interface CurrencyConverterProps {
  currencies: CurrencyRate[];
  initialCode?: string;
}

export function CurrencyConverter({
  currencies,
  initialCode = "USD",
}: CurrencyConverterProps) {
  const defaultCode = currencies.some((c) => c.codigo === initialCode)
    ? initialCode
    : currencies[0]?.codigo ?? "USD";

  const [code, setCode] = useState<string>(defaultCode);
  const [foreignAmount, setForeignAmount] = useState<string>("100");
  const [direction, setDirection] = useState<"to_clp" | "from_clp">("to_clp");

  const selected = currencies.find((c) => c.codigo === code) ?? currencies[0];
  const numericAmount = Math.max(0, Number.parseFloat(foreignAmount.replace(",", ".")) || 0);

  const clpResult = selected ? numericAmount * selected.valor : 0;
  const foreignResult = selected && selected.valor > 0 ? numericAmount / selected.valor : 0;

  if (!selected) return null;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>
          Conversor {selected.codigo} ↔ Peso Chileno (CLP)
        </h2>
        <span className={styles.rateNote}>
          1 {selected.codigo} = {formatCLP(selected.valor, 2)}
        </span>
      </div>

      <div className={styles.modeTabs} role="tablist" aria-label="Sentido de conversión">
        <button
          type="button"
          role="tab"
          aria-selected={direction === "to_clp"}
          className={`${styles.modeTab} ${direction === "to_clp" ? styles.modeTabActive : ""}`}
          onClick={() => setDirection("to_clp")}
        >
          {selected.codigo} → Pesos Chilenos (CLP)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={direction === "from_clp"}
          className={`${styles.modeTab} ${direction === "from_clp" ? styles.modeTabActive : ""}`}
          onClick={() => setDirection("from_clp")}
        >
          Pesos Chilenos (CLP) → {selected.codigo}
        </button>
      </div>

      <div className={styles.formGrid}>
        <div className="field-group">
          <label htmlFor="fx-select" className="field-label">
            Divisa internacional ({currencies.length} monedas disponibles)
          </label>
          <select
            id="fx-select"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="field-select"
          >
            {currencies.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.codigo} — {c.nombre} ({formatCLP(c.valor, 2)})
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="fx-amount" className="field-label">
            {direction === "to_clp"
              ? `Monto en ${selected.codigo}`
              : "Monto en Pesos Chilenos (CLP)"}
          </label>
          <input
            id="fx-amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={foreignAmount}
            onChange={(e) => setForeignAmount(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>
      </div>

      <div className={styles.resultHero2}>
        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Resultado referencial</span>
          <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
            {direction === "to_clp"
              ? formatCLP(clpResult, 0)
              : `${formatNumberCL(foreignResult, 2)} ${selected.codigo}`}
          </span>
          <span className={styles.kpiSub}>
            {direction === "to_clp"
              ? `${formatNumberCL(numericAmount, 2)} ${selected.codigo} (${selected.nombre})`
              : `${formatCLP(numericAmount, 0)} CLP`}
          </span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Tipo de cambio paridad</span>
          <span className={styles.kpiValue}>{formatCLP(selected.valor, 2)}</span>
          <span className={styles.kpiSub}>
            $1.000 CLP = {formatNumberCL(1000 / selected.valor, 4)} {selected.codigo}
          </span>
        </div>
      </div>
    </div>
  );
}
