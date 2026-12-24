"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";

interface DrawerProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A native modal dialog: the browser handles focus, Escape and the backdrop. */
export function Drawer({ title, isOpen, onClose, children }: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="drawer border-l border-line bg-raised text-ink"
    >
      <div className="flex min-h-full flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line p-5">
          <h2 id={titleId} className="text-xl heading">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-m-2 rounded-control p-2 text-ink-soft hover:text-ink"
          >
            <X size={20} aria-hidden />
          </button>
        </header>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </dialog>
  );
}
