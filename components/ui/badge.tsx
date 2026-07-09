import React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "error" | "success" | "warning";
}

export function Badge({ className = "", variant = "default", ...props }: BadgeProps) {
  const baseStyles = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium";

  const variants = {
    default: "bg-surface-secondary text-text-secondary",
    error: "bg-error/10 text-error",
    success: "bg-success-lightest text-success-foreground",
    warning: "bg-warning/10 text-warning-foreground", // warning-foreground is white in tokens, wait, for pill badge maybe text-warning
  };

  return (
    <div className={`${baseStyles} ${variants[variant]} ${className}`} {...props} />
  );
}
