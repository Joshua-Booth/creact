import { cn } from "cn";

/** Animated placeholder that indicates content is loading. Renders a pulsing rounded rectangle, or a circle for an avatar. */
function Skeleton({
  className,
  shape = "default",
  ...props
}: React.ComponentProps<"div"> & { shape?: "default" | "circle" }) {
  return (
    <div
      data-slot="skeleton"
      data-shape={shape}
      className={cn(
        "bg-muted animate-pulse rounded-md data-[shape=circle]:rounded-full",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
