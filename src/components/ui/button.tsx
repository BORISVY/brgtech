import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold tracking-[-0.01em] cursor-pointer transition-all duration-300 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-110",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 text-primary-foreground shadow-[0_10px_26px_rgba(37,99,235,0.32)] hover:shadow-[0_14px_34px_rgba(37,99,235,0.42)] hover:brightness-110",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-blue-200 bg-white text-blue-700 shadow-sm hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800 hover:shadow-[0_10px_26px_rgba(37,99,235,0.14)]",
        secondary: "bg-slate-950 text-white shadow-[0_10px_26px_rgba(2,6,23,0.24)] hover:bg-blue-700 hover:shadow-[0_14px_34px_rgba(37,99,235,0.34)]",
        ghost: "hover:bg-blue-50 hover:text-blue-700",
        link: "text-primary underline-offset-4 hover:text-sky-500 hover:underline",
      },
      size: {
        default: "min-h-10 px-5 py-2",
        sm: "min-h-9 rounded-full px-3.5 text-xs",
        lg: "min-h-12 rounded-full px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
