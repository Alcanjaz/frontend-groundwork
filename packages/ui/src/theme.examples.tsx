import { groupByColour, type Mode } from "./theme-values";

/**
 * Every colour in theme.css that something is filled or drawn in. A surface has the text that belongs to
 * it, which its name is written in, and `quiet` when the page's other text colours are used on it too.
 */
const colours: { name: string; className: string; text?: string; quiet?: boolean }[] = [
  { name: "background", className: "bg-background", text: "text-foreground", quiet: true },
  { name: "card", className: "bg-card", text: "text-card-foreground", quiet: true },
  { name: "popover", className: "bg-popover", text: "text-popover-foreground" },
  { name: "secondary", className: "bg-secondary", text: "text-secondary-foreground" },
  { name: "muted", className: "bg-muted", text: "text-foreground", quiet: true },
  { name: "accent", className: "bg-accent", text: "text-accent-foreground" },
  { name: "primary", className: "bg-primary", text: "text-primary-foreground" },
  { name: "sidebar", className: "bg-sidebar", text: "text-sidebar-foreground" },
  {
    name: "sidebar-primary",
    className: "bg-sidebar-primary",
    text: "text-sidebar-primary-foreground",
  },
  {
    name: "sidebar-accent",
    className: "bg-sidebar-accent",
    text: "text-sidebar-accent-foreground",
  },
  { name: "border", className: "bg-border" },
  { name: "input", className: "bg-input" },
  { name: "ring", className: "bg-ring" },
  { name: "sidebar-border", className: "bg-sidebar-border" },
  { name: "sidebar-ring", className: "bg-sidebar-ring" },
];

const charts = [
  { name: "chart-1", className: "bg-chart-1" },
  { name: "chart-2", className: "bg-chart-2" },
  { name: "chart-3", className: "bg-chart-3" },
  { name: "chart-4", className: "bg-chart-4" },
  { name: "chart-5", className: "bg-chart-5" },
];

const corners = [
  { name: "sm", className: "rounded-sm" },
  { name: "md", className: "rounded-md" },
  { name: "lg", className: "rounded-lg" },
  { name: "xl", className: "rounded-xl" },
  { name: "2xl", className: "rounded-2xl" },
  { name: "3xl", className: "rounded-3xl" },
  { name: "4xl", className: "rounded-4xl" },
];

/** The chart colours, from dark to light. As wide as what it is in. */
export function Ramp() {
  return (
    <ul className="grid grid-cols-5">
      {charts.map(({ name, className }) => (
        <li key={name} className="text-xs text-muted-foreground sm:text-sm">
          <div className={`mb-3 h-[clamp(9rem,34vw,30rem)] ${className}`} />
          <span className="block px-2 max-sm:text-center sm:px-8">{name}</span>
        </li>
      ))}
    </ul>
  );
}

/** Which colours are the same depends on the mode, so each mode has a palette of its own. */
export function Colours() {
  return (
    <>
      <Palette mode="light" className="dark:hidden" />
      <Palette mode="dark" className="not-dark:hidden" />
    </>
  );
}

function Palette({ mode, className }: { mode: Mode; className: string }) {
  const groups = groupByColour(colours, mode);
  const surfaces = groups.filter(([first]) => first?.text);
  const lines = groups.filter(([first]) => !first?.text);
  return (
    <div className={`space-y-8 ${className}`}>
      <ul className="grid gap-2 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {surfaces.map((names) => (
          <li
            key={names[0]?.name}

            className={`flex min-h-56 flex-col justify-between gap-6 rounded-sm border p-4 text-sm lg:min-h-72 ${names[0]?.className} ${names[0]?.text}`}
          >
            <div className="space-y-1">
              {names.map(({ name, text = "" }) => (
                <p key={name} className={`first:font-heading first:text-lg ${text}`}>
                  {name}
                </p>
              ))}
            </div>
            {names.some(({ quiet }) => quiet) && (
              <div className="space-y-1">
                <p className="text-foreground">foreground</p>
                <p className="text-muted-foreground">muted-foreground</p>
                <p className="text-destructive">destructive</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      <ul className="grid gap-x-2 gap-y-6 sm:auto-cols-fr sm:grid-flow-col">
        {lines.map((names) => (
          <li key={names[0]?.name} className="text-sm">
            <div className={`mb-3 h-0.5 ${names[0]?.className}`} />
            {names.map(({ name }) => name).join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Type() {
  return (
    <div className="space-y-8">
      <p className="font-heading text-[clamp(2.25rem,7vw,5.75rem)] leading-none">
        The needle drops at nine
      </p>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
        <div className="space-y-4">
          <p className="font-heading text-2xl">Ten songs for the last train home</p>
          <p className="font-heading text-lg">Recorded in one night, in one room</p>
        </div>
        <div className="space-y-4">
          <p className="max-w-prose text-base text-pretty">
            Nobody had booked the room for the night, so they stayed. By morning there were ten
            songs on tape and one broken string, and you can hear it break in the middle of side B.
          </p>
          <p className="text-sm text-muted-foreground">Pressed on 14 March, 500 copies</p>
          <p className="text-xs">12 tracks, 41 minutes</p>
          <p className="font-mono text-sm">LP-2048</p>
        </div>
      </div>
    </div>
  );
}

export function Corners() {
  return (
    <ul className="grid grid-cols-4 gap-4 sm:grid-cols-7">
      {corners.map(({ name, className }) => (
        <li key={name} className="text-sm">
          <div className={`mb-2 aspect-square border bg-muted ${className}`} />
          {name}
        </li>
      ))}
    </ul>
  );
}
