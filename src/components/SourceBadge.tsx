import { formatDateLongCL } from "@/lib/data/format";
import type { SourceMeta } from "@/lib/data/types";
import styles from "./SourceBadge.module.css";

interface SourceBadgeProps {
  meta: SourceMeta;
  dataDate?: string;
}

export function SourceBadge({ meta, dataDate }: SourceBadgeProps) {
  const displayDate = dataDate ? formatDateLongCL(dataDate) : formatDateLongCL(meta.fetchedAt);
  const isoDate = (dataDate ?? meta.fetchedAt).slice(0, 10);

  return (
    <div className={styles.bar}>
      <span className={meta.isFallback ? styles.statusFallback : styles.statusLive}>
        {meta.isFallback ? "Respaldo verificado" : "Datos oficiales en línea"}
      </span>
      <span className={styles.sep} aria-hidden="true">
        |
      </span>
      <span className={styles.item}>
        Fuente:{" "}
        <a href={meta.sourceUrl} target="_blank" rel="noopener noreferrer">
          {meta.sourceName}
        </a>
      </span>
      <span className={styles.sep} aria-hidden="true">
        |
      </span>
      <span className={styles.item}>
        Fecha dato: <time dateTime={isoDate}>{displayDate}</time>
      </span>
    </div>
  );
}
