import { cx } from "@/lib/cx";
import styles from "./SectionLabel.module.scss";

type SectionLabelVariant = "home" | "exhibit";

type SectionLabelProps = {
  number: string;
  label: string;
  meta: string;
  variant?: SectionLabelVariant;
  onDark?: boolean;
  className?: string;
};

/**
 * Строка-разделитель секции: номер, название, линия и уточнение.
 * Используется на полке и в экспонатах, но оформляется по-разному.
 */
export function SectionLabel({
  number,
  label,
  meta,
  variant = "exhibit",
  onDark = false,
  className,
}: SectionLabelProps) {
  const variantClass = variant === "home" ? styles.home : styles.exhibit;

  return (
    <div
      className={cx(
        styles.label,
        variantClass,
        onDark && styles.onDark,
        className,
      )}
    >
      <span className={styles.number}>{number}</span>
      <span>{label}</span>
      <span className={styles.rule} aria-hidden="true" />
      <span>{meta}</span>
    </div>
  );
}
