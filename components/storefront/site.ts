import { FREE_SHIPPING_THRESHOLD } from "@/lib/catalog";

export const SITE_URL = "http://localhost:4310";

export const STORE = {
  name: "Części Kruszwica",
  legalName: "Części Kruszwica",
  street: "ul. Goplańska 18",
  postalCode: "88-150",
  city: "Kruszwica",
  phone: "+48 52 351 22 10",
  phoneHref: "tel:+48523512210",
  email: "sklep@czesci-kruszwica.pl",
  emailHref: "mailto:sklep@czesci-kruszwica.pl",
  nip: "557-123-45-67",
  url: SITE_URL,
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=ul.+Gopla%C5%84ska+18%2C+88-150+Kruszwica",
} as const;

export const OPENING_HOURS = [
  { days: "Poniedziałek–piątek", hours: "8:00–17:00" },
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
