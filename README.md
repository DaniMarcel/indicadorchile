# IndicadorChile

**Indicadores Económicos Diarios de Chile (UF, UTM, Dólar Observado, Euro, IPC, TPM, Libra de Cobre, IMACEC y Desempleo) + Calculadoras Laborales y Tributarias Chile 2027.**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDaniMarcel%2Findicadorchile&project-name=indicadorchile&repository-name=indicadorchile)

Parte del ecosistema abierto [OpenDataChile](https://github.com/DaniMarcel/opendatachile).

---

## Características Principales

- **Indicadores Oficiales con Respaldo en 3 Niveles**:
  - Consulta en vivo con caché ISR (`revalidate = 3600`), timeout de 5 segundos, 1 reintento, validación estricta de esquema y respaldo JSON verificado en el repositorio (`src/lib/data/snapshots/`) para garantizar despliegues sin fallos.
  - Fusión inteligente de `mindicador.cl/api` (Banco Central de Chile) + `api.boostr.cl/economy/indicators.json` (IPC oficial vigente del INE + redundancia) + `api.gael.cloud/general/public/monedas` (58 divisas internacionales frente al CLP).
- **Calculadoras Chile 2027**:
  - **Boleta de Honorarios 2027 (16,0% vs 15,25% en 2026)**: Ley 21.133 con calendario 2020–2028, cálculo Bruto ↔ Líquido y páginas precalculadas (`/boleta-honorarios/[monto]`).
  - **Sueldo Bruto a Líquido Chile 2027**: Comisiones vigentes de las 7 AFP (UNO, Modelo, PlanVital, Hábitat, Capital, Cuprum y ProVida), Fonasa 7% o plan Isapre en UF, Seguro de Cesantía (AFC), gratificación legal Art. 50 y tabla oficial del Impuesto Único de Segunda Categoría en UTM (`/sueldo-liquido/[monto]`).
  - **Finiquito Laboral**: Causales Art. 159, 160 y 161, tope de 11 años y 90 UF vigentes, mes de aviso previo y vacaciones proporcionales (`/calculadoras/finiquito`).
  - **Reajuste de Arriendo**: Actualización por IPC acumulado (%) o variación oficial de la UF (`/calculadoras/reajuste-arriendo`).
  - **Conversor UF ↔ CLP Programático**: Pre-render de 80 montos populares + soporte dinámico para cualquier monto positivo en `/uf/[monto]`.
  - **Divisas Mundiales**: 58 monedas internacionales en `/divisas` y `/divisas/[codigo]`.
- **SEO, GEO y Monetización Responsable**:
  - `sitemap.xml` dinámico (~200+ URLs canónicas), `robots.txt` habilitando buscadores y agentes de IA, imagen OpenGraph dinámica (`/opengraph-image`), `/llms.txt`, `/llms-full.txt`, `/ads.txt` y API pública JSON (`/api/v1/indicadores`, `/api/v1/uf`).
  - `AdSlot` con reserva de altura (`CLS = 0`) activado únicamente cuando existe `NEXT_PUBLIC_ADSENSE_ID`, Consent Mode v2 y páginas obligatorias de confianza (`/acerca`, `/contacto`, `/privacidad`, `/terminos`, `/fuentes`).
- **Diseño Editorial Financial Broadsheet**: CSS puro (`tokens.css`, `base.css`, CSS Modules), cero Tailwind ni librerías pesadas de gráficos (gráficos SVG ligeros), tipografía `Newsreader` + `Inter` + `JetBrains Mono` con números tabulares (`tabular-nums`).

---

## Stack Técnico

- **Next.js** `15.5.31` (App Router)
- **React** `^19.1.0`
- **TypeScript** `^5.8.3`
- **pnpm** + Vanilla CSS Modules

---

## Desarrollo Local

```bash
pnpm install
pnpm run snapshot:update   # Actualiza snapshots JSON verificados en src/lib/data/snapshots/
pnpm dev                   # Servidor local en http://localhost:3000
pnpm typecheck             # Verificación estricta de tipos
pnpm build                 # Compilación de producción
```

---

## Variables de Entorno (Todas Opcionales)

Revisa `.env.example`:

- `NEXT_PUBLIC_SITE_URL`: URL canónica (en Vercel toma automáticamente `VERCEL_PROJECT_PRODUCTION_URL` o `VERCEL_URL`).
- `NEXT_PUBLIC_ADSENSE_ID`: ID `ca-pub-...` de Google AdSense (si está vacío, no se cargan scripts ni bloques de anuncios).
- `NEXT_PUBLIC_GA_ID`: ID `G-...` de Google Analytics 4.
- `NEXT_PUBLIC_HUB_URL`: URL del portal central OpenDataChile.

---

## Descargo de Responsabilidad

IndicadorChile es un portal independiente de datos abiertos y **no está afiliado al Gobierno de Chile, Banco Central de Chile, SII ni INE**. Toda la información y los resultados de las calculadoras tienen carácter referencial e informativo y no constituyen asesoría tributaria, financiera ni legal.
