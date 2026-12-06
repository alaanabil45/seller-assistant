import type { HTMLAttributes } from "react";

export function DarkPanel({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`panel-dark relative overflow-hidden ${className}`} {...props}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(40rem 18rem at 100% 0%, rgba(166,180,217,0.22), transparent 60%), radial-gradient(28rem 16rem at 0% 100%, rgba(233,160,184,0.12), transparent 60%)",
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}