/**
 * Tablas legales, tributarias y previsionales de Chile vigentes 2026–2027.
 * Fuentes: Ley 21.133 (SII), Superintendencia de Pensiones, Dirección del Trabajo,
 * Servicio de Impuestos Internos (Impuesto Único de Segunda Categoría en UTM).
 */

export interface RetencionScheduleRow {
  year: number;
  rate: number; // e.g. 0.16 = 16.0%
  label: string;
  lawNote: string;
}

export const RETENCION_HONORARIOS_SCHEDULE: RetencionScheduleRow[] = [
  { year: 2020, rate: 0.1075, label: "10,75%", lawNote: "Ley 21.133 — Año 1" },
  { year: 2021, rate: 0.115, label: "11,50%", lawNote: "Ley 21.133 — Año 2" },
  { year: 2022, rate: 0.1225, label: "12,25%", lawNote: "Ley 21.133 — Año 3" },
  { year: 2023, rate: 0.13, label: "13,00%", lawNote: "Ley 21.133 — Año 4" },
  { year: 2024, rate: 0.1375, label: "13,75%", lawNote: "Ley 21.133 — Año 5" },
  { year: 2025, rate: 0.145, label: "14,50%", lawNote: "Ley 21.133 — Año 6" },
  { year: 2026, rate: 0.1525, label: "15,25%", lawNote: "Ley 21.133 — Vigente 2026" },
  { year: 2027, rate: 0.16, label: "16,00%", lawNote: "Ley 21.133 — Vigente desde 1 ene 2027" },
  { year: 2028, rate: 0.17, label: "17,00%", lawNote: "Ley 21.133 — Tope definitivo desde 2028" },
];

export function getRetencionRate(year: number): number {
  const found = RETENCION_HONORARIOS_SCHEDULE.find((r) => r.year === year);
  return found ? found.rate : 0.16;
}

export interface BoletaResult {
  year: number;
  rate: number;
  bruto: number;
  retencion: number;
  liquido: number;
}

export function calculateBoletaFromBruto(bruto: number, year = 2027): BoletaResult {
  const safeBruto = Math.max(0, Math.round(bruto));
  const rate = getRetencionRate(year);
  const retencion = Math.round(safeBruto * rate);
  const liquido = safeBruto - retencion;
  return { year, rate, bruto: safeBruto, retencion, liquido };
}

export function calculateBoletaFromLiquido(liquido: number, year = 2027): BoletaResult {
  const safeLiquido = Math.max(0, Math.round(liquido));
  const rate = getRetencionRate(year);
  const bruto = Math.round(safeLiquido / (1 - rate));
  const retencion = bruto - safeLiquido;
  return { year, rate, bruto, retencion, liquido: safeLiquido };
}

export interface AfpOption {
  id: string;
  nombre: string;
  comisionPct: number; // e.g. 0.46 (%)
  obligatorioPct: number; // 10%
  totalPct: number; // 10 + comisionPct
}

export const AFP_CHILE_2027: AfpOption[] = [
  { id: "uno", nombre: "AFP UNO", comisionPct: 0.46, obligatorioPct: 10, totalPct: 10.46 },
  { id: "modelo", nombre: "AFP Modelo", comisionPct: 0.58, obligatorioPct: 10, totalPct: 10.58 },
  { id: "planvital", nombre: "AFP PlanVital", comisionPct: 1.16, obligatorioPct: 10, totalPct: 11.16 },
  { id: "habitat", nombre: "AFP Hábitat", comisionPct: 1.27, obligatorioPct: 10, totalPct: 11.27 },
  { id: "capital", nombre: "AFP Capital", comisionPct: 1.44, obligatorioPct: 10, totalPct: 11.44 },
  { id: "cuprum", nombre: "AFP Cuprum", comisionPct: 1.44, obligatorioPct: 10, totalPct: 11.44 },
  { id: "provida", nombre: "AFP ProVida", comisionPct: 1.45, obligatorioPct: 10, totalPct: 11.45 },
];

