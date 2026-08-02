const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Maceio",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Maceio",
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Maceio",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso)).replace(", ", " às ");
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatShort(iso: string): string {
  return `${dateFormatter.format(new Date(iso))} ${timeFormatter.format(new Date(iso))}`;
}

export function formatReadingTime(minutes: number): string {
  const safeMinutes = Number.isFinite(minutes)
    ? Math.max(1, Math.ceil(minutes))
    : 1;
  return `${safeMinutes} min de leitura`;
}
