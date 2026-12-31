import { Bell, Heart } from "lucide-react";

import { Toggle } from "./toggle";

export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle defaultPressed>
        <Heart data-icon="inline-start" />
        Favourite
      </Toggle>
      <Toggle variant="outline">
        <Bell data-icon="inline-start" />
        Tell me when it is back
      </Toggle>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm" aria-label="Favourite, small">
        <Heart />
      </Toggle>
      <Toggle variant="outline" aria-label="Favourite, default">
        <Heart />
      </Toggle>
      <Toggle variant="outline" size="lg" aria-label="Favourite, large">
        <Heart />
      </Toggle>
    </div>
  );
}

export function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle disabled>Favourite</Toggle>
      <Toggle disabled defaultPressed variant="outline">
        Tell me when it is back
      </Toggle>
    </div>
  );
}
