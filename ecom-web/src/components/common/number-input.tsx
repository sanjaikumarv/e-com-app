'use client';

import type { ChangeEvent, ClipboardEvent, KeyboardEvent, Ref } from 'react';
import Input, { type InputProps } from './input';

export interface NumberInputProps
  extends Omit<InputProps, 'type' | 'inputMode'> {
  ref?: Ref<HTMLInputElement>;
}

const NAVIGATION_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

function sanitizeDigits(value: string, maxLength?: number): string {
  const digits = value.replace(/\D/g, '');
  return maxLength !== undefined ? digits.slice(0, maxLength) : digits;
}

export default function NumberInput({
  onChange,
  onKeyDown,
  onPaste,
  maxLength,
  ref,
  ...props
}: NumberInputProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const isShortcut = event.ctrlKey || event.metaKey || event.altKey;
    const isDigit = /^[0-9]$/.test(event.key);

    if (!isShortcut && !NAVIGATION_KEYS.has(event.key) && !isDigit) {
      event.preventDefault();
      return;
    }

    onKeyDown?.(event);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text');
    const sanitized = sanitizeDigits(pasted, maxLength);

    if (sanitized !== pasted) {
      event.preventDefault();
      const input = event.currentTarget;
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      const nextValue = sanitizeDigits(
        input.value.slice(0, start) + sanitized + input.value.slice(end),
        maxLength,
      );
      const nativeValueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set;
      nativeValueSetter?.call(input, nextValue);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    onPaste?.(event);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const sanitized = sanitizeDigits(event.target.value, maxLength);
    if (event.target.value !== sanitized) {
      event.target.value = sanitized;
    }
    onChange?.(event);
  }

  return (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={maxLength}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onChange={handleChange}
      {...props}
    />
  );
}
