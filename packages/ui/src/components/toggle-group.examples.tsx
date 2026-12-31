import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

export function ChooseOne() {
  return (
    <ToggleGroup defaultValue={["week"]} aria-label="Length of the loan">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function ChooseSeveral() {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      defaultValue={["garden", "wood"]}
      aria-label="Kinds of tools"
      className="flex-wrap"
    >
      <ToggleGroupItem value="garden">Garden</ToggleGroupItem>
      <ToggleGroupItem value="wood">Woodwork</ToggleGroupItem>
      <ToggleGroupItem value="paint">Painting and decorating</ToggleGroupItem>
      <ToggleGroupItem value="bike">Bicycle repair</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Joined() {
  return (
    <ToggleGroup variant="outline" spacing={0} defaultValue={["list"]} aria-label="View">
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="map">Map</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Vertical() {
  return (
    <ToggleGroup
      variant="outline"
      orientation="vertical"
      spacing={0}
      defaultValue={["near"]}
      aria-label="Sort by"
    >
      <ToggleGroupItem value="near">Nearest first</ToggleGroupItem>
      <ToggleGroupItem value="new">Newest first</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Disabled() {
  return (
    <ToggleGroup disabled defaultValue={["week"]} aria-label="Length of the loan">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
    </ToggleGroup>
  );
}
