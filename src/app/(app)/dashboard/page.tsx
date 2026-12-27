import type { Metadata } from "next";
import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/db";
import { chalans, clients, products, trucks } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

async function getTotals() {
  await requireAdmin();
  const [truckCount, clientCount, chalanCount, productCount] =
    await Promise.all([
      db.$count(trucks),
      db.$count(clients),
      db.$count(chalans),
      db.$count(products),
    ]);

  return [
    { label: "Trucks", href: "/trucks?status=all", value: truckCount },
    { label: "Clients", href: "/clients", value: clientCount },
    { label: "Chalans", href: "/chalans", value: chalanCount },
    { label: "Products", href: "/products", value: productCount },
  ];
}

export default async function DashboardPage() {
  const totals = await getTotals();

  return (
    <div className="space-y-6">
      <h1 className="text-lg md:text-xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {totals.map((total) => (
          <Link key={total.label} href={total.href}>
            <Card>
            <CardHeader>
              <CardDescription>{total.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {total.value.toLocaleString("en")}
              </CardTitle>
            </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
