import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

// Square switch with an ink border.
function Switch({
  className,
  ...props
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-8 w-[58px] shrink-0 items-center rounded-[calc(var(--radius)*0.3)] border-2 border-foreground bg-muted shadow-[2px_2px_0_var(--foreground)] transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:bg-secondary",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 translate-x-1 rounded-[calc(var(--radius)*0.15)] border-2 border-foreground bg-accent transition-[translate] duration-200 data-[state=checked]:translate-x-[30px]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
