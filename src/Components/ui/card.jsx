import { cn } from "cn"
import { Slot } from "radix-ui"

// Offset shadow color; alternate tones across a grid for variety.
const tones = {
  accent: "shadow-[5px_5px_0_var(--accent)]",
  secondary: "shadow-[5px_5px_0_var(--secondary)]",
}

// Cards intentionally have no hover effect.
function Card({
  className,
  tone = "accent",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="card"
      className={cn(
        "relative flex flex-col gap-4 rounded-lg border-2 border-foreground bg-card p-5 text-card-foreground",
        tones[tone],
        className
      )}
      {...props}
    />
  )
}

// Sticker label that overhangs the top-left corner of a card.
function CardTag({
  className,
  ...props
}) {
  return (
    <div
      data-slot="card-tag"
      className={cn(
        "-mt-9 w-fit max-w-full self-start rounded-sm border-2 border-foreground bg-primary px-3 py-0.5 font-heading text-sm tracking-wider text-primary-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  ...props
}) {
  return (
    <h2
      data-slot="card-title"
      className={cn(
        "font-heading text-xl leading-tight text-balance uppercase",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({
  className,
  ...props
}) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Card, CardTag, CardTitle, CardDescription }
