import { Artwork } from "./artwork";
import type { Band } from "./bands";
import { advance, type Picture } from "./paint";
import { curtain, scallops, silk, sphere, spotlights, type Variation, vinyl } from "./pictures";

const kinds = [silk, vinyl, sphere, curtain, scallops, spotlights];

const pictures = new Map<string, Picture>();

/** The square cover of a band's album. The band alone decides what is on it, so it never changes. */
export function Cover({ band }: { band: Band }) {
  return (
    <Artwork
      name={`${band.id} ${band.album}`}
      picture={pictureFor(band)}
      brightest={0.8}
      className="aspect-square rounded-[3px]"
    />
  );
}

/** The kind follows from the band's number, so that neighbours differ, and the rest from the album. */
function pictureFor({ id, album }: Band) {
  const name = `${id} ${album}`;
  const known = pictures.get(name);
  if (known) return known;
  const kind = kinds[(Number.parseInt(id, 10) - 1) % kinds.length] ?? silk;
  const picture = kind(variationOf(album));
  pictures.set(name, picture);
  return picture;
}

function variationOf(text: string): Variation {
  let state = 0;
  for (const character of text) state = advance(state ^ (character.codePointAt(0) ?? 0));
  const next = () => {
    state = advance(state);
    return state / 2 ** 32;
  };
  return [next(), next(), next(), next()];
}
