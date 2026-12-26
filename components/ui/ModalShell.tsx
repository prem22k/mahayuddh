"use client";

import React, { useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDialog } from "@/hooks/useDialog";
import { Button } from "@/components/ui/Button";

interface ModalShellProps {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  zIndexClass?: string;
  maxWidthClass?: string;
  alignTop?: boolean;
  panelClassName?: string;
  /** Something typed would be lost: Escape and a press outside ask first. */
  dirty?: boolean;
  /** Draws the Close button, for a dialog whose own header has none. */
  closeButton?: boolean;
  /**
   * "sheet" docks the panel to the bottom edge below md (full width, top
   * corners only) and is the centered modal from md up.
   * Defaults to the centered modal everywhere.
   */
  variant?: "modal" | "sheet";
}

export function ModalShell({
  label,
  onClose,
  children,
  // Above the shell chrome: the mobile tab bar and solve dock sit at z-100,
  // and the dock's own popovers go up to z-160.
  zIndexClass = "z-300",
  maxWidthClass = "max-w-lg",
  alignTop = false,
  panelClassName,
  dirty = false,
  closeButton = false,
  variant = "modal",
}: ModalShellProps) {
  const sheet = variant === "sheet";
  const box = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState(false);
  const typingIn = useRef<HTMLElement | null>(null);

  const keepWriting = () => {
    setAsking(false);
    typingIn.current?.focus();
  };
  const leave = () => {
    if (!dirty) return onClose();
    typingIn.current = document.activeElement as HTMLElement | null;
    setAsking(true);
  };
  useDialog(box, asking ? keepWriting : leave);

  return (
    <div
      ref={box}
      className={cn(
        "fixed inset-0 flex select-none justify-center overflow-y-auto overscroll-contain",
        zIndexClass,
        sheet ? "p-0 md:p-4" : alignTop ? "items-start px-4 pt-[20%]" : "p-4"
      )}
    >
      <div
        aria-hidden
        className="modal-scrim fixed inset-0 transition-opacity duration-200 starting:opacity-0"
        onClick={leave}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          "modal-panel relative z-10 w-full p-6",
          // Margins, not items-center: a panel taller than the screen then
          // starts at its top, where a person can scroll to all of it.
          !alignTop && (sheet ? "mt-auto md:my-auto" : "my-auto"),
          maxWidthClass,
          sheet && "max-md:max-w-none max-md:rounded-b-none max-md:border-b-0",
          panelClassName
        )}
      >
        {closeButton && (
          <button
            type="button"
            onClick={leave}
            aria-label="Close"
            className="float-right -mr-3 -mt-3 inline-flex h-11 w-11 items-center justify-center rounded-md text-text-secondary hover:bg-surface-raised hover:text-text-primary"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
        {children}
      </div>
      {asking && (
        <div
          role="alertdialog"
          aria-label="Leave without saving?"
          className="modal-panel fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-[420px] flex-wrap items-center justify-between gap-3 p-4 md:bottom-8"
        >
          <p className="text-[15px] font-semibold leading-6 text-text-primary">Leave without saving?</p>
          <div className="flex gap-2">
            <Button variant="secondary" className="h-11" onClick={onClose}>
              Leave
            </Button>
            <Button className="h-11" autoFocus onClick={keepWriting}>
              Keep writing
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
