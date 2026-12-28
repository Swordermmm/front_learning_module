import { forwardRef, useId } from "react";
import { Input } from "../Input/Input";
import type { InputProps } from "../Input/Input";
import styles from "./TextField.module.css";

export interface TextFieldProps extends Omit<
  InputProps,
  "id" | "aria-describedby"
> {
  label: string;
  helperText?: string;
  errorText?: string;
  id?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    { label, helperText, errorText, id, error = !!errorText, ...inputProps },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const helperId = `${inputId}-helper`;

    return (
      <div className={styles.field}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>

        <Input
          ref={ref}
          id={inputId}
          error={error}
          aria-describedby={errorText || helperText ? helperId : undefined}
          {...inputProps}
        />

        {(helperText || errorText) && (
          <span
            id={helperId}
            className={`${styles.helper} ${error ? styles["helper--error"] : ""}`}
            data-error={error || undefined}
          >
            {errorText || helperText}
          </span>
        )}
      </div>
    );
  },
);
TextField.displayName = "TextField";
