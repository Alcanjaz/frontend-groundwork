import { ArrowRight, Download, Plus, Trash2 } from "lucide-react";

import { Button } from "./button";

export function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Reserve</Button>
      <Button variant="secondary">Save for later</Button>
      <Button variant="outline">Ask the owner</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Cancel loan</Button>
      <Button variant="link">Read the rules</Button>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">Extend</Button>
      <Button size="sm">Extend</Button>
      <Button>Extend</Button>
      <Button size="lg">Extend</Button>
    </div>
  );
}

export function WithIcon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <Plus data-icon="inline-start" />
        Add a tool
      </Button>
      <Button variant="outline">
        Next step
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}

export function IconOnly() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon-xs" variant="ghost" aria-label="Add a tool">
        <Plus />
      </Button>
      <Button size="icon-sm" variant="outline" aria-label="Add a photo">
        <Plus />
      </Button>
      <Button size="icon" variant="secondary" aria-label="Download the receipt">
        <Download />
      </Button>
      <Button size="icon-lg" variant="destructive" aria-label="Delete the tool">
        <Trash2 />
      </Button>
    </div>
  );
}

export function Disabled() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>Reserve</Button>
      <Button disabled variant="outline">
        Ask the owner
      </Button>
      <Button disabled variant="destructive">
        Cancel loan
      </Button>
    </div>
  );
}
