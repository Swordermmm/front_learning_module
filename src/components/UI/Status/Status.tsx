import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Status.module.css";

export type StatusVariant = "success" | "info" | "warning" | "error";

export interface StatusProps extends HTMLAttributes<HTMLSpanElement> {
  variant: StatusVariant;
  children?: ReactNode;
}

const variantMap: Record<StatusVariant, { label: string }> = {
  success: { label: "Принято" },
  info: { label: "Черновик" },
  warning: { label: "На проверке" },
  error: { label: "Ошибка сохранения" },
};

export const Status = forwardRef<HTMLSpanElement, StatusProps>(
  ({ variant, children, className, ...rest }, ref) => {
    return (
      <span
        ref={ref}
        className={`${styles.status} ${styles[`status--${variant}`]} ${className ?? ""}`}
        data-variant={variant}
        {...rest}
      >
        {children ?? variantMap[variant].label}
      </span>
    );
  },
);
Status.displayName = "Status";
