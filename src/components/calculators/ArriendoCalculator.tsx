"use client";

import { useState } from "react";
import { formatCLP, formatNumberCL, formatPercent } from "@/lib/data/format";
import styles from "./Calculators.module.css";

interface ArriendoCalculatorProps {
  ufActual: number;
  ufHace30Dias: number;
  ipcUltimoMensual: number;
}

export function ArriendoCalculator({
  ufActual,
  ufHace30Dias,
  ipcUltimoMensual,
}: ArriendoCalculatorProps) {
  const [mode, setMode] = useState<"ipc" | "uf">("ipc");
  const [arriendoActual, setArriendoActual] = useState<string>("550000");
  const [ipcAcumulado, setIpcAcumulado] = useState<string>("4.5");
  const [ufInicio, setUfInicio] = useState<string>(String(Number((ufActual * 0.955).toFixed(2))));
  const [arriendoUf, setArriendoUf] = useState<string>("15");

  const canonClp = Math.max(0, Number.parseInt(arriendoActual.replace(/[^\d]/g, ""), 10) || 0);
  const ipcPct = Number.parseFloat(ipcAcumulado.replace(",", ".")) || 0;
  const ufBase = Math.max(1, Number.parseFloat(ufInicio.replace(",", ".")) || ufHace30Dias);
  const montoUf = Math.max(0, Number.parseFloat(arriendoUf.replace(",", ".")) || 0);

  const nuevoArriendoIpc = Math.round(canonClp * (1 + ipcPct / 100));
  const alzaIpc = nuevoArriendoIpc - canonClp;

  const canonInicialUfClp = Math.round(montoUf * ufBase);
  const canonActualUfClp = Math.round(montoUf * ufActual);
  const alzaUf = canonActualUfClp - canonInicialUfClp;
  const varUfPct = ufBase > 0 ? ((ufActual - ufBase) / ufBase) * 100 : 0;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Calculadora de Reajuste de Arriendo Chile</h2>
        <span className={styles.rateNote}>
          UF actual: {formatCLP(ufActual, 2)} · Último IPC mensual:{" "}
          {formatPercent(ipcUltimoMensual, 2)}
        </span>
      </div>

      <div className={styles.modeTabs} role="tablist" aria-label="Método de reajuste">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "ipc"}
          className={`${styles.modeTab} ${mode === "ipc" ? styles.modeTabActive : ""}`}
          onClick={() => setMode("ipc")}
        >
          Reajuste por IPC acumulado (%)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "uf"}
          className={`${styles.modeTab} ${mode === "uf" ? styles.modeTabActive : ""}`}
          onClick={() => setMode("uf")}
        >
          Arriendo pactado en UF
        </button>
      </div>

      {mode === "ipc" ? (
        <>
          <div className={styles.formGrid}>
            <div className="field-group">
              <label htmlFor="arr-clp" className="field-label">
                Valor actual del arriendo (CLP)
              </label>
              <input
                id="arr-clp"
                type="number"
                inputMode="numeric"
                min="0"
                step="10000"
                value={arriendoActual}
                onChange={(e) => setArriendoActual(e.target.value)}
                className="field-input field-input-mono"
              />
            </div>

            <div className="field-group">
              <label htmlFor="arr-ipc" className="field-label">
                Variación IPC acumulado del período (%)
              </label>
              <input
                id="arr-ipc"
                type="number"
                inputMode="decimal"
                step="0.1"
                value={ipcAcumulado}
                onChange={(e) => setIpcAcumulado(e.target.value)}
                className="field-input field-input-mono"
              />
            </div>
          </div>

          <div className={styles.resultHero}>
            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Nuevo Arriendo Reajustado</span>
              <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
                {formatCLP(nuevoArriendoIpc)}
              </span>
              <span className={styles.kpiSub}>Equivale a {formatNumberCL(nuevoArriendoIpc / ufActual, 2)} UF</span>
            </div>

            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Diferencia Mensual</span>
              <span className={`${styles.kpiValue} ${styles.kpiValueGold}`}>
                {alzaIpc >= 0 ? "+" : ""}
                {formatCLP(alzaIpc)}
              </span>
              <span className={styles.kpiSub}>Reajuste aplicado: {formatPercent(ipcPct, 2)}</span>
            </div>

            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Impacto Anual (12 meses)</span>
              <span className={styles.kpiValue}>
                {alzaIpc >= 0 ? "+" : ""}
                {formatCLP(alzaIpc * 12)}
              </span>
              <span className={styles.kpiSub}>Total anual: {formatCLP(nuevoArriendoIpc * 12)}</span>
            </div>
          </div>

          <div className={styles.quickRow}>
            <span className="small muted">IPC acumulado referencial:</span>
            {[1.5, 2.5, 3.5, 4.5, 5.0, 6.0].map((v) => (
              <button
                key={v}
                type="button"
                className={styles.quickBtn}
                onClick={() => setIpcAcumulado(String(v))}
              >
                {formatPercent(v, 1)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className={styles.formGrid}>
            <div className="field-group">
              <label htmlFor="arr-uf-monto" className="field-label">
                Canon de arriendo pactado (UF)
              </label>
              <input
                id="arr-uf-monto"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={arriendoUf}
                onChange={(e) => setArriendoUf(e.target.value)}
                className="field-input field-input-mono"
              />
            </div>

            <div className="field-group">
              <label htmlFor="arr-uf-inicio" className="field-label">
                Valor de la UF al inicio del contrato (CLP)
              </label>
              <input
                id="arr-uf-inicio"
                type="number"
                inputMode="decimal"
                min="1"
                step="10"
                value={ufInicio}
                onChange={(e) => setUfInicio(e.target.value)}
                className="field-input field-input-mono"
              />
            </div>
          </div>

          <div className={styles.resultHero}>
            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Arriendo Hoy en Pesos</span>
              <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
                {formatCLP(canonActualUfClp)}
              </span>
              <span className={styles.kpiSub}>
                {formatNumberCL(montoUf, 2)} UF × {formatCLP(ufActual, 2)}
              </span>
            </div>

            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Arriendo al Inicio</span>
              <span className={styles.kpiValue}>{formatCLP(canonInicialUfClp)}</span>
              <span className={styles.kpiSub}>Con UF base de {formatCLP(ufBase, 2)}</span>
            </div>

            <div className={styles.kpiBox}>
              <span className={styles.kpiLabel}>Variación por UF</span>
              <span className={`${styles.kpiValue} ${styles.kpiValueGold}`}>
                {alzaUf >= 0 ? "+" : ""}
                {formatCLP(alzaUf)}
              </span>
              <span className={styles.kpiSub}>{formatPercent(varUfPct, 2, true)} en el período</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
