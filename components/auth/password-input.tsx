"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

const inputTone = {
  light:
    "border-ink/12 bg-white/75 text-ink placeholder:text-steel-light hover:border-ink/20 focus:border-ink focus:bg-white focus:ring-ink/[0.06]",
  dark:
    "border-white/12 bg-white/[0.06] text-paper placeholder:text-paper/30 hover:border-white/20 focus:border-white/35 focus:bg-white/[0.09] focus:ring-white/5",
};

const buttonTone = {
  light: "text-steel hover:bg-ink/5 hover:text-ink",
  dark: "text-paper/40 hover:bg-white/10 hover:text-paper",
};

export function PasswordInput({
  className,
  tone = "light",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { tone?: "light" | "dark" }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(
          "h-11 w-full rounded-xl border px-3.5 pr-11 text-[13.5px] shadow-[inset_0_1px_1px_rgba(11,14,18,.03)] transition-colors focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-50",
          inputTone[tone],
          className,
        )}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Ukryj hasło" : "Pokaż hasło"}
        aria-pressed={visible}
        className={cn(
          "absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg transition-colors",
          buttonTone[tone],
        )}
      >
        {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
