import { cn } from "cn"

function Input({
  className,
  type,
  ...props
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-md border-2 border-foreground bg-card px-3.5 text-base font-semibold text-card-foreground transition-[box-shadow,background-color] outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:bg-[color-mix(in_srgb,var(--accent)_28%,var(--card))] focus-visible:shadow-[3px_3px_0_var(--accent)] disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
