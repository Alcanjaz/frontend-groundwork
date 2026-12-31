import { useId } from "react";

import { Button } from "./button";
import { Input } from "./input";

export function Default() {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Name on the ticket
      </label>
      <Input id={id} autoComplete="name" placeholder="Maximiliana Featherstonehaugh-Okonkwo" />
    </div>
  );
}

export function WithError() {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Email
      </label>
      <Input
        id={id}
        type="email"
        defaultValue="priya@example"
        aria-invalid
        aria-describedby={`${id}-error`}
      />
      <p id={`${id}-error`} className="text-sm text-destructive">
        Add the end of the address, such as example.com.
      </p>
    </div>
  );
}

export function Disabled() {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Booking number
      </label>
      <Input id={id} disabled defaultValue="2048" />
    </div>
  );
}

export function File() {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Photo of the cover
      </label>
      <Input id={id} type="file" />
    </div>
  );
}

export function WithButton() {
  return (
    <div className="flex gap-2">
      <Input type="search" aria-label="Search records" placeholder="Artist, record or label" />
      <Button type="submit">Search</Button>
    </div>
  );
}
