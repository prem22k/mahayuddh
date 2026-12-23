import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormAlertProps {
  tone: "error" | "success";
  children: React.ReactNode;
}

/** One line of form feedback (modal + page forms). */
export function FormAlert({ tone, children }: FormAlertProps) {
  const isError = tone === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={cn("flex items-start gap-1.5 text-sm leading-5", isError ? "text-error" : "text-verified")}
    >
      {!isError && <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />}
      <span>{children}</span>
    </p>
  );
}
