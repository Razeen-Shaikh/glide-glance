"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";

type Analytics = {
  revenueByDay: { date: string; totalPaise: number }[];
  customerGrowth: { week: string; count: number }[];
  statusCounts: Record<string, number>;
  bestSellers: { name: string; units: number }[];
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void api<Analytics>("/api/admin/analytics")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <div className="h-64 animate-pulse rounded-3xl bg-muted" />;

  const maxRevenue = Math.max(...data.revenueByDay.map((day) => day.totalPaise), 1);
  const maxGrowth = Math.max(...data.customerGrowth.map((week) => week.count), 1);
  const statuses = Object.entries(data.statusCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl font-medium">Analytics</h1>
        <p className="mt-2 text-sm text-muted-foreground">Revenue, orders, and customer growth for the store.</p>
      </div>

      <section>
        <h2 className="font-medium">Revenue, last 14 days</h2>
        <svg role="img" aria-label="Revenue by day in rupees" viewBox="0 0 560 160" className="mt-3 h-40 w-full">
          {data.revenueByDay.map((day, index) => {
            const height = (day.totalPaise / maxRevenue) * 120;
            return (
              <rect key={day.date} x={index * 40 + 8} y={140 - height} width="24" height={height} className="fill-primary" rx="4">
                <title>{`${day.date}: ₹${(day.totalPaise / 100).toFixed(0)}`}</title>
              </rect>
            );
          })}
        </svg>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="font-medium">Order status mix</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {statuses.length === 0 ? <li className="text-muted-foreground">No orders yet.</li> : null}
            {statuses.map(([status, count]) => (
              <li key={status} className="flex justify-between gap-3">
                <span>{status.replaceAll("_", " ")}</span>
                <span>{count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-medium">Best sellers</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {data.bestSellers.length === 0 ? <li className="text-muted-foreground">No sales yet.</li> : null}
            {data.bestSellers.map((product) => (
              <li key={product.name} className="flex justify-between gap-3">
                <span>{product.name}</span>
                <span>{product.units} sold</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="font-medium">Customer growth, last 8 weeks</h2>
        <svg role="img" aria-label="New customers by week" viewBox="0 0 560 160" className="mt-3 h-40 w-full">
          {data.customerGrowth.map((week, index) => {
            const height = (week.count / maxGrowth) * 120;
            return (
              <rect key={week.week} x={index * 70 + 12} y={140 - height} width="44" height={height} className="fill-primary" rx="4">
                <title>{`Week of ${week.week}: ${week.count}`}</title>
              </rect>
            );
          })}
        </svg>
      </section>
    </div>
  );
}
