import { Input } from "@workspace/ui/components/input";
import { useEffect, useEffectEvent, useState } from "react";

const delay = 300;

/** A search field that reports what was typed once the typing pauses. */
export function SearchField({
  search,
  onSearch,
}: {
  search: string;
  onSearch: (search: string) => void;
}) {
  const [text, setText] = useState(search);
  const [reported, setReported] = useState(search);
  const [previous, setPrevious] = useState(search);

  // Follow the URL when something else changes it, but not when it catches up with this field:
  // that would undo what was typed in the meantime.
  if (search !== previous) {
    setPrevious(search);
    if (search !== reported) {
      setReported(search);
      setText(search);
    }
  }

  const report = useEffectEvent((next: string) => {
    setReported(next);
    onSearch(next);
  });

  const typed = text.trim();
  useEffect(() => {
    if (typed === reported) return undefined;
    const timer = setTimeout(() => report(typed), delay);
    return () => clearTimeout(timer);
  }, [typed, reported]);

  return (
    <Input
      type="search"
      aria-label="Search bands"
      placeholder="Search bands"
      value={text}
      onChange={(event) => setText(event.target.value)}
      className="h-9 sm:w-64"
    />
  );
}
