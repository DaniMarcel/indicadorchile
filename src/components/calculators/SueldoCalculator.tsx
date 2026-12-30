"use client";

import { useState } from "react";
import {
  AFP_CHILE_2027,
  STATUTORY_PARAMS_2027,
  calculateSueldoLiquido,
} from "@/lib/calculators/chile2027";
import { formatCLP, formatNumberCL, formatPercent } from "@/lib/data/format";
import styles from "./Calculators.module.css";

interface SueldoCalculatorProps {
  ufClp: number;
  utmClp: number;
  initialSueldoBase?: number;
}

const PRESET_SALARIES = [600000, 800000, 1000000, 1500000, 2000000, 3000000, 4000000];

export function SueldoCalculator({
  ufClp,
  utmClp,
  initialSueldoBase = 1200000,
}: SueldoCalculatorProps) {
  const [sueldoBase, setSueldoBase] = useState<string>(String(initialSueldoBase));
  const [afpId, setAfpId] = useState<string>("uno");
  const [sistemaSalud, setSistemaSalud] = useState<"fonasa" | "isapre">("fonasa");
  const [planIsapreUf, setPlanIsapreUf] = useState<string>("3.5");
  const [tipoContrato, setTipoContrato] = useState<"indefinido" | "plazo_fijo">("indefinido");
  const [incluirGratificacion, setIncluirGratificacion] = useState<boolean>(true);
  const [colacion, setColacion] = useState<string>("0");
  const [movilizacion, setMovilizacion] = useState<string>("0");
  const [topeAfpUf, setTopeAfpUf] = useState<string>(
    String(STATUTORY_PARAMS_2027.topeImponibleAfpUf)
  );
  const [immClp, setImmClp] = useState<string>(String(STATUTORY_PARAMS_2027.immReferencialClp));

  const parsedBase = Math.max(0, Number.parseInt(sueldoBase.replace(/[^\d]/g, ""), 10) || 0);
  const parsedColacion = Math.max(0, Number.parseInt(colacion.replace(/[^\d]/g, ""), 10) || 0);
  const parsedMovilizacion = Math.max(
    0,
    Number.parseInt(movilizacion.replace(/[^\d]/g, ""), 10) || 0
  );
  const parsedPlanUf = Math.max(0, Number.parseFloat(planIsapreUf.replace(",", ".")) || 0);
  const parsedTopeAfp = Math.max(
    10,
    Number.parseFloat(topeAfpUf.replace(",", ".")) || STATUTORY_PARAMS_2027.topeImponibleAfpUf
  );
  const parsedImm = Math.max(
    100000,
    Number.parseInt(immClp.replace(/[^\d]/g, ""), 10) || STATUTORY_PARAMS_2027.immReferencialClp
  );

  const res = calculateSueldoLiquido({
    sueldoBase: parsedBase,
    incluirGratificacion,
    immClp: parsedImm,
    afpId,
    sistemaSalud,
    planIsapreUf: parsedPlanUf,
    tipoContrato,
    colacion: parsedColacion,
    movilizacion: parsedMovilizacion,
    ufClp,
    utmClp,
    topeAfpUf: parsedTopeAfp,
  });

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Calculadora Sueldo Bruto a Líquido Chile 2027</h2>
        <span className={styles.rateNote}>
          UF: {formatCLP(ufClp, 2)} · UTM: {formatCLP(utmClp, 0)}
        </span>
      </div>

      <div className={styles.formGrid3}>
        <div className="field-group">
          <label htmlFor="sueldo-base" className="field-label">
            Sueldo base bruto mensual (CLP)
          </label>
          <input
            id="sueldo-base"
            type="number"
            inputMode="numeric"
            min="0"
            step="10000"
            value={sueldoBase}
            onChange={(e) => setSueldoBase(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="sueldo-afp" className="field-label">
            AFP (10% + comisión vigente)
          </label>
          <select
            id="sueldo-afp"
            value={afpId}
            onChange={(e) => setAfpId(e.target.value)}
            className="field-select"
          >
            {AFP_CHILE_2027.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nombre} ({formatPercent(item.totalPct, 2)} — com.{" "}
                {formatPercent(item.comisionPct, 2)})
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="sueldo-contrato" className="field-label">
            Tipo de contrato (AFC)
          </label>
          <select
            id="sueldo-contrato"
            value={tipoContrato}
            onChange={(e) =>
              setTipoContrato(e.target.value as "indefinido" | "plazo_fijo")
            }
            className="field-select"
          >
            <option value="indefinido">Indefinido (0,6% Seguro Cesantía)</option>
            <option value="plazo_fijo">Plazo fijo (0,0% trabajador)</option>
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="sueldo-salud" className="field-label">
            Sistema de salud
          </label>
          <select
            id="sueldo-salud"
            value={sistemaSalud}
            onChange={(e) => setSistemaSalud(e.target.value as "fonasa" | "isapre")}
            className="field-select"
          >
            <option value="fonasa">Fonasa (7,0% legal)</option>
            <option value="isapre">Isapre (plan en UF, mín. 7%)</option>
          </select>
        </div>

        {sistemaSalud === "isapre" ? (
          <div className="field-group">
            <label htmlFor="sueldo-isapre-uf" className="field-label">
              Plan Isapre (en UF)
            </label>
            <input
              id="sueldo-isapre-uf"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.1"
              value={planIsapreUf}
              onChange={(e) => setPlanIsapreUf(e.target.value)}
              className="field-input field-input-mono"
            />
          </div>
        ) : (
          <div className="field-group">
            <label htmlFor="sueldo-colacion" className="field-label">
              Bono colación (no imponible, CLP)
            </label>
            <input
              id="sueldo-colacion"
              type="number"
              inputMode="numeric"
              min="0"
              step="5000"
              value={colacion}
              onChange={(e) => setColacion(e.target.value)}
              className="field-input field-input-mono"
            />
          </div>
        )}

        <div className="field-group">
          <label htmlFor="sueldo-movilizacion" className="field-label">
            Bono movilización (no imponible, CLP)
          </label>
          <input
            id="sueldo-movilizacion"
            type="number"
            inputMode="numeric"
            min="0"
            step="5000"
            value={movilizacion}
            onChange={(e) => setMovilizacion(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>
      </div>

      <div className={styles.formGrid3}>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={incluirGratificacion}
            onChange={(e) => setIncluirGratificacion(e.target.checked)}
          />
          <span>Gratificación legal Art. 50 (25% tope 4,75 IMM)</span>
        </label>

        <div className="field-group">
          <label htmlFor="sueldo-tope-uf" className="field-label">
            Tope imponible AFP/Salud (UF, editable)
          </label>
          <input
            id="sueldo-tope-uf"
            type="number"
            step="0.1"
            value={topeAfpUf}
            onChange={(e) => setTopeAfpUf(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>

        <div className="field-group">
          <label htmlFor="sueldo-imm" className="field-label">
            Ingreso Mínimo Mensual IMM (CLP, editable)
          </label>
          <input
            id="sueldo-imm"
            type="number"
            step="1000"
            value={immClp}
            onChange={(e) => setImmClp(e.target.value)}
            className="field-input field-input-mono"
          />
        </div>
      </div>

      <div className={styles.resultHero}>
        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Sueldo Líquido Estimado</span>
          <span className={`${styles.kpiValue} ${styles.kpiValuePrimary}`}>
            {formatCLP(res.sueldoLiquido)}
          </span>
          <span className={styles.kpiSub}>A pago mensual en cuenta</span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Total Haberes (Bruto)</span>
          <span className={styles.kpiValue}>{formatCLP(res.totalHaberes)}</span>
          <span className={styles.kpiSub}>Imponible: {formatCLP(res.totalImponible)}</span>
        </div>

        <div className={styles.kpiBox}>
          <span className={styles.kpiLabel}>Descuentos Legales</span>
          <span className={`${styles.kpiValue} ${styles.kpiValueGold}`}>
            -{formatCLP(res.totalDescuentosLegales)}
          </span>
          <span className={styles.kpiSub}>
            {formatPercent(res.tasaDescuentoEfectivaPct, 1)} del total haberes
          </span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Concepto de Liquidación</th>
              <th>Detalle / Tasa</th>
              <th className="align-right">Monto (CLP)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Sueldo Base</td>
              <td>Remuneración pactada</td>
              <td className="align-right num">{formatCLP(res.sueldoBase)}</td>
            </tr>
            <tr>
              <td>Gratificación Legal (Art. 50)</td>
              <td>
                {incluirGratificacion ? "25% con tope 4,75 IMM/12" : "No incluida"}
              </td>
              <td className="align-right num">{formatCLP(res.gratificacion)}</td>
            </tr>
            <tr className="row-highlight">
              <td>Total Imponible</td>
              <td>Base previsional (tope {formatNumberCL(parsedTopeAfp, 1)} UF)</td>
              <td className="align-right num">{formatCLP(res.totalImponible)}</td>
            </tr>
            {(res.colacion > 0 || res.movilizacion > 0) && (
              <tr>
                <td>Haberes no imponibles (Colación + Movilización)</td>
                <td>Exentos de cotizaciones e impuesto</td>
                <td className="align-right num">{formatCLP(res.totalHaberesNoImponibles)}</td>
              </tr>
            )}
            <tr>
              <td>Cotización {res.afp.nombre}</td>
              <td>
                {formatPercent(res.afp.totalPct, 2)} (10% + {formatPercent(res.afp.comisionPct, 2)})
              </td>
              <td className="align-right num delta-down">-{formatCLP(res.descuentoAfp)}</td>
            </tr>
            <tr>
              <td>Salud ({sistemaSalud === "fonasa" ? "Fonasa 7%" : "Isapre"})</td>
              <td>
                {sistemaSalud === "fonasa"
                  ? "7,0% legal obligatorio"
                  : `7% legal (${formatCLP(res.descuentoSaludLegal)}) + adicional (${formatCLP(res.descuentoSaludAdicional)})`}
              </td>
              <td className="align-right num delta-down">
                -{formatCLP(res.descuentoSaludTotal)}
              </td>
            </tr>
            <tr>
              <td>Seguro de Cesantía (AFC)</td>
              <td>
                {tipoContrato === "indefinido"
                  ? "0,6% trabajador (tope 126,6 UF)"
                  : "0,0% plazo fijo (cargo empleador)"}
              </td>
              <td className="align-right num delta-down">-{formatCLP(res.descuentoAfc)}</td>
            </tr>
            <tr>
              <td>Impuesto Único de Segunda Categoría (SII)</td>
              <td>
                Tramo {res.tramoImpuesto.etiqueta} (Base trib. {formatCLP(res.baseTributable)})
              </td>
              <td className="align-right num delta-down">-{formatCLP(res.impuestoUnico)}</td>
            </tr>
            <tr className="row-total">
              <td>SUELDO LÍQUIDO A PAGAR</td>
              <td>Total haberes menos descuentos legales</td>
              <td className="align-right num">{formatCLP(res.sueldoLiquido)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="small muted" style={{ marginTop: "0.75rem", marginBottom: "0.5rem" }}>
        Nota patronal: El Seguro de Invalidez y Sobrevivencia (SIS, aprox.{" "}
        {formatPercent(STATUTORY_PARAMS_2027.sisEmpleadorPct, 2)} ={" "}
        {formatCLP(res.sisEmpleadorReferencial)}) es de cargo exclusivo del empleador y no se
        descuenta del sueldo del trabajador dependiente.
      </p>

      <div className={styles.quickRow}>
        <span className="small muted">Sueldos frecuentes:</span>
        {PRESET_SALARIES.map((val) => (
          <button
            key={val}
            type="button"
            className={styles.quickBtn}
            onClick={() => setSueldoBase(String(val))}
          >
            {formatCLP(val)}
          </button>
        ))}
      </div>
    </div>
  );
}
