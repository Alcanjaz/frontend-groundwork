import { ArrowRight, Download, Heart, Play, Plus, Trash2 } from "lucide-react";

import { Button } from "./button";

export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Get tickets</Button>
      <Button variant="secondary">Save for later</Button>
      <Button variant="outline">See all dates</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Cancel booking</Button>
      <Button variant="link">Read the reviews</Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">Play</Button>
      <Button size="sm">Play</Button>
      <Button>Play</Button>
      <Button size="lg">Play</Button>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <Plus data-icon="inline-start" />
        Add a record
      </Button>
      <Button variant="outline">
        Turn to side B
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}

export function IconOnly() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon-xs" variant="ghost" aria-label="Add to the queue">
        <Plus />
      </Button>
      <Button size="icon-sm" variant="outline" aria-label="Add to favourites">
        <Heart />
      </Button>
      <Button size="icon" variant="secondary" aria-label="Download the ticket">
        <Download />
      </Button>
      <Button size="icon-lg" aria-label="Play side A">
        <Play />
      </Button>
      <Button size="icon-lg" variant="destructive" aria-label="Remove the record">
        <Trash2 />
      </Button>
    </div>
  );
}

export function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>Get tickets</Button>
      <Button disabled variant="outline">
        See all dates
      </Button>
      <Button disabled variant="destructive">
        Cancel booking
      </Button>
    </div>
  );
}
