import type { Order, ShipmentProvider } from "../types";

const PLATE = "M10 0H30L40 10V30A10 10 0 0 1 30 40H10A10 10 0 0 1 0 30V10A10 10 0 0 1 10 0Z";
const GLYPH =
  "M24.49 32.5L16.37 20.82L12.98 20.82L23.08 7.5L30.41 7.5L21.37 19.42L21.37 16.99L32.16 32.5ZM7.84 32.5L7.84 7.5L14.21 7.5L14.21 32.5Z";

const PROVIDER_LABEL: Record<ShipmentProvider, string> = {
  polkurier: "POLKURIER",
  inpost: "INPOST SHIPX",
  dpd: "DPD",
};

function esc(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function barcode(value: string, x: number, y: number, width: number, height: number) {
  let seed = 0;
  for (const char of value) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  const bars: string[] = [];
  let cursor = x;
  let index = 0;
  while (cursor < x + width - 2) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const barWidth = 1 + (seed % 3);
    const gap = 1 + ((seed >> 4) % 3);
    if (index % 2 === 0) {
      bars.push(`<rect x="${cursor.toFixed(1)}" y="${y}" width="${barWidth}" height="${height}" fill="#0B0E12"/>`);
    }
    cursor += barWidth + gap;
    index += 1;
  }
  return bars.join("");
}

export function buildDemoLabel({
  provider,
  trackingNumber,
  order,
  serviceLabel,
}: {
  provider: ShipmentProvider;
  trackingNumber: string;
  order: Order;
  serviceLabel: string;
}) {
  const recipient = order.shipping.address;
  const width = 700;
  const height = 1000;
  const street = recipient.street;
  const lock = recipient.locker ? `Paczkomat: ${recipient.locker}` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 700 1000">
  <rect width="700" height="1000" fill="#F5F2EA"/>
  <rect width="700" height="170" fill="#0B0E12"/>
  <g transform="translate(36 46) scale(1.7)">
    <path d="${PLATE}" fill="#F5F2EA"/>
    <path d="${GLYPH}" fill="#0B0E12"/>
  </g>
  <text x="140" y="90" font-family="Arial, sans-serif" font-size="18" font-weight="600" fill="#F5F2EA" letter-spacing="3">CZĘŚCI</text>
  <text x="140" y="128" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="#F5F2EA" letter-spacing="-1">KRUSZWICA</text>
  <text x="664" y="82" text-anchor="end" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#FF4D14" letter-spacing="2">ETYKIETA DEMO</text>
  <text x="664" y="108" text-anchor="end" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#F5F2EA">${esc(PROVIDER_LABEL[provider])}</text>
  <text x="664" y="132" text-anchor="end" font-family="Arial, sans-serif" font-size="11" fill="#F5F2EA" opacity=".6">${esc(serviceLabel)}</text>

  <text x="40" y="218" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#5D6672" letter-spacing="2">ODBIORCA</text>
  <text x="40" y="252" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#0B0E12">${esc(order.customer.name)}</text>
  <text x="40" y="282" font-family="Arial, sans-serif" font-size="16" fill="#0B0E12">${esc(street)}</text>
  <text x="40" y="308" font-family="Arial, sans-serif" font-size="16" fill="#0B0E12">${esc(recipient.postalCode)} ${esc(recipient.city)}</text>
  ${lock ? `<text x="40" y="338" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#0B0E12">${esc(lock)}</text>` : ""}
  <text x="40" y="370" font-family="Arial, sans-serif" font-size="12" fill="#5D6672">${esc(order.customer.phone)} · ${esc(order.customer.email)}</text>

  <line x1="40" y1="400" x2="660" y2="400" stroke="#0B0E12" stroke-opacity=".15"/>
  <text x="40" y="436" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#5D6672" letter-spacing="2">NADAWCA</text>
  <text x="40" y="462" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#0B0E12">Części Kruszwica</text>
  <text x="40" y="484" font-family="Arial, sans-serif" font-size="12" fill="#5D6672">ul. Goplańska 18 · 88-150 Kruszwica</text>
  <text x="40" y="504" font-family="Arial, sans-serif" font-size="12" fill="#5D6672">+48 52 351 22 10 · sklep@czesci-kruszwica.pl</text>

  <text x="40" y="555" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#5D6672" letter-spacing="2">ZAMÓWIENIE</text>
  <text x="40" y="585" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#0B0E12">${esc(order.number)}</text>
  <text x="330" y="585" font-family="Arial, sans-serif" font-size="12" fill="#5D6672">${esc(serviceLabel)}</text>

  <g>${barcode(trackingNumber, 40, 640, 620, 130)}</g>
  <text x="40" y="806" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#5D6672" letter-spacing="2">NUMER ŚLEDZENIA</text>
  <text x="40" y="842" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#0B0E12" letter-spacing="1">${esc(trackingNumber)}</text>

  <rect x="40" y="890" width="620" height="64" rx="8" fill="#FF4D14" opacity=".1"/>
  <text x="60" y="920" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="#B83A24">ETYKIETA TESTOWA — NIE DO WYSYŁKI</text>
  <text x="60" y="940" font-family="Arial, sans-serif" font-size="10" fill="#B83A24">Wygenerowana przez Części Kruszwica w trybie demo. Podłącz API przewoźnika, aby otrzymać oficjalną etykietę.</text>
</svg>`;

  return {
    base64: Buffer.from(svg, "utf8").toString("base64"),
    mime: "image/svg+xml",
  };
}
