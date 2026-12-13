import { FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";

export const SITE_URL = "http://localhost:4310";

export const STORE = {
  name: "Części Kruszwica",
  legalName: "Auto-Maja Rafał Radomski",
  street: "Kwiatowa 27",
  postalCode: "88-153",
  city: "Kruszwica",
  phone: "+48 510 118 851",
  phoneHref: "tel:+48510118851",
  email: "czescikruszwica@gmail.com",
  emailHref: "mailto:czescikruszwica@gmail.com",
  nip: "5561850307",
  url: SITE_URL,
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kwiatowa+27%2C+88-153+Kruszwica",
} as const;

export const OPENING_HOURS = [
  { days: "Poniedziałek–piątek", hours: "8:00–16:00" },
  { days: "Sobota", hours: "8:00–13:00" },
  { days: "Niedziela", hours: "nieczynne" },
] as const;

export const ANNOUNCEMENTS = [
  "Wysyłka 24 h",
  "Gwarancja 12 miesięcy",
  "OEM zweryfikowany",
  "Odbiór w Kruszwicy",
  `Darmowa dostawa od ${FREE_SHIPPING_THRESHOLD} zł`,
] as const;

export function countLabel(count: number) {
  if (count === 1) return "1 oferta";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return `${count} oferty`;
  return `${count} ofert`;
}

export function piecesLabel(count: number) {
  return count === 1 ? "1 część" : `${count} części`;
}
