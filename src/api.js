// React exposes environment variables to the browser. Only accept a public
// HTTPS database origin, never credentials, query strings or private keys.
function databaseOrigin(raw) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password &&
        !url.search && !url.hash && url.pathname === "/" &&
        /\.(firebaseio\.com|firebasedatabase\.app)$/.test(url.hostname)) {
      return url.origin;
    }
  } catch {
    // An invalid endpoint must not fall back to a live service.
  }
  return null;
}

const database = databaseOrigin(process.env.REACT_APP_FIREBASE_DATABASE_URL);
export const connectedMode = Boolean(database);

export async function loadMeals(signal) {
  if (!database) throw new Error("No database configured");
  const response = await fetch(database + "/meals.json", { signal });
  if (!response.ok) throw new Error("Menu unavailable");
  const records = await response.json();
  return Object.entries(records || {}).flatMap(([id, meal]) => {
    const desc = typeof meal?.desc === "string" && meal.desc.trim();
    const price = Number(meal?.price);
    if (!desc || !Number.isFinite(price) || price <= 0) return [];
    return [{ id, desc, price, img: typeof meal.img === "string" ? meal.img : "" }];
  });
}

export async function requestDelivery(order, signal) {
  if (!database) throw new Error("No database configured");
  const response = await fetch(database + "/orders.json", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  // Only an explicit refusal is safe to retry. Lost replies may already be committed.
  if (response.status >= 400 && response.status < 500 && response.status !== 408) {
    return { status: "refused" };
  }
  if (!response.ok) throw new Error("No confirmation");
  const data = await response.json();
  if (typeof data?.name !== "string" || !data.name.trim()) throw new Error("No order ID");
  return { status: "confirmed", reference: data.name };
}
