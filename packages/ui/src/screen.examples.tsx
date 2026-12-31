import { useId } from "react";

import { Badge } from "./components/badge";
import { Button } from "./components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./components/card";
import { Input } from "./components/input";
import { Skeleton } from "./components/skeleton";
import { ToggleGroup, ToggleGroupItem } from "./components/toggle-group";

export function ReserveATool() {
  const id = useId();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>
            <h3>Cordless drill with two batteries</h3>
          </CardTitle>
          <CardDescription>Lent by Priya, 6 minutes away</CardDescription>
          <CardAction>
            <Badge variant="secondary">Available</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p id={`${id}-length`} className="font-medium">
              How long do you need it?
            </p>
            <ToggleGroup variant="outline" defaultValue={["week"]} aria-labelledby={`${id}-length`}>
              <ToggleGroupItem value="day">Day</ToggleGroupItem>
              <ToggleGroupItem value="weekend">Weekend</ToggleGroupItem>
              <ToggleGroupItem value="week">Week</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="space-y-2">
            <label htmlFor={`${id}-note`} className="block font-medium">
              Note for Priya
            </label>
            <Input id={`${id}-note`} placeholder="I can collect it after 18:00" />
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button>Reserve</Button>
          <Button variant="ghost">Save for later</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h3>Your loans</h3>
          </CardTitle>
          <CardDescription>Bring each tool back clean and dry</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            <li className="flex flex-wrap items-center gap-2 py-3 first:pt-0">
              <span className="mr-auto">Step ladder, 3 m</span>
              <Badge variant="outline">Due Friday</Badge>
              <Button size="sm" variant="outline">
                Extend
              </Button>
            </li>
            <li className="flex flex-wrap items-center gap-2 py-3">
              <span className="mr-auto">Tile cutter</span>
              <Badge variant="destructive">Overdue</Badge>
              <Button size="sm" variant="destructive">
                Report lost
              </Button>
            </li>
          </ul>
          <div className="flex items-center gap-2 border-t pt-3">
            <output className="sr-only">Loading more loans</output>
            <Skeleton className="mr-auto h-4 w-1/3" />
            <Skeleton className="h-7 w-20" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
