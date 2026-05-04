import React from "react";
import { createClient } from "../../lib/supabase/server";

export default async function DestinationsPage() {
  const supabase = await createClient();

  const { data: props, error } = await supabase
    .from("properties")
    .select("city,country")
    .order("city", { ascending: true })
    .limit(200);

  const unique = [] as { city: string; country: string }[];
  if (props) {
    const seen = new Set();
    for (const p of props) {
      const key = `${p.city}||${p.country}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({ city: p.city, country: p.country });
      }
    }
  }

  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Destinations</h1>
      {error ? (
        <p className="text-red-500">Failed to load destinations.</p>
      ) : unique.length === 0 ? (
        <p className="text-muted-foreground">No destinations found.</p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {unique.map((d) => (
            <li key={`${d.city}-${d.country}`} className="p-4 border rounded">
              <div className="font-semibold">{d.city}</div>
              <div className="text-sm text-muted-foreground">{d.country}</div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
