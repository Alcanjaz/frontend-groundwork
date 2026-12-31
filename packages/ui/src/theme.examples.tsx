// Every colour in globals.css, with the text that is used on it.
const surfaces = [
  { name: "background", className: "bg-background text-foreground" },
  { name: "card", className: "bg-card text-card-foreground" },
  { name: "popover", className: "bg-popover text-popover-foreground" },
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "muted", className: "bg-muted text-foreground" },
  { name: "accent", className: "bg-accent text-accent-foreground" },
  { name: "sidebar", className: "bg-sidebar text-sidebar-foreground" },
  { name: "sidebar-primary", className: "bg-sidebar-primary text-sidebar-primary-foreground" },
  { name: "sidebar-accent", className: "bg-sidebar-accent text-sidebar-accent-foreground" },
];

const textSurfaces = [
  { name: "background", className: "bg-background" },
  { name: "card", className: "bg-card" },
  { name: "muted", className: "bg-muted" },
];

const lines = [
  { name: "border", className: "border-border" },
  { name: "input", className: "border-input" },
  { name: "ring", className: "border-ring" },
  { name: "sidebar-border", className: "border-sidebar-border" },
  { name: "sidebar-ring", className: "border-sidebar-ring" },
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

export function Colours() {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {surfaces.map(({ name, className }) => (
        <li key={name} className={`flex h-20 items-end rounded-lg border p-3 text-sm ${className}`}>
          {name}
        </li>
      ))}
    </ul>
  );
}

export function ColouredText() {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {textSurfaces.map(({ name, className }) => (
        <li key={name} className={`rounded-lg border p-3 text-sm ${className}`}>
          <p>foreground on {name}</p>
          <p className="text-muted-foreground">muted-foreground on {name}</p>
          <p className="text-destructive">destructive on {name}</p>
        </li>
      ))}
    </ul>
  );
}

export function Lines() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      {lines.map(({ name, className }) => (
        <li key={name} className={`border-t-2 pt-2 text-sm ${className}`}>
          {name}
        </li>
      ))}
    </ul>
  );
}

export function Charts() {
  return (
    <ul className="grid grid-cols-5 gap-2">
      {charts.map(({ name, className }) => (
        <li key={name} className="text-sm">
          <div className={`mb-2 h-10 rounded-lg ${className}`} />
          {name}
        </li>
      ))}
    </ul>
  );
}

export function Type() {
  return (
    <div className="space-y-4">
      <p className="font-heading text-2xl font-semibold tracking-tight text-balance">
        Borrow a tool from someone on your street
      </p>
      <p className="font-heading text-lg font-medium">Collect it from Elm Street on Saturday</p>
      <p className="max-w-prose text-base text-pretty">
        Members lend each other tools they rarely use. Pick a day, collect the tool from its owner,
        and bring it back clean. Most loans last a week, and you can extend one if nobody else is
        waiting for it.
      </p>
      <p className="text-sm text-muted-foreground">Last returned on 14 March by Priya</p>
      <p className="text-xs">12 tools within a 10 minute walk</p>
      <p className="font-mono text-sm">LOAN-2048</p>
    </div>
  );
}

export function Corners() {
  return (
    <ul className="flex flex-wrap gap-4">
      {corners.map(({ name, className }) => (
        <li key={name} className="text-center text-sm">
          <div className={`mb-2 size-16 border bg-muted ${className}`} />
          {name}
        </li>
      ))}
    </ul>
  );
}
