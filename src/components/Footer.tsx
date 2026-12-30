import Link from "next/link";
import { HUB_URL, SITE_NAME } from "@/lib/config/site";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <p className={styles.brand}>{SITE_NAME}</p>
            <p className={styles.desc}>
              Boletín independiente de datos económicos abiertos de Chile y calculadoras
              laborales y tributarias actualizadas a la normativa 2027.
            </p>
            <p className={styles.hubLink}>
              Parte de la red de datos abiertos{" "}
              <a href={HUB_URL} target="_blank" rel="noopener noreferrer">
                OpenDataChile
              </a>
              .
            </p>
          </div>

          <div>
            <h3 className={styles.heading}>Indicadores</h3>
            <ul className={styles.list}>
              <li><Link href="/indicador/uf">Valor UF Hoy</Link></li>
              <li><Link href="/indicador/utm">Valor UTM Hoy</Link></li>
              <li><Link href="/indicador/dolar">Dólar Observado</Link></li>
              <li><Link href="/indicador/euro">Euro en Chile</Link></li>
              <li><Link href="/indicador/ipc">IPC Chile</Link></li>
              <li><Link href="/indicador/tpm">Tasa Política Monetaria</Link></li>
              <li><Link href="/indicador/libra_cobre">Libra de Cobre</Link></li>
              <li><Link href="/divisas">Divisas Mundiales (CLP)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={styles.heading}>Calculadoras 2027</h3>
            <ul className={styles.list}>
              <li><Link href="/uf/100">Conversor UF a Pesos</Link></li>
              <li><Link href="/calculadoras/boleta-honorarios">Boleta de Honorarios 16%</Link></li>
              <li><Link href="/calculadoras/sueldo-liquido">Sueldo Bruto a Líquido</Link></li>
              <li><Link href="/calculadoras/finiquito">Calculadora de Finiquito</Link></li>
              <li><Link href="/calculadoras/reajuste-arriendo">Reajuste de Arriendo IPC/UF</Link></li>
              <li><Link href="/api/v1/indicadores">API Pública JSON</Link></li>
              <li><Link href="/llms.txt">Índice llms.txt</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={styles.heading}>Transparencia y Legal</h3>
            <ul className={styles.list}>
              <li><Link href="/acerca">Acerca de {SITE_NAME}</Link></li>
              <li><Link href="/fuentes">Fuentes Oficiales y Metodología</Link></li>
              <li><Link href="/contacto">Contacto</Link></li>
              <li><Link href="/privacidad">Política de Privacidad</Link></li>
              <li><Link href="/terminos">Términos de Uso</Link></li>
            </ul>
          </div>
        </div>

        <div className={styles.disclaimer}>
          <p>
            <strong>Aviso de independencia:</strong> {SITE_NAME} es un portal independiente
            de datos abiertos y no está afiliado al Gobierno de Chile, Banco Central de Chile,
            Servicio de Impuestos Internos (SII) ni Instituto Nacional de Estadísticas (INE).
            Las fuentes oficiales se citan expresamente en cada página.
          </p>
          <p>
            <strong>Descargo informativo:</strong> Los valores y cálculos laborales o
            tributarios presentados tienen carácter estrictamente referencial e informativo y
            no constituyen asesoría financiera, contable, tributaria ni legal.
          </p>
        </div>

        <div className={styles.bottom}>
          <span>© 2026–2027 {SITE_NAME} · Chile</span>
          <span>Datos actualizados vía Banco Central, SII e INE</span>
        </div>
      </div>
    </footer>
  );
}
