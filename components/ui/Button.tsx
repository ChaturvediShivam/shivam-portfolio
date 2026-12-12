import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  href?: string;
  external?: boolean;
  download?: boolean | string;
}

export const Button = ({
  variant = "primary",
  size = "md",
  className,
  href,
  external,
  download,
  children,
  ...props
}: ButtonProps) => {
  const variants = {
    primary: "bg-ink text-paper hover:bg-ink/90",
    outline: "border-2 border-hair text-muted hover:border-gold-line hover:text-gold  ",
    ghost: "text-muted hover:text-gold  ",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg font-semibold",
  };

  const classes = cn(
    "inline-flex items-center justify-center rounded-lg transition-all duration-200 ease-calm active:scale-[0.98] font-medium",
    variants[variant],
    sizes[size],
    className
  );

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        download={download}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
};
