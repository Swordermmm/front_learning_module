import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./IconButton.module.css";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  ariaLabel: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  isLoading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      ariaLabel,
      variant = "ghost",
      size = "md",
      isLoading,
      disabled,
      className,
      ...rest
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type="button"
        className={`
          ${styles.button}
          ${styles[`button--${variant}`]}
          ${styles[`button--size-${size}`]}
          ${isLoading ? styles["button--loading"] : ""}
          ${className ?? ""}
        `.trim()}
        aria-label={ariaLabel}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        data-variant={variant}
        {...rest}
      >
        {isLoading ? <span className={styles.loader}>⏳</span> : icon}
      </button>
    );
  },
);
IconButton.displayName = "IconButton";
