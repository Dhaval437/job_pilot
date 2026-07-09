import React from "react";

export function Label({
  className = "",
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={`text-xs font-medium uppercase text-text-secondary tracking-wider ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}
