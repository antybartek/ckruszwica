import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Label({ className, children, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("mb-1.5 block text-[12.5px] font-semibold text-ink", className)} {...props}>
      {children}
    </label>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-accent">*</span>}
        </Label>
      )}
      {children}
      {hint && !error && <p className="mt-1.5 text-[11.5px] leading-snug text-steel">{hint}</p>}
      {error && <p className="mt-1.5 text-[11.5px] font-medium leading-snug text-rust">{error}</p>}
    </div>
  );
}

const inputBase =
  "w-full rounded-xl border border-ink/12 bg-white/75 px-3.5 text-[13.5px] text-ink shadow-[inset_0_1px_1px_rgba(11,14,18,.03)] transition-colors placeholder:text-steel-light hover:border-ink/20 focus:border-ink focus:bg-white focus:outline-none focus:ring-4 focus:ring-ink/[0.06] disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "min-h-[104px] py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(
          inputBase,
          "h-11 appearance-none pr-9 [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 fill=%22none%22 stroke=%22%235d6672%22 stroke-width=%221.6%22><path d=%22M2 4l4 4 4-4%22/></svg>')] [background-position:right_14px_center] [background-repeat:no-repeat]",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Checkbox({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="checkbox"
      className={cn(
        "checkbox-native size-4 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-ink/25 transition-colors checked:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
        className,
      )}
      {...props}
    />
  );
}
