import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

export function ChooseOne() {
  return (
    <ToggleGroup defaultValue={["lp"]} aria-label="Format">
      <ToggleGroupItem value="single">Single</ToggleGroupItem>
      <ToggleGroupItem value="lp">LP</ToggleGroupItem>
      <ToggleGroupItem value="box">Box set</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function ChooseSeveral() {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      defaultValue={["soul", "jazz"]}
      aria-label="Genres"
      className="flex-wrap"
    >
      <ToggleGroupItem value="soul">Soul</ToggleGroupItem>
      <ToggleGroupItem value="jazz">Jazz</ToggleGroupItem>
      <ToggleGroupItem value="film">Film and theatre music</ToggleGroupItem>
      <ToggleGroupItem value="field">Field recordings</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Joined() {
  return (
    <ToggleGroup variant="outline" spacing={0} defaultValue={["a"]} aria-label="Side">
      <ToggleGroupItem value="a">Side A</ToggleGroupItem>
      <ToggleGroupItem value="b">Side B</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Vertical() {
  return (
    <ToggleGroup
      variant="outline"
      orientation="vertical"
      spacing={0}
      defaultValue={["soon"]}
      aria-label="Sort shows by"
    >
      <ToggleGroupItem value="soon">Soonest first</ToggleGroupItem>
      <ToggleGroupItem value="near">Nearest first</ToggleGroupItem>
    </ToggleGroup>
  );
}

export function Disabled() {
  return (
    <ToggleGroup disabled defaultValue={["lp"]} aria-label="Format">
      <ToggleGroupItem value="single">Single</ToggleGroupItem>
      <ToggleGroupItem value="lp">LP</ToggleGroupItem>
    </ToggleGroup>
  );
}
