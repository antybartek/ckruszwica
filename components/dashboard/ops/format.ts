const MONTHS = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const MONTHS_LONG = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];
const WEEKDAYS = ["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."];

/**
 * Panel operuje na czasie warszawskim. Formatowanie jest celowo deterministyczne
 * (bez domyślnej strefy serwera i przeglądarki), żeby SSR i hydracja dały ten sam tekst.
 */
const dateTimeFormat = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const timeFormat = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function warsawParts(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const parts = dateTimeFormat.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: get("day"),
    month: get("month"),
    year: get("year"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

export function formatDateTime(value: string | Date) {
  const p = warsawParts(value);
  return `${p.day}.${p.month}.${p.year}, ${p.hour}:${p.minute}`;
}

export function formatDate(value: string | Date) {
  const p = warsawParts(value);
  const monthIndex = Number(p.month) - 1;
  return `${Number(p.day)} ${MONTHS[monthIndex] ?? p.month} ${p.year}`;
}

export function formatDateLong(value: string | Date) {
  const p = warsawParts(value);
  const monthIndex = Number(p.month) - 1;
  return `${Number(p.day)} ${MONTHS_LONG[monthIndex] ?? p.month} ${p.year}`;
}

export function formatTime(value: string | Date) {
  return timeFormat.format(typeof value === "string" ? new Date(value) : value);
}

export function warsawDayKey(value: string | Date) {
  const p = warsawParts(value);
  return `${p.year}-${p.month}-${p.day}`;
}

export function formatWeekday(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const label = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", weekday: "short" }).format(date);
  return label.replace(".", "");
}

export function weekdayShort(index: number) {
  return WEEKDAYS[index] ?? "";
}

export function number(value: number, decimals = 0) {
  const fixed = value.toFixed(decimals);
  const [integer, fraction] = fixed.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return fraction ? `${grouped},${fraction}` : grouped;
}

export function money(value: number, decimals = false) {
  return `${number(value, decimals ? 2 : 0)} zł`;
}

export function percent(value: number, decimals = 0) {
  return `${number(value, decimals)}%`;
}

export function minutesSince(value: string | Date, now = Date.now()) {
  const date = typeof value === "string" ? new Date(value) : value;
  return Math.max(0, Math.round((now - date.getTime()) / 60_000));
}

export function durationLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} godz. ${rest} min` : `${hours} godz.`;
}

export function countdownLabel(msLeft: number) {
  const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