export const STATUTORY_PARAMS_2027 = {
  /** Tope imponible AFP y Salud referencial en UF (editable en calculadora) */
  topeImponibleAfpUf: 84.3,
  /** Tope imponible Seguro de Cesantía (AFC) referencial en UF */
  topeImponibleAfcUf: 126.6,
  /** Tope indemnización por años de servicio (Art. 172 Código del Trabajo) */
  topeFiniquitoUf: 90,
  /** Tope años indemnización (contratos posteriores al 14/08/1981) */
  topeFiniquitoAnios: 11,
  /** Ingreso Mínimo Mensual (IMM) referencial Chile 2026/2027 (editable) */
  immReferencialClp: 539000,
  /** SIS referencial cargo empleador (informativo, no descontado al trabajador) */
  sisEmpleadorPct: 1.49,
  /** Cotización legal obligatoria de salud */
  saludLegalPct: 7,
  /** Seguro de Cesantía trabajador contrato indefinido */
  afcIndefinidoPct: 0.6,
  /** Seguro de Cesantía trabajador contrato plazo fijo */
  afcPlazoFijoPct: 0,
};

export interface TaxBracketUtm {
  desdeUtm: number;
  hastaUtm: number | null; // null = infinity
  factor: number; // e.g. 0.04
  rebajaUtm: number;
  etiqueta: string;
}

/**
 * Tabla oficial Impuesto Único de Segunda Categoría (SII, expresada en UTM).
 */
export const IMPUESTO_UNICO_TRAMOS_UTM: TaxBracketUtm[] = [
  { desdeUtm: 0, hastaUtm: 13.5, factor: 0, rebajaUtm: 0, etiqueta: "Exento" },
  { desdeUtm: 13.5, hastaUtm: 30, factor: 0.04, rebajaUtm: 0.54, etiqueta: "4,0%" },
  { desdeUtm: 30, hastaUtm: 50, factor: 0.08, rebajaUtm: 1.74, etiqueta: "8,0%" },
  { desdeUtm: 50, hastaUtm: 70, factor: 0.135, rebajaUtm: 4.49, etiqueta: "13,5%" },
  { desdeUtm: 70, hastaUtm: 90, factor: 0.23, rebajaUtm: 11.14, etiqueta: "23,0%" },
  { desdeUtm: 90, hastaUtm: 120, factor: 0.304, rebajaUtm: 17.8, etiqueta: "30,4%" },
  { desdeUtm: 120, hastaUtm: 310, factor: 0.35, rebajaUtm: 23.32, etiqueta: "35,0%" },
  { desdeUtm: 310, hastaUtm: null, factor: 0.4, rebajaUtm: 38.82, etiqueta: "40,0%" },
];

export function calculateImpuestoUnico(baseTributableClp: number, utmClp: number): {
  impuesto: number;
  tramo: TaxBracketUtm;
  baseUtm: number;
} {
  const safeBase = Math.max(0, baseTributableClp);
  const safeUtm = Math.max(1, utmClp);
  const baseUtm = safeBase / safeUtm;

  const tramo =
    IMPUESTO_UNICO_TRAMOS_UTM.find(
      (b) => baseUtm >= b.desdeUtm && (b.hastaUtm === null || baseUtm <= b.hastaUtm)
    ) ?? IMPUESTO_UNICO_TRAMOS_UTM[IMPUESTO_UNICO_TRAMOS_UTM.length - 1];

  const impuesto = Math.max(0, Math.round(safeBase * tramo.factor - tramo.rebajaUtm * safeUtm));
  return { impuesto, tramo, baseUtm };
}

export interface SueldoInput {
  sueldoBase: number;
  incluirGratificacion: boolean;
  immClp?: number;
  afpId: string;
  sistemaSalud: "fonasa" | "isapre";
  planIsapreUf?: number;
  tipoContrato: "indefinido" | "plazo_fijo";
  colacion?: number;
  movilizacion?: number;
  ufClp: number;
  utmClp: number;
  topeAfpUf?: number;
  topeAfcUf?: number;
}

export interface SueldoBreakdown {
  sueldoBase: number;
  gratificacion: number;
  totalImponible: number;
  colacion: number;
  movilizacion: number;
  totalHaberesNoImponibles: number;
  totalHaberes: number;
  baseImponibleAfpSalud: number;
  baseImponibleAfc: number;
  afp: AfpOption;
  descuentoAfp: number;
  descuentoSaludLegal: number;
  descuentoSaludAdicional: number;
  descuentoSaludTotal: number;
  descuentoAfc: number;
  baseTributable: number;
  impuestoUnico: number;
  tramoImpuesto: TaxBracketUtm;
  totalDescuentosLegales: number;
  sueldoLiquido: number;
  tasaDescuentoEfectivaPct: number;
  sisEmpleadorReferencial: number;
}

