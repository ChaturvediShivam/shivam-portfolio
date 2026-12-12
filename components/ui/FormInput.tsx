"use client";

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const FormInput = ({ label, error, className, id, name, ...props }: FormInputProps) => {
  const inputId = id ?? name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold ">
          {label}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className={cn(
          "w-full px-4 py-3 rounded-sm border border-hair  bg-paper  outline-none focus:ring-2 focus:ring-gold-line transition-all ",
          error && "border-red-500 focus:ring-red-500",
          className
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};
