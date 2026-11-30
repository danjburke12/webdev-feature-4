import { cva } from "class-variance-authority";
import { cn } from "cn"
import { Slot } from "radix-ui"

// Ink border and a small hard shadow: lifts slightly on hover and
// pushes down into its shadow when pressed.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border-2 border-foreground text-sm font-bold tracking-wider whitespace-nowrap uppercase shadow-[3px_3px_0_var(--foreground)] transition-[translate,box-shadow,background-color] duration-100 outline-none select-none hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_var(--foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:ring-4 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "bg-card text-card-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        ghost:
          "border-dashed bg-transparent text-foreground shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-card hover:text-card-foreground hover:shadow-none active:translate-x-px active:translate-y-px",
        link: "border-transparent bg-transparent text-foreground normal-case underline decoration-accent decoration-2 underline-offset-4 shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props} />
  );
}

export { Button }
