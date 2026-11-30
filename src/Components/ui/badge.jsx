import { cva } from "class-variance-authority";
import { cn } from "cn"

// Squared, outlined badge.
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center rounded-sm justify-center gap-1 border-2 border-foreground px-2.5 py-0.5 text-xs font-bold tracking-wider whitespace-nowrap uppercase",
  {
    variants: {
      variant: {
        default: "bg-accent text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "bg-card text-card-foreground",
        destructive: "bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  ...props
}) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge }
