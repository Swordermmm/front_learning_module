import { useState, useRef, useEffect } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Tooltip.module.css";

export interface TooltipProps {
  content: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  children: ReactNode;
  delay?: number;
}

export const Tooltip = ({
  content,
  position = "top",
  children,
  delay = 200,
}: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const top = position === "bottom" ? rect.bottom + 8 : rect.top - 8;
        const left = position === "right" ? rect.right + 8 : rect.left;
        setCoords({
          top: top + window.scrollY,
          left: position === "right" ? left : left - 50,
        });
        setIsVisible(true);
      }
    }, delay);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return (
    <>
      <div
        ref={triggerRef}
        className={styles.trigger}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        role="tooltip"
        aria-describedby={isVisible ? "tooltip-content" : undefined}
      >
        {children}
      </div>

      {isVisible &&
        createPortal(
          <div
            id="tooltip-content"
            className={`${styles.content} ${styles[`content--${position}`]}`}
            style={{
              position: "absolute",
              top: coords.top,
              left: coords.left,
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
};
