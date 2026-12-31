import { X } from "lucide-react";

import { Badge } from "./badge";
import { Button } from "./button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

export function Default() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Paper Lanterns</CardTitle>
        <CardDescription>Friday 14 March, The Alder Room</CardDescription>
        <CardAction>
          <Badge variant="secondary">On sale</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        The whole of “Low Tide, Slow Boat”, played in order, with a string quartet.
      </CardContent>
      <CardFooter className="gap-2">
        <Button>Get tickets</Button>
        <Button variant="ghost">Listen first</Button>
      </CardFooter>
    </Card>
  );
}

export function Small() {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Doors open at 19:30</CardTitle>
        <CardDescription>The support act starts at 20:00</CardDescription>
        <CardAction>
          <Button size="icon-sm" variant="ghost" aria-label="Dismiss">
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>Show the ticket on your phone at the door.</CardContent>
    </Card>
  );
}

export function LongText() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live at the Old Observatory, the complete recordings, on five records</CardTitle>
        <CardDescription>
          Maximiliana Featherstonehaugh-Okonkwo and the Northern Radio Orchestra
        </CardDescription>
        <CardAction>
          <Badge variant="destructive">Sold out</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button variant="outline">Tell me when it is back</Button>
      </CardFooter>
    </Card>
  );
}
