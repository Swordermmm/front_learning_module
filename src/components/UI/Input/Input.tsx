import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";
import styles from "./Input.module.css";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  variant?: "default" | "filled";
  size?: "md";
  error?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  multiline?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = "default",
      error = false,
      leftIcon,
      rightIcon,
      multiline = false,
      className,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const Element = multiline ? "textarea" : "input";

    return (
      <div
        className={`
          ${styles.wrapper}
          ${error ? styles["wrapper--error"] : ""}
          ${disabled ? styles["wrapper--disabled"] : ""}
          ${className ?? ""}
        `.trim()}
        data-error={error || undefined}
        data-disabled={disabled || undefined}
      >
        {leftIcon && <span className={styles.iconLeft}>{leftIcon}</span>}
        <Element
          ref={ref as Ref<HTMLInputElement & HTMLTextAreaElement>}
          className={`${styles.element} ${styles[`element--${variant}`]}`}
          disabled={disabled}
          aria-invalid={error}
          data-variant={variant}
          {...(rest as InputHTMLAttributes<HTMLInputElement> &
            TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
        {rightIcon && <span className={styles.iconRight}>{rightIcon}</span>}
      </div>
    );
  },
);
Input.displayName = "Input";
