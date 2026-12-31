import { Heart } from "lucide-react";
import { useId } from "react";

import { Badge } from "./components/badge";
import { Button } from "./components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/card";
import { Input } from "./components/input";
import { Skeleton } from "./components/skeleton";
import { Toggle } from "./components/toggle";
import { ToggleGroup, ToggleGroupItem } from "./components/toggle-group";

/** Pictures in the chart colours, so that they follow the theme. */
const pictures = {
  record: `
    radial-gradient(circle closest-side, var(--chart-1) 2.5%, var(--chart-4) 3% 33%, transparent 33.4% 91.5%, var(--chart-2) 92%),
    repeating-radial-gradient(circle closest-side, transparent 0 1.6%, color-mix(in oklab, var(--chart-1) 45%, transparent) 2% 2.4%, transparent 2.8%),
    conic-gradient(in oklab from 12deg, var(--chart-1), var(--chart-3) 8%, var(--chart-1) 18% 50%, var(--chart-3) 58%, var(--chart-1) 68%)`,
  moon: `
    radial-gradient(circle closest-side at 50% 50%, transparent 58%, var(--chart-1) 58.5%, transparent 190%),
    radial-gradient(in oklab circle at 62% 34%, var(--chart-4), var(--chart-3) 18%, var(--chart-2) 32%, var(--chart-1) 48%)`,
  curtain: `
    linear-gradient(transparent, var(--chart-1)),
    repeating-linear-gradient(in oklab 90deg, var(--chart-1) 0, var(--chart-3) 6%, var(--chart-1) 13%, var(--chart-2) 18%, var(--chart-1) 25%)`,
  spotlight: `
    radial-gradient(in oklab ellipse 44% 9% at 50% 88%, var(--chart-3), transparent),
    linear-gradient(in oklab, transparent 30%, var(--chart-1) 96%),
    conic-gradient(in oklab from 154deg at 50% -6%, var(--chart-1), var(--chart-3) 7.2%, var(--chart-1) 14.4%)`,
};

function Picture({ of, className }: { of: keyof typeof pictures; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[3px] ${className}`}
      style={{ background: pictures[of] }}
    />
  );
}

export function BookAShow() {
  const id = useId();
  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
      <Picture of="spotlight" className="aspect-square" />
      <div className="space-y-8">
        <div className="space-y-4">
          <Badge variant="secondary">On sale</Badge>
          <h3 className="text-[clamp(2.25rem,5vw,4rem)] leading-none">The Late Trams</h3>
          <p className="max-w-prose text-pretty text-muted-foreground">
            Friday 14 March at The Alder Room. Doors open at 19:30, and the last song ends before
            the last tram leaves.
          </p>
        </div>
        <div className="space-y-3">
          <p id={`${id}-place`} className="text-sm font-medium">
            Where do you want to be?
          </p>
          <ToggleGroup
            variant="outline"
            defaultValue={["floor"]}
            aria-labelledby={`${id}-place`}
            className="flex-wrap"
          >
            <ToggleGroupItem value="floor">Standing</ToggleGroupItem>
            <ToggleGroupItem value="balcony">Balcony</ToggleGroupItem>
            <ToggleGroupItem value="front">Front row</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="max-w-sm space-y-3">
          <label htmlFor={`${id}-name`} className="block text-sm font-medium">
            Name on the ticket
          </label>
          <Input id={`${id}-name`} autoComplete="off" placeholder="Priya Raman" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="lg">Get tickets</Button>
          <Button size="lg" variant="ghost">
            Listen first
          </Button>
        </div>
      </div>
    </div>
  );
}

const records = [
  { title: "Low Tide, Slow Boat", artist: "Paper Lanterns", picture: "moon", note: "" },
  { title: "Side Street Saints", artist: "The Late Trams", picture: "record", note: "New" },
  { title: "Curtain Call", artist: "Odile Marchetti", picture: "curtain", note: "" },
] as const;

export function BrowseRecords() {
  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          type="search"
          aria-label="Search your records"
          placeholder="Search your records"
          className="sm:w-72"
        />
        <ToggleGroup
          multiple
          variant="outline"
          defaultValue={["soul"]}
          aria-label="Genres of your records"
          className="flex-wrap"
        >
          <ToggleGroupItem value="soul">Soul</ToggleGroupItem>
          <ToggleGroupItem value="jazz">Jazz</ToggleGroupItem>
          <ToggleGroupItem value="folk">Folk</ToggleGroupItem>
        </ToggleGroup>
        <Button variant="secondary" className="sm:ml-auto">
          Add a record
        </Button>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {records.map(({ title, artist, picture, note }) => (
          <li key={title}>
            <Picture of={picture} className="aspect-square" />
            <div className="mt-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-lg leading-6 sm:text-[1.3125rem]">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{artist}</p>
                {note && <Badge className="mt-2">{note}</Badge>}
              </div>
              <Toggle size="sm" aria-label={`Favourite ${title}`} defaultPressed={note !== ""}>
                <Heart />
              </Toggle>
            </div>
          </li>
        ))}
        <li>
          <output className="sr-only">Loading more records</output>
          <Skeleton className="aspect-square rounded-[3px]" />
          <Skeleton className="mt-5 h-5 w-3/4" />
          <Skeleton className="mt-3 h-3.5 w-1/2" />
        </li>
      </ul>
    </div>
  );
}

const dates = [
  { day: "14 March", place: "The Alder Room", left: "On sale", variant: "secondary" },
  { day: "15 March", place: "Harbour Hall, late show", left: "Last 20", variant: "outline" },
  { day: "21 March", place: "The Old Observatory", left: "Sold out", variant: "destructive" },
] as const;

export function TourDates() {
  const id = useId();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <Card>
        <CardHeader>
          <CardTitle>
            <h3>On tour in March</h3>
          </CardTitle>
          <CardDescription>The Late Trams, with a string quartet</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {dates.map(({ day, place, left, variant }) => (
              <li key={day} className="flex items-center gap-3 py-3">
                <div className="mr-auto min-w-0">
                  <p className="text-base font-medium tabular-nums">{day}</p>
                  <p className="text-muted-foreground">{place}</p>
                </div>
                <Badge variant={variant}>{left}</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={left === "Sold out"}
                  aria-label={`Tickets for ${day}`}
                >
                  Tickets
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>
            <h3>Your booking</h3>
          </CardTitle>
          <CardDescription>Two tickets for 15 March, on the balcony</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <label htmlFor={`${id}-email`} className="block font-medium">
            Send them to
          </label>
          <Input
            id={`${id}-email`}
            type="email"
            defaultValue="priya@example"
            aria-invalid
            aria-describedby={`${id}-error`}
          />
          <p id={`${id}-error`} className="text-destructive">
            Add the end of the address, such as example.com.
          </p>
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button>Send the tickets</Button>
          <Button variant="destructive">Cancel booking</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
