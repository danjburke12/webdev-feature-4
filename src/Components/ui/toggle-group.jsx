import { cn } from "cn"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

// Segmented control: one bordered strip, dividers between options,
// the selected option filled.
function ToggleGroup({
  className,
  ...props
}) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn(
        "inline-flex w-fit max-w-full overflow-hidden rounded-md border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)]",
        className
      )}
      {...props}
    />
  )
}

function ToggleGroupItem({
  className,
  ...props
}) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-2 border-l-2 border-foreground px-4 text-sm font-bold tracking-wider whitespace-nowrap text-card-foreground uppercase transition-colors outline-none first:border-l-0 hover:bg-muted focus-visible:bg-muted focus-visible:underline disabled:pointer-events-none disabled:opacity-60 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
