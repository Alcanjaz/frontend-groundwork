import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group";

const all = "all";

/** Chooses any number of genres. "All" is on when none is chosen, and clears them when pressed. */
export function GenreFilter({
  genres,
  chosen,
  onChoose,
}: {
  genres: string[];
  chosen: string[];
  onChoose: (genres: string[]) => void;
}) {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      size="lg"
      aria-label="Genres"
      className="flex-wrap"
      value={chosen.length > 0 ? chosen : [all]}
      onValueChange={(next) => {
        const cleared = chosen.length > 0 && next.includes(all);
        onChoose(cleared ? [] : next.filter((genre) => genre !== all));
      }}
    >
      {[all, ...genres].map((genre) => (
        <ToggleGroupItem
          key={genre}
          value={genre}
          // Stronger than the usual pressed colour, which is hard to tell from an unpressed one.
          className="capitalize aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/80"
        >
          {genre}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
