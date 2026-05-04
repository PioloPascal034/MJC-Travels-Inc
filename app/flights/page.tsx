import React from "react";
import { createClient } from "../../lib/supabase/server";

export default async function FlightsPage() {
  const supabase = await createClient();

  const { data: flights, error } = await supabase
    .from("flights")
    .select("id,airline,flight_number,departure_city,arrival_city,departure_time,arrival_time,price,currency")
    .order("departure_time", { ascending: true })
    .limit(50);

  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Flights</h1>
      {error ? (
        <p className="text-red-500">Failed to load flights.</p>
      ) : !flights || flights.length === 0 ? (
        <p className="text-muted-foreground">No flights found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {flights.map((f: any) => (
            <article key={f.id} className="p-4 border rounded">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-semibold">{f.airline} — {f.flight_number}</div>
                  <div className="text-sm text-muted-foreground">{f.departure_city} → {f.arrival_city}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{f.price} {f.currency}</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                {new Date(f.departure_time).toLocaleString()} — {new Date(f.arrival_time).toLocaleString()}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
