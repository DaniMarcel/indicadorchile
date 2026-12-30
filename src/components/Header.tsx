import Link from "next/link";
import { SITE_NAME } from "@/lib/config/site";
import styles from "./Header.module.css";

const NAV_LINKS = [
  { href: "/indicador/uf", label: "UF Hoy" },
  { href: "/indicador/dolar", label: "Dólar" },
  { href: "/indicador/utm", label: "UTM" },
  { href: "/uf/1000", label: "UF a Pesos" },
  { href: "/calculadoras/boleta-honorarios", label: "Boleta 2027 (16%)" },
  { href: "/calculadoras/sueldo-liquido", label: "Sueldo Líquido" },
  { href: "/calculadoras/finiquito", label: "Finiquito" },
  { href: "/divisas", label: "Divisas" },
];

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.topRule}>
        <div className={`container ${styles.topInner}`}>
          <span className={styles.edition}>
            Boletín Económico y Tributario de Chile · Fuentes Banco Central, SII e INE
          </span>
          <div className={styles.topLinks}>
            <Link href="/calculadoras">Calculadoras 2027</Link>
            <Link href="/fuentes">Fuentes Oficiales</Link>
          </div>
        </div>
      </div>

      <div className={`container ${styles.masthead}`}>
        <div className={styles.brandRow}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              IC
            </span>
            <span className={styles.brandText}>
              <span className={styles.brandTitle}>{SITE_NAME}</span>
              <span className={styles.brandSub}>
                Indicadores Económicos y Calculadoras Chile
              </span>
            </span>
          </Link>

          <nav aria-label="Navegación principal" className={styles.nav}>
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className={styles.navLink}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