export function calculateSueldoLiquido(input: SueldoInput): SueldoBreakdown {
  const sueldoBase = Math.max(0, Math.round(input.sueldoBase));
  const imm = input.immClp ?? STATUTORY_PARAMS_2027.immReferencialClp;
  const topeGratificacion = Math.round((4.75 * imm) / 12);
  const gratificacion = input.incluirGratificacion
    ? Math.min(Math.round(sueldoBase * 0.25), topeGratificacion)
    : 0;

  const totalImponible = sueldoBase + gratificacion;
  const colacion = Math.max(0, Math.round(input.colacion ?? 0));
  const movilizacion = Math.max(0, Math.round(input.movilizacion ?? 0));
  const totalHaberesNoImponibles = colacion + movilizacion;
  const totalHaberes = totalImponible + totalHaberesNoImponibles;

  const topeAfpClp = Math.round(
    (input.topeAfpUf ?? STATUTORY_PARAMS_2027.topeImponibleAfpUf) * input.ufClp
  );
  const topeAfcClp = Math.round(
    (input.topeAfcUf ?? STATUTORY_PARAMS_2027.topeImponibleAfcUf) * input.ufClp
  );

  const baseImponibleAfpSalud = Math.min(totalImponible, topeAfpClp);
  const baseImponibleAfc = Math.min(totalImponible, topeAfcClp);

  const afp =
    AFP_CHILE_2027.find((item) => item.id === input.afpId) ?? AFP_CHILE_2027[0];
  const descuentoAfp = Math.round(baseImponibleAfpSalud * (afp.totalPct / 100));

  const descuentoSaludLegal = Math.round(baseImponibleAfpSalud * 0.07);
  let descuentoSaludTotal = descuentoSaludLegal;
  let descuentoSaludAdicional = 0;

  if (input.sistemaSalud === "isapre") {
    const planClp = Math.round(Math.max(0, input.planIsapreUf ?? 0) * input.ufClp);
    descuentoSaludTotal = Math.max(descuentoSaludLegal, planClp);
    descuentoSaludAdicional = Math.max(0, descuentoSaludTotal - descuentoSaludLegal);
  }

  const afcRate =
    input.tipoContrato === "indefinido"
      ? STATUTORY_PARAMS_2027.afcIndefinidoPct / 100
      : STATUTORY_PARAMS_2027.afcPlazoFijoPct / 100;
  const descuentoAfc = Math.round(baseImponibleAfc * afcRate);

  // Para impuesto único solo rebaja hasta el 7% legal con tope imponible salud
  const rebajaPrevisional = descuentoAfp + descuentoSaludLegal + descuentoAfc;
  const baseTributable = Math.max(0, totalImponible - rebajaPrevisional);
  const { impuesto: impuestoUnico, tramo: tramoImpuesto } = calculateImpuestoUnico(
    baseTributable,
    input.utmClp
  );

  const totalDescuentosLegales =
    descuentoAfp + descuentoSaludTotal + descuentoAfc + impuestoUnico;
  const sueldoLiquido = Math.max(0, totalHaberes - totalDescuentosLegales);
  const tasaDescuentoEfectivaPct =
    totalHaberes > 0 ? (totalDescuentosLegales / totalHaberes) * 100 : 0;

  const sisEmpleadorReferencial = Math.round(
    baseImponibleAfpSalud * (STATUTORY_PARAMS_2027.sisEmpleadorPct / 100)
  );

  return {
    sueldoBase,
    gratificacion,
    totalImponible,
    colacion,
    movilizacion,
    totalHaberesNoImponibles,
    totalHaberes,
    baseImponibleAfpSalud,
    baseImponibleAfc,
    afp,
    descuentoAfp,
    descuentoSaludLegal,
    descuentoSaludAdicional,
    descuentoSaludTotal,
    descuentoAfc,
    baseTributable,
    impuestoUnico,
    tramoImpuesto,
    totalDescuentosLegales,
    sueldoLiquido,
    tasaDescuentoEfectivaPct,
    sisEmpleadorReferencial,
  };
}

export type CausalFiniquito =
  | "art161_necesidades"
  | "art159_renuncia"
  | "art159_mutuo_acuerdo"
  | "art159_plazo_fijo"
  | "art160_incumplimiento";

