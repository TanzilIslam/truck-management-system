import "server-only";

import { getClients } from "@/server/clients";
import { getProducts } from "@/server/products";

export async function getChalanFormOptions() {
  const [clients, products] = await Promise.all([getClients(), getProducts()]);
  return {
    clients: clients.map((c) => ({ value: c.id, label: c.clientName })),
    products: products.map((p) => ({ value: p.id, label: p.productName })),
  };
}
