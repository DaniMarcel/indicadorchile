"use client";

import { useState } from "react";
import {
  type CausalFiniquito,
  STATUTORY_PARAMS_2027,
  calculateFiniquito,
} from "@/lib/calculators/chile2027";
import { formatCLP, formatNumberCL } from "@/lib/data/format";
import styles from "./Calculators.module.css";

interface FiniquitoCalculatorProps {
  ufClp: number;
}

export function FiniquitoCalculator({ ufClp }: FiniquitoCalculatorProps) {
  const [causal, setCausal] = useState<CausalFiniquito>("art161_necesidades");
  const [sueldo, setSueldo] = useState<string>("1200000");
  const [fechaInicio, setFechaInicio] = useState<string>("2023-03-01");
  const [fechaTermino, setFechaTermino] = useState<string>("2026-12-30");
  const [avisoPrevio30Dias, setAvisoPrevio30Dias] = useState<boolean>(false);
  const [vacacionesTomadas, setVacacionesTomadas] = useState<string>("30");
  const [diasPendientesMes, setDiasPendientesMes] = useState<string>("15");

  const parsedSueldo = Math.max(0, Number.parseInt(sueldo.replace(/[^\d]/g, ""), 10) || 0);
  const parsedVacTomadas = Math.max(0, Number.parseFloat(vacacionesTomadas) || 0);
  const parsedDiasMes = Math.min(30, Math.max(0, Number.parseInt(diasPendientesMes, 10) || 0));

  const res = calculateFiniquito({
    causal,
    sueldoMensualCalculo: parsedSueldo,
    fechaInicio,
    fechaTermino,
    avisoPrevio30Dias,
    diasVacacionesTomadas: parsedVacTomadas,
    diasPendientesMes: parsedDiasMes,
    ufClp,
  });

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Calculadora de Finiquito Laboral Chile 2027</h2>
        <span className={styles.rateNote}>
          Tope legal 90 UF = {formatCLP(Math.round(STATUTORY_PARAMS_2027.topeFiniquitoUf * ufClp))}
        </span>
      </div>

      <div className={styles.formGrid3}>
        <div className="field-group">
          <label htmlFor="fin-causal" className="field-label">
            Causal de término (Código del Trabajo)
          </label>
          <select
            id="fin-causal"
            value={causal}
            onChange={(e) => setCausal(e.target.value as CausalFiniquito)}
            className="field-select"
          >
            <option value="art161_necesidades">
              Art. 161 — Necesidades de la empresa (con indemnización)
            </option>
            <option value="art159_renuncia">Art. 159 N°2 — Renuncia voluntaria</option>
            <option value="art159_mutuo_acuerdo">Art. 159 N°1 — Mutuo acuerdo</option>
            <option value="art159_plazo_fijo">
              Art. 159 N°4 — Vencimiento del plazo convenido
            </option>
            <option value="art160_incumplimiento">
              Art. 160 — Despido disciplinario (sin indemnización)
            </option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="fin-sueldo" className="field-label">
            Última remuneración mensual imponible (CLP)
          </label>
          <input
            id="fin-sueldo"
            type="number"
            inputMode="numeric"
            min="0"
            step="10000"
            value={sueldo}
            onChange={(e) => setSueldo(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="fin-dias-mes" className="field-label">
            Días trabajados pendientes de pago en último mes
          </label>
          <input
            id="fin-dias-mes"
            type="number"
            min="0"
            max="30"
            value={diasPendientesMes}
            onChange={(e) => setDiasPendientesMes(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="fin-inicio" className="field-label">
            Fecha de ingreso al trabajo
          </label>
          <input
            id="fin-inicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="fin-termino" className="field-label">
            Fecha de término de contrato
          </label>
          <input
            id="fin-termino"
            type="date"
            value={fechaTermino}
            onChange={(e) => setFechaTermino(e.target.value)}
            className="field-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="fin-vac" className="field-label">
            Días hábiles de vacaciones ya tomados
          </label>
          <input
            id="fin-vac"
            type="number"
            min="0"
            step="0.5"
            value={vacacionesTomadas}
            onChange={(e) => setVacacionesTomadas(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>
      </div>

      {causal === "art161_necesidades" && (
        <label className={styles.checkRow} style={{ marginBottom: "1rem" }}>
          <input
            type="checkbox"
            checked={avisoPrevio30Dias}
            onChange={(e) => setAvisoPrevio30Dias(e.target.checked)}
          />
          <span>
            El empleador entregó carta de aviso con al menos 30 días de anticipación (no paga
            mes de aviso sustitutivo)
          </span>
        </label>
      )}

      <div className={styles.resultHero}>
        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Total Finiquito Estimado</span>
          <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
            {formatCLP(res.totalFiniquito)}
          </span>
          <span className={styles.kpiSub}>
            Antigüedad: {formatNumberCL(res.mesesTrabajados, 1)} meses ({res.diasTrabajados} días)
          </span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Años de Servicio</span>
          <span className={styles.kpiValue}>{formatCLP(res.indemnizacionAnios)}</span>
          <span className={styles.kpiSub}>
            {res.aniosIndemnizables} año(s) computables (tope 11)
          </span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Vacaciones Proporcionales</span>
          <span className={`${styles.kpiValue} ${styles.kpiValueGold}`}>
            {formatCLP(res.pagoVacacionesProporcionales)}
          </span>
          <span className={styles.kpiSub}>
            {formatNumberCL(res.diasHabilesVacacionesPendientes, 2)} d. hábiles (≈{" "}
            {formatNumberCL(res.diasCorridosVacacionesEstimados, 2)} corridos)
          </span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ítem del Finiquito</th>
              <th>Criterio Legal</th>
              <th className="align-right">Monto (CLP)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Indemnización por años de servicio</td>
              <td>
                {causal === "art161_necesidades"
                  ? `${res.aniosIndemnizables} año(s) × ${formatCLP(res.sueldoTopeado90Uf)}${res.aplicoTope90Uf ? " (tope 90 UF aplicado)" : ""}`
                  : "No aplica para esta causal"}
              </td>
              <td className="align-right num">{formatCLP(res.indemnizacionAnios)}</td>
            </tr>
            <tr>
              <td>Indemnización sustitutiva de aviso previo</td>
              <td>
                {causal === "art161_necesidades"
                  ? avisoPrevio30Dias
                    ? "Aviso entregado con 30 días"
                    : "Sin aviso previo de 30 días (1 mes tope 90 UF)"
                  : "No aplica"}
              </td>
              <td className="align-right num">{formatCLP(res.indemnizacionAvisoPrevio)}</td>
            </tr>
            <tr>
              <td>Feriado legal y vacaciones proporcionales</td>
              <td>
                Acumulados: {formatNumberCL(res.diasHabilesVacacionesAcumulados, 2)} d. háb. −{" "}
                {formatNumberCL(parsedVacTomadas, 1)} tomados
              </td>
              <td className="align-right num">{formatCLP(res.pagoVacacionesProporcionales)}</td>
            </tr>
            <tr>
              <td>Remuneración días trabajados pendientes</td>
              <td>{parsedDiasMes} día(s) del mes en curso</td>
              <td className="align-right num">{formatCLP(res.pagoDiasTrabajadosMes)}</td>
            </tr>
            <tr className="row-total">
              <td>TOTAL FINIQUITO ESTIMADO</td>
              <td>Sujeto a descuento aporte empleador AFC en Art. 161 si corresponde</td>
              <td className="align-right num">{formatCLP(res.totalFiniquito)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
