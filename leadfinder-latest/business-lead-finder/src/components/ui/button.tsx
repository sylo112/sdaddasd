import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-red-500/15",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border border-white/[0.08] bg-transparent hover:bg-white/[0.03]",
        secondary: "bg-white/[0.04] text-foreground hover:bg-white/[0.06] border border-white/[0.04]",
        ghost: "hover:bg-white/[0.03]",
        link: "text-primary underline-offset-4 hover:underline",
        glass: "bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] hover:bg-white/[0.05] hover:border-red-500/20",
        "glass-red": "bg-red-500/10 backdrop-blur-xl border border-red-500/20 text-red-400 hover:bg-red-500/15 hover:border-red-500/30",
        "glass-amber": "bg-amber-500/10 backdrop-blur-xl border border-amber-500/20 text-amber-400 hover:bg-amber-500/15",
        gradient: "bg-gradient-to-r from-red-500 to-rose-500 text-white hover:from-red-400 hover:to-rose-400 shadow-lg shadow-red-500/15",
        premium: "bg-gradient-to-r from-red-500 via-rose-500 to-red-600 text-white hover:from-red-400 hover:via-rose-400 hover:to-red-500 shadow-lg shadow-red-500/20",
      },
      size: {
        default: "h-10 px-4 py-2", sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base", xl: "h-14 rounded-2xl px-10 text-lg", icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean; }
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";
export { Button, buttonVariants };
