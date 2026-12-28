/**
 * Dataset generator for the "shop" database. generate(0) is the sample every
 * learner sees; other seeds produce hidden datasets with different sizes,
 * prices, NULLs and ties so answers hard-coded to the sample fail.
 */
import { addDays, date, insert, rng, round2, SqlLiteral, syncSequence } from "../../lib/gen";

const FIRST = [
  "Aiko", "Ben", "Chloe", "Diego", "Elena", "Farah", "Gabe", "Hana", "Ivan", "Jia", "Kofi", "Lena", "Mateo", "Nia",
  "Omar", "Priya", "Quinn", "Rosa", "Sam", "Tara", "Umar", "Vera", "Wei", "Ximena", "Yusuf", "Zoe", "Arjun", "Bea",
];
const LAST = [
  "Tanaka", "Okafor", "Martin", "Silva", "Novak", "Haddad", "Kim", "Rossi", "Ivanova", "Chen", "Mensah", "Fischer",
  "Garcia", "Patel", "Nguyen", "Kaur", "Lopez", "Sato", "Walker", "Ali",
];
const PLACES: Record<string, string[]> = {
  USA: ["New York", "Austin", "Seattle"],
  India: ["Mumbai", "Bengaluru", "Delhi"],
  UK: ["London", "Manchester"],
  Germany: ["Berlin", "Munich"],
  Canada: ["Toronto", "Vancouver"],
  Japan: ["Tokyo", "Osaka"],
  Brazil: ["Sao Paulo"],
};

const CATEGORIES: [number, string, number | null][] = [
  [1, "Electronics", null],
  [2, "Books", null],
  [3, "Home", null],
  [4, "Sports", null],
  [5, "Laptops", 1],
  [6, "Audio", 1],
  [7, "Fiction", 2],
  [8, "Kitchen", 3],
];

const PRODUCTS: [string, number, number][] = [
  ["Kata Laptop 14", 5, 999.0],
  ["Kata Laptop 16", 5, 1299.0],
  ["Sensei Ultrabook", 5, 1499.0],
  ["Zen Earbuds", 6, 79.99],
  ["Dojo Headphones", 6, 149.99],
  ["Bamboo Speaker", 6, 59.99],
  ["USB-C Charger", 1, 24.99],
  ["Wireless Mouse", 1, 29.99],
  ["The Silent Kata", 7, 14.99],
  ["Ronin Road", 7, 12.99],
  ["Moonlit Dojo", 7, 14.99],
  ["SQL Basics", 2, 39.99],
  ["Algorithms Illustrated", 2, 49.99],
  ["Matcha Whisk", 8, 19.99],
  ["Cast Iron Pan", 8, 39.99],
  ["Tea Kettle", 8, 34.99],
  ["Floor Cushion", 3, 29.99],
  ["Paper Lantern", 3, 24.99],
  ["Training Gi", 4, 89.99],
  ["Jump Rope", 4, 12.99],
  ["Yoga Mat", 4, 29.99],
];

const COMMENTS = [
  "Exactly as described.",
  "Great value for the price.",
  "Arrived quickly.",
  "Would buy again.",
  "Not what I expected.",
  "Stopped working after a month.",
  "Solid build quality.",
  "A bit pricey but worth it.",
];

const STATUSES = ["delivered", "delivered", "delivered", "delivered", "shipped", "shipped", "pending", "cancelled"] as const;

export function generate(seed: number): string {
  const r = rng(1000 + seed);
  const sizes = seed === 0 ? { customers: 15, products: 16, orders: 36 } : { customers: r.int(11, 20), products: r.int(12, 21), orders: r.int(24, 44) };

  // Customers
  const used = new Set<string>();
  const customers: SqlLiteral[][] = [];
  for (let id = 1; id <= sizes.customers; id++) {
    let name = "";
    do name = `${r.pick(FIRST)} ${r.pick(LAST)}`;
    while (used.has(name));
    used.add(name);
    const country = r.pick(Object.keys(PLACES));
    const city = r.chance(0.12) ? null : r.pick(PLACES[country]);
    const email = `${name.toLowerCase().replace(" ", ".")}@${r.pick(["mail.com", "inbox.dev", "post.io"])}`;
    const signup = addDays("2023-01-01", r.int(0, 700));
    const referredBy = id > 2 && r.chance(0.3) ? r.int(1, id - 1) : null;
    customers.push([id, name, email, city, country, date(signup), referredBy]);
  }

  // Products: a seed-dependent subset with seed-dependent prices (ties kept on purpose)
  const chosen = seed === 0 ? PRODUCTS.slice(0, sizes.products) : r.sample(PRODUCTS, sizes.products);
  const products: SqlLiteral[][] = chosen.map(([name, category, base], i) => {
    const price = seed === 0 || r.chance(0.5) ? base : round2(base + r.pick([-5, 5, 10]));
    const stock = r.chance(0.12) ? 0 : r.int(3, 120);
    return [i + 1, name, category, Math.max(price, 0.99), stock, r.chance(0.1)];
  });
  const priceOf = (pid: number) => products[pid - 1][3] as number;

  // Orders: some customers never order
  const buyers = r.sample(
    customers.map((c) => c[0] as number),
    Math.max(3, Math.floor(sizes.customers * 0.75))
  );
  const orders: SqlLiteral[][] = [];
  const items: SqlLiteral[][] = [];
  for (let id = 1; id <= sizes.orders; id++) {
    const customer = r.pick(buyers);
    const orderDate = addDays("2024-01-05", r.int(0, 540));
    const status = r.pick(STATUSES);
    const shipped = status === "shipped" || status === "delivered" ? date(addDays(orderDate, r.int(1, 5))) : null;
    orders.push([id, customer, date(orderDate), status, shipped]);

    const lines = r.sample(
      products.map((p) => p[0] as number),
      r.int(1, Math.min(4, products.length))
    );
    for (const pid of lines) {
      const quantity = r.chance(0.08) ? 5 : r.int(1, 3);
      const unit = r.chance(0.2) ? round2(priceOf(pid) * 0.9) : priceOf(pid);
      items.push([id, pid, quantity, unit]);
    }
  }

  // Reviews: unique (product, customer) pairs
  const reviews: SqlLiteral[][] = [];
  const seen = new Set<string>();
  const reviewCount = seed === 0 ? 24 : r.int(14, 32);
  for (let id = 1; reviews.length < reviewCount && id < reviewCount * 4; id++) {
    const pid = r.int(1, products.length);
    const cid = r.pick(buyers);
    if (seen.has(`${pid}:${cid}`)) continue;
    seen.add(`${pid}:${cid}`);
    const rating = r.pick([5, 5, 5, 4, 4, 4, 3, 3, 2, 1]);
    const comment = r.chance(0.65) ? r.pick(COMMENTS) : null;
    reviews.push([reviews.length + 1, pid, cid, rating, date(addDays("2024-02-01", r.int(0, 520))), comment]);
  }

  return [
    insert("customers", ["id", "name", "email", "city", "country", "signup_date", "referred_by"], customers),
    syncSequence("customers"),
    insert("categories", ["id", "name", "parent_id"], CATEGORIES),
    syncSequence("categories"),
    insert("products", ["id", "name", "category_id", "price", "stock", "discontinued"], products),
    syncSequence("products"),
    insert("orders", ["id", "customer_id", "order_date", "status", "shipped_date"], orders),
    syncSequence("orders"),
    insert("order_items", ["order_id", "product_id", "quantity", "unit_price"], items),
    insert("reviews", ["id", "product_id", "customer_id", "rating", "review_date", "comment"], reviews),
    syncSequence("reviews"),
  ].join("");
}
