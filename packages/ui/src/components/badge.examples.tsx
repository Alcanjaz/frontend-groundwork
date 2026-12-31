import { Check, Clock } from "lucide-react";

import { Badge } from "./badge";

export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">On sale</Badge>
      <Badge variant="outline">First pressing</Badge>
      <Badge variant="destructive">Sold out</Badge>
      <Badge variant="ghost">Demo</Badge>
      <Badge variant="link">3 reviews</Badge>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <Check data-icon="inline-start" />
        In your collection
      </Badge>
      <Badge variant="outline">
        <Clock data-icon="inline-start" />
        Doors open at 19:30
      </Badge>
    </div>
  );
}
