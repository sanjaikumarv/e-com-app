'use client';

import { memo, useEffect, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/src/utils';
import { XIcon } from './icons';
import IconWrapper from './icon-wrapper';

export interface PopupModalWrapperProps {
  children: ReactNode;
  onClose: () => void;
  open: boolean;
  width?: string;
  height?: string;
  outSideClick?: boolean;
  closeButton?: boolean;
}

export function PopupModalWrapper({
  children,
  onClose,
  open,
  width,
  height,
  outSideClick = true,
  closeButton = true,
}: PopupModalWrapperProps) {
  useEffect(() => {
    if (!open || !outSideClick) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, outSideClick, onClose]);

  if (!open) {
    return null;
  }

  function handleBackdropClick() {
    if (outSideClick) {
      onClose();
    }
  }

  function handleContentClick(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs transition-opacity"
    >
      <div
        onClick={handleContentClick}
        className={cn(
          'relative w-full overflow-hidden rounded-xl border border-zinc-200 bg-white/95 p-6 shadow-xl backdrop-blur-lg transition-transform dark:border-zinc-800 dark:bg-zinc-900/95',
          width ?? 'max-w-lg',
        )}
      >
        {closeButton && (
          <IconWrapper
            onClick={onClose}
            ariaLabel="Close modal"
            className="absolute top-3 right-3 rounded-md p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <XIcon width={18} height={18} />
          </IconWrapper>
        )}
        <div className={cn(height ?? 'max-h-[85vh] overflow-y-auto')}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default memo(PopupModalWrapper);
