import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

type ButtonVariant = "primary" | "blush" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface ActionButtonProps extends BaseButtonProps {
  to?: never;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

interface LinkButtonProps extends BaseButtonProps {
  to: string;
  onClick?: () => void;
}

export type ButtonProps = ActionButtonProps | LinkButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-lavender-600 text-white hover:bg-lavender-700 shadow-[var(--shadow-pill)] border border-transparent",
  blush:
    "bg-blush-100 text-ink-900 hover:bg-blush-200 border border-blush-200/80 shadow-xs",
  secondary:
    "bg-surface/90 text-ink-900 hover:bg-lavender-50 border border-ink-200 hover:border-lavender-300 shadow-xs",
  ghost: "bg-transparent text-ink-700 hover:text-lavender-700 hover:bg-lavender-50/80 border border-transparent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs font-semibold gap-1.5",
  md: "px-5.5 py-2.5 text-sm font-semibold gap-2",
  lg: "px-7 py-3.5 text-sm font-semibold gap-2.5",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer select-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  if ("to" in props && props.to) {
    return (
      <motion.div
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        className="inline-flex"
      >
        <Link to={props.to} onClick={props.onClick} className={classes}>
          {children}
        </Link>
      </motion.div>
    );
  }

  const { type = "button", onClick, disabled } = props as ActionButtonProps;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      className={`${classes} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {children}
    </motion.button>
  );
}
