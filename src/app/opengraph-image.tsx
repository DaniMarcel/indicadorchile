import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/config/site";
import { formatCLP, formatDateLongCL } from "@/lib/data/format";
import { getAllIndicators } from "@/lib/data/indicators";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const revalidate = 3600;

export default async function OpenGraphImage() {
  const { data } = await getAllIndicators();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#FBFBF8",
          color: "#1C2421",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          borderTop: "14px solid #0D3B2E",
          borderBottom: "10px solid #B47B1E",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "60px",
                height: "60px",
                background: "#0D3B2E",
                color: "#F3D59C",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 700,
                border: "2px solid #B47B1E",
              }}
            >
              IC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "34px", fontWeight: 700, color: "#08261D" }}>
                {SITE_NAME}
              </span>
              <span style={{ fontSize: "18px", color: "#5C6A64", fontFamily: "sans-serif" }}>
                Boletín Económico y Tributario de Chile
              </span>
            </div>
          </div>

          <div
            style={{
              fontSize: "20px",
              color: "#8C5D12",
              fontFamily: "sans-serif",
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            {formatDateLongCL(data.uf.fecha)}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ fontSize: "52px", fontWeight: 700, color: "#0D3B2E", lineHeight: 1.12 }}>
            Indicadores Diarios de Chile &amp; Calculadoras 2027
          </div>
          <div style={{ fontSize: "24px", color: "#43504B", fontFamily: "sans-serif" }}>
            Fuentes oficiales Banco Central de Chile, SII e INE · Retención Honorarios 16,0%
          </div>
        </div>

        <div style={{ display: "flex", gap: "24px" }}>
          <div
            style={{
              flex: 1,
              background: "#0D3B2E",
              color: "#FFFFFF",
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "18px", color: "#F3D59C", fontFamily: "sans-serif" }}>
              UF HOY
            </span>
            <span style={{ fontSize: "40px", fontWeight: 700, fontFamily: "monospace" }}>
              {formatCLP(data.uf.valor, 2)}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              background: "#FFFFFF",
              border: "2px solid #DCD9CE",
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "18px", color: "#5C6A64", fontFamily: "sans-serif" }}>
              DÓLAR OBSERVADO
            </span>
            <span
              style={{
                fontSize: "40px",
                fontWeight: 700,
                color: "#0D3B2E",
                fontFamily: "monospace",
              }}
            >
              {formatCLP(data.dolar.valor, 2)}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              background: "#FFFFFF",
              border: "2px solid #DCD9CE",
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "18px", color: "#5C6A64", fontFamily: "sans-serif" }}>
              UTM VIGENTE
            </span>
            <span
              style={{
                fontSize: "40px",
                fontWeight: 700,
                color: "#0D3B2E",
                fontFamily: "monospace",
              }}
            >
              {formatCLP(data.utm.valor, 0)}
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
