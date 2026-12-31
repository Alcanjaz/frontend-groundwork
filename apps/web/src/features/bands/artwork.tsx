import { cn } from "@workspace/ui/lib/utils";
import { useLayoutEffect, useRef } from "react";

import { keepPainted, type Picture } from "./paint";

/**
 * A picture in the theme's chart colours. The browser paints it, so the server's page, and a visitor
 * without JavaScript, has a plain gradient in its place. The parent sets the size.
 */
export function Artwork({
  name,
  picture,
  brightest,
  className,
}: {
  /** Tells pictures apart. The same name always has to come with the same picture. */
  name: string;
  picture: Picture;
  /** No dot is brighter than this, from 0 to 1. Text on it needs 0.42 or less. */
  brightest: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(
    () => (canvas.current ? keepPainted(canvas.current, { name, picture, brightest }) : undefined),
    [name, picture, brightest],
  );

  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden bg-linear-to-b from-chart-3 to-chart-1", className)}
    >
      <canvas ref={canvas} className="block size-full" />
    </div>
  );
}