export interface FiniquitoInput {
  causal: CausalFiniquito;
  sueldoMensualCalculo: number;
  fechaInicio: string; // YYYY-MM-DD
  fechaTermino: string; // YYYY-MM-DD
  avisoPrevio30Dias: boolean;
  diasVacacionesTomadas: number;
  diasPendientesMes: number;
  ufClp: number;
}

export interface FiniquitoBreakdown {
  diasTrabajados: number;
  mesesTrabajados: number;
  aniosIndemnizables: number;
  sueldoTopeado90Uf: number;
  aplicoTope90Uf: boolean;
  indemnizacionAnios: number;
  indemnizacionAvisoPrevio: number;
  diasHabilesVacacionesAcumulados: number;
  diasHabilesVacacionesPendientes: number;
  diasCorridosVacacionesEstimados: number;
  pagoVacacionesProporcionales: number;
  pagoDiasTrabajadosMes: number;
  totalFiniquito: number;
}

export function calculateFiniquito(input: FiniquitoInput): FiniquitoBreakdown {
  const start = new Date(`${input.fechaInicio}T12:00:00Z`);
  const end = new Date(`${input.fechaTermino}T12:00:00Z`);
  const ms = Math.max(0, end.getTime() - start.getTime());
  const diasTrabajados = Math.max(1, Math.floor(ms / (1000 * 60 * 60 * 24)) + 1);
  const mesesTrabajados = diasTrabajados / 30.4375;

  const tope90UfClp = Math.round(STATUTORY_PARAMS_2027.topeFiniquitoUf * input.ufClp);
  const sueldoMensual = Math.max(0, Math.round(input.sueldoMensualCalculo));
  const aplicoTope90Uf = sueldoMensual > tope90UfClp;
  const sueldoTopeado90Uf = Math.min(sueldoMensual, tope90UfClp);

  const daDerechoIndemnizacion = input.causal === "art161_necesidades";
  let aniosIndemnizables = 0;
  if (daDerechoIndemnizacion && mesesTrabajados >= 12) {
    const aniosCompletos = Math.floor(mesesTrabajados / 12);
    const mesesRestantes = mesesTrabajados - aniosCompletos * 12;
    const rawAnios = mesesRestantes > 6 ? aniosCompletos + 1 : aniosCompletos;
    aniosIndemnizables = Math.min(STATUTORY_PARAMS_2027.topeFiniquitoAnios, rawAnios);
  }

  const indemnizacionAnios = daDerechoIndemnizacion
    ? aniosIndemnizables * sueldoTopeado90Uf
    : 0;
  const indemnizacionAvisoPrevio =
    daDerechoIndemnizacion && !input.avisoPrevio30Dias ? sueldoTopeado90Uf : 0;

  // 15 días hábiles por año = 1.25 días hábiles por mes trabajado
  const diasHabilesVacacionesAcumulados = Number((mesesTrabajados * 1.25).toFixed(2));
  const diasHabilesVacacionesPendientes = Math.max(
    0,
    Number((diasHabilesVacacionesAcumulados - Math.max(0, input.diasVacacionesTomadas)).toFixed(2))
  );
  // Estimación estándar DT: cada 5 días hábiles corresponden 2 días de fin de semana
  const finesDeSemana = Math.floor(diasHabilesVacacionesPendientes / 5) * 2;
  const diasCorridosVacacionesEstimados = Number(
    (diasHabilesVacacionesPendientes + finesDeSemana).toFixed(2)
  );
  const valorDia = sueldoMensual / 30;
  const pagoVacacionesProporcionales = Math.round(diasCorridosVacacionesEstimados * valorDia);

  const diasPendientesMes = Math.min(30, Math.max(0, input.diasPendientesMes));
  const pagoDiasTrabajadosMes = Math.round(diasPendientesMes * valorDia);

  const totalFiniquito =
    indemnizacionAnios +
    indemnizacionAvisoPrevio +
    pagoVacacionesProporcionales +
    pagoDiasTrabajadosMes;

  return {
    diasTrabajados,
    mesesTrabajados: Number(mesesTrabajados.toFixed(1)),
    aniosIndemnizables,
    sueldoTopeado90Uf,
    aplicoTope90Uf,
    indemnizacionAnios,
    indemnizacionAvisoPrevio,
    diasHabilesVacacionesAcumulados,
    diasHabilesVacacionesPendientes,
    diasCorridosVacacionesEstimados,
    pagoVacacionesProporcionales,
    pagoDiasTrabajadosMes,
    totalFiniquito,
  };
}
