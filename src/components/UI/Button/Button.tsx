import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "demo";
export type ButtonSize = "md";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      type = "button",
      ...restProps
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`
          ${styles.button}
          ${styles[`button--${variant}`]}
          ${styles[`button--size-${size}`]}
          ${fullWidth ? styles["button--full-width"] : ""}
          ${isLoading ? styles["button--loading"] : ""}
          ${className ?? ""}
        `.trim()}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        data-variant={variant}
        data-loading={isLoading || undefined}
        {...restProps}
      >
        {leftIcon && <span className={styles.icon}>{leftIcon}</span>}
        {isLoading ? (
          <span className={styles.loader} aria-label="Загрузка">
            ⏳
          </span>
        ) : (
          <span className={styles.content}>{children}</span>
        )}
        {rightIcon && <span className={styles.icon}>{rightIcon}</span>}
      </button>
    );
  },
);
Button.displayName = "Button";
