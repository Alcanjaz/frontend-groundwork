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
        <CardTitle>Step ladder, 3 m</CardTitle>
        <CardDescription>Lent by Tomasz, 4 minutes away</CardDescription>
        <CardAction>
          <Badge variant="secondary">Available</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>Folds flat and fits in a small car. The top step is for tools only.</CardContent>
      <CardFooter className="gap-2">
        <Button>Reserve</Button>
        <Button variant="ghost">Ask Tomasz</Button>
      </CardFooter>
    </Card>
  );
}

export function Small() {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Collect on Saturday</CardTitle>
        <CardDescription>Between 10:00 and 12:00</CardDescription>
        <CardAction>
          <Button size="icon-sm" variant="ghost" aria-label="Dismiss">
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>Ring the bell at 14 Elm Street.</CardContent>
    </Card>
  );
}

export function LongText() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Professional wet tile cutter with a 600 mm rail and folding stand</CardTitle>
        <CardDescription>
          Lent by Maximiliana Featherstonehaugh-Okonkwo, 25 minutes away by bicycle
        </CardDescription>
        <CardAction>
          <Badge variant="destructive">Overdue</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button variant="destructive">Report it lost</Button>
      </CardFooter>
    </Card>
  );
}
