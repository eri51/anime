"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

import { cx } from "@/lib/cx";
import styles from "./Select.module.scss";

export type SelectOption = {
  value: string;
  label: string;
};

type PopupPosition = {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

type SelectProps = {
  id?: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: readonly SelectOption[];
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
};

function computePopupPosition(rect: DOMRect): PopupPosition {
  const gutter = 10;
  const gap = 6;
  const preferredHeight = 260;
  const spaceBelow = window.innerHeight - rect.bottom - gap - gutter;
  const spaceAbove = rect.top - gap - gutter;
  const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
  const maxHeight = Math.max(
    120,
    Math.min(preferredHeight, openUp ? spaceAbove : spaceBelow),
  );
  const width = Math.min(
    Math.max(rect.width, 160),
    Math.max(140, window.innerWidth - gutter * 2),
  );
  const left = Math.max(
    gutter,
    Math.min(rect.left, window.innerWidth - width - gutter),
  );

  if (openUp) {
    return {
      left,
      width,
      maxHeight,
      bottom: window.innerHeight - rect.top + gap,
    };
  }

  return {
    left,
    width,
    maxHeight,
    top: rect.bottom + gap,
  };
}

export function Select({
  id,
  label,
  labelClassName,
  className,
  name,
  value,
  defaultValue,
  onChange,
  options,
  disabled = false,
  placeholder = "Выберите значение",
  ariaLabel,
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-select`;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? options[0]?.value ?? "",
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [popup, setPopup] = useState<PopupPosition | null>(null);
  const selectedValue = value ?? internalValue;
  const selectedOption = options.find(
    (option) => option.value === selectedValue,
  );
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === selectedValue),
  );
  const isDisabled = disabled || options.length === 0;
  const optionId = (index: number) => `${triggerId}-option-${index}`;

  useEffect(() => {
    if (!open || isDisabled) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        listRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
      setPopup(null);
    }

    function handleWindowChange(event: Event) {
      const target = event.target;
      if (target instanceof Node && listRef.current?.contains(target)) {
        return;
      }

      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setOpen(false);
        setPopup(null);
        return;
      }

      setPopup(computePopupPosition(rect));
    }

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleWindowChange);
    window.addEventListener("scroll", handleWindowChange, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleWindowChange);
      window.removeEventListener("scroll", handleWindowChange, true);
    };
  }, [open, isDisabled]);

  useEffect(() => {
    if (!open) return;
    document
      .getElementById(optionId(activeIndex))
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function openList(startAt = selectedIndex) {
    if (isDisabled) return;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    setActiveIndex(Math.max(0, Math.min(startAt, options.length - 1)));
    setPopup(computePopupPosition(rect));
    setOpen(true);
  }

  function closeList(focusTrigger = false) {
    setOpen(false);
    setPopup(null);
    if (focusTrigger) buttonRef.current?.focus();
  }

  function choose(nextValue: string, focusTrigger = true) {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
    closeList(focusTrigger);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (isDisabled) return;

    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openList(selectedIndex);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((current) => (current + 1) % options.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex(
          (current) => (current - 1 + options.length) % options.length,
        );
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ": {
        event.preventDefault();
        const option = options[activeIndex];
        if (option) choose(option.value);
        break;
      }
      case "Escape":
        event.preventDefault();
        closeList();
        break;
      case "Tab":
        closeList();
        break;
      default:
        break;
    }
  }

  const selectedLabel = selectedOption?.label ?? placeholder;
  const popupStyle: CSSProperties | undefined = popup
    ? {
        left: popup.left,
        width: popup.width,
        maxHeight: popup.maxHeight,
        ...(popup.top !== undefined
          ? { top: popup.top }
          : { bottom: popup.bottom }),
      }
    : undefined;

  return (
    <div ref={rootRef} className={cx(styles.root, className)}>
      {label ? (
        <label
          id={labelId}
          className={cx(styles.label, labelClassName)}
          htmlFor={triggerId}
        >
          {label}
        </label>
      ) : null}

      {name ? <input type="hidden" name={name} value={selectedValue} /> : null}

      <div className={styles.control}>
        <button
          ref={buttonRef}
          id={triggerId}
          type="button"
          role="combobox"
          className={cx(styles.trigger, open && styles.triggerOpen)}
          aria-label={label ? undefined : ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={
            open && options[activeIndex] ? optionId(activeIndex) : undefined
          }
          disabled={isDisabled}
          onClick={() => (open ? closeList() : openList())}
          onKeyDown={handleKeyDown}
        >
          <span
            className={cx(styles.value, !selectedOption && styles.placeholder)}
          >
            {selectedLabel}
          </span>
        </button>
      </div>

      {open && popup
        ? createPortal(
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={label ?? ariaLabel ?? "Выбор значения"}
              className={styles.list}
              style={popupStyle}
            >
              {options.map((option, index) => (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={option.value === selectedValue}
                  className={cx(
                    styles.option,
                    option.value === selectedValue && styles.optionSelected,
                    index === activeIndex && styles.optionActive,
                  )}
                  onClick={() => choose(option.value)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span>{option.label}</span>
                  {option.value === selectedValue ? (
                    <span className={styles.optionMark} aria-hidden="true" />
                  ) : null}
                </li>
              ))}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}
