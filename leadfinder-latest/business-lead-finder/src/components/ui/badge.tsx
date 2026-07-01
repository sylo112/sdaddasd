import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-all duration-200",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary/15 text-primary",
        secondary: "border-transparent bg-white/[0.04] text-muted-foreground",
        destructive: "border-transparent bg-destructive/10 text-destructive",
        outline: "text-muted-foreground border-white/[0.06]",
        success: "border-transparent bg-red-500/10 text-red-400",
        warning: "border-transparent bg-amber-500/10 text-amber-400",
        danger: "border-transparent bg-red-500/10 text-red-400",
        glass: "bg-white/[0.03] backdrop-blur border border-white/[0.06] text-muted-foreground",
        red: "bg-red-500/10 border border-red-500/20 text-red-400",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}
function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
export { Badge, badgeVariants };
