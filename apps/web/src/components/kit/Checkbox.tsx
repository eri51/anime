import type { InputHTMLAttributes } from "react";

import { cx } from "@/lib/cx";
import styles from "./Checkbox.module.scss";

type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  size?: "sm" | "md";
};

export function Checkbox({
  className,
  size = "md",
  ...inputProps
}: CheckboxProps) {
  return (
    <span
      className={cx(
        styles.control,
        size === "sm" && styles.small,
        className,
      )}
    >
      <input {...inputProps} type="checkbox" className={styles.input} />
      <span className={styles.box} aria-hidden="true" />
    </span>
  );
}
