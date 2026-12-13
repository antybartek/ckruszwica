const base = process.env.BASE_URL ?? "http://127.0.0.1:4310";
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`✗ ${name}\n  ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function json(path, options) {
  const response = await fetch(`${base}${path}`, options);
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

await check("Strona główna odpowiada 200", async () => {
  const response = await fetch(`${base}/`);
  assert(response.status === 200, `status ${response.status}`);
  const html = await response.text();
  assert(html.includes("Części Kruszwica") || html.includes("Kruszwica"), "brak nazwy marki w HTML");
});

await check("Katalog i karta produktu", async () => {
  const catalog = await fetch(`${base}/czesci`);
  assert(catalog.status === 200, `katalog ${catalog.status}`);
  const product = await fetch(`${base}/czesci/reflektor-przedni-lewy-led-5g1941005`);
  assert(product.status === 200, `produkt ${product.status}`);
  const html = await product.text();
  assert(html.includes("5G1941005"), "brak OEM na karcie produktu");
});

await check("Panel odpowiada 200", async () => {
  for (const path of ["/panel", "/panel/produkty", "/panel/produkty/nowy", "/panel/magazyn", "/panel/zamowienia", "/panel/ceny", "/panel/marketing", "/panel/agenci", "/panel/ustawienia"]) {
    const response = await fetch(`${base}${path}`);
    assert(response.status === 200, `${path} → ${response.status}`);
  }
});

await check("DeepSeek status", async () => {
  const { response, body } = await json("/api/ai/status");
  assert(response.ok, `status ${response.status}`);
  assert(typeof body.mode === "string", "brak trybu AI");
  console.log(`  tryb: ${body.mode}, model: ${body.model}`);
});

await check("Analiza produktu po OEM (katalog hit)", async () => {
  const { response, body } = await json("/api/ai/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oem: "5G1941005", vehicle: { make: "Volkswagen", model: "Golf VII", year: "2015" }, notes: "Klosz bez pęknięć", imageCount: 3 }),
  });
  assert(response.ok, `status ${response.status}: ${body.error}`);
  assert(body.analysis?.oemVerified === true, "OEM nie został zweryfikowany dla znanego numeru");
  assert(body.analysis?.category === "reflektory", `kategoria ${body.analysis?.category}`);
  assert(body.analysis?.description?.length > 200, "opis zbyt krótki");
});

await check("Analiza nowego OEM nie potwierdza zgodności", async () => {
  const { response, body } = await json("/api/ai/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ oem: "XYZ-999999", vehicle: { make: "Opel", model: "Astra J" }, imageCount: 1 }),
  });
  assert(response.ok, `status ${response.status}`);
  assert(body.analysis?.oemVerified === false, "nieznany OEM został fałszywie potwierdzony");
});

await check("Zamówienie → rezerwacja → płatność → sprzedaż", async () => {
  await fetch(`${base}/api/demo/reset`, { method: "POST" });
  const created = await json("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: "p_vw000125", qty: 1 }],
      customer: { name: "Test Smok", email: "test@example.com", phone: "+48 600 000 000" },
      shippingMethod: "inpost-locker",
      paymentMethod: "blik",
      address: { street: "ul. Testowa 1", postalCode: "88-150", city: "Kruszwica" },
    }),
  });
  assert(created.response.status === 201, `create ${created.response.status}: ${created.body.error}`);
  const order = created.body.order;
  assert(order.number?.startsWith("CK/"), "brak numeru zamówienia");
  assert(order.status === "new", `status ${order.status}`);

  const soldOut = await json("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: "p_vw000125", qty: 1 }],
      customer: { name: "Drugi Klient", email: "drugi@example.com", phone: "+48 600 000 001" },
      shippingMethod: "inpost-locker",
      paymentMethod: "blik",
      address: { street: "ul. Testowa 2", postalCode: "88-150", city: "Kruszwica" },
    }),
  });
  assert(soldOut.response.status === 409, "druga sztuka nie została zablokowana");

  const paid = await json("/api/payments/mock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: order.id, demo: true, provider: "p24" }),
  });
  assert(paid.response.ok, `payment ${paid.response.status}: ${paid.body.error}`);
  assert(paid.body.order.status === "paid", `status po płatności ${paid.body.order.status}`);

  const products = await json("/api/products");
  const product = products.body.products.find((p) => p.id === "p_vw000125");
  const available = product.units.filter((u) => u.status === "available").length;
  assert(available === 0, `po sprzedaży dostępne=${available}`);
});

await check("Nowy produkt przez API", async () => {
  const { response, body } = await json("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Testowy reflektor",
      shortTitle: "Testowy reflektor",
      category: "reflektory",
      oem: "TEST-12345",
      brand: "Volkswagen",
      conditionGrade: "B",
      price: 399,
      description: "Opis testowy",
      publish: false,
    }),
  });
  assert(response.status === 201, `status ${response.status}: ${body.error}`);
  assert(body.product.sku.startsWith("VW-"), `SKU ${body.product.sku}`);
  assert(body.product.status === "review", "nowy produkt powinien być w weryfikacji");
});

await check("Pricing i marketing", async () => {
  const pricing = await json("/api/ai/pricing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId: "p_bm000410" }),
  });
  assert(pricing.response.ok, `pricing ${pricing.response.status}`);
  assert(pricing.body.analysis.suggestedPrice > 0, "brak sugerowanej ceny");
  assert(pricing.body.analysis.suggestedPrice >= pricing.body.analysis.minPrice, "cena poniżej minimum");

  const marketing = await json("/api/ai/marketing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId: "p_vw000125", channel: "instagram" }),
  });
  assert(marketing.response.ok, `marketing ${marketing.response.status}`);
  assert(marketing.body.post.caption.length > 20, "zbyt krótki caption");
});

await check("Uruchomienie agenta", async () => {
  const { response, body } = await json("/api/agents/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agent: "inventory" }),
  });
  assert(response.ok, `status ${response.status}`);
  assert(body.run.steps.length >= 2, "brak kroków agenta");
});

await fetch(`${base}/api/demo/reset`, { method: "POST" });
console.log(failed === 0 ? "\nWszystkie testy przeszły." : `\n${failed} test(ów) nie przeszło.`);
process.exit(failed === 0 ? 0 : 1);
