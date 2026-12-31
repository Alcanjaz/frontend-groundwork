import { Check, Clock } from "lucide-react";

import { Badge } from "./badge";

export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">Available</Badge>
      <Badge variant="outline">Due Friday</Badge>
      <Badge variant="destructive">Overdue</Badge>
      <Badge variant="ghost">Draft</Badge>
      <Badge variant="link">3 reviews</Badge>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <Check data-icon="inline-start" />
        Returned
      </Badge>
      <Badge variant="outline">
        <Clock data-icon="inline-start" />
        Waiting for the owner to confirm
      </Badge>
    </div>
  );
}
