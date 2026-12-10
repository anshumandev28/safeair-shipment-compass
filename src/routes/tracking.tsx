import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Clock3, MapPin, PackageCheck, Plane } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  parsePublicTracking,
  shipmentStatusLabels,
  type PublicTrackingShipment,
} from "@/lib/shipment-operations";

export const Route = createFileRoute("/tracking")({
  head: () => ({
    meta: [
      { title: "Track a Shipment | SAFE AIR CARGO" },
      {
        name: "description",
        content: "Check customer-visible shipment milestones with SAFE AIR CARGO.",
      },
      { property: "og:title", content: "Track a Shipment | SAFE AIR CARGO" },
      {
        property: "og:description",
        content: "Check customer-visible shipment milestones with SAFE AIR CARGO.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackingPage,
});

function formatDate(value: string | null): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function TrackingPage() {
  const [reference, setReference] = useState("");
  const [shipment, setShipment] = useState<PublicTrackingShipment | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function trackShipment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lookupReference = reference.trim();
    if (!lookupReference) {
      setShipment(null);
      setMessage("Enter a shipment reference or airway bill number.");
      return;
    }

    setLoading(true);
    setMessage(null);
    setShipment(null);
    const { data, error } = await supabase.rpc("track_shipment", { _ref: lookupReference });
    setLoading(false);

    if (error) {
      setMessage("Tracking is temporarily unavailable. Please try again.");
      return;
    }

    const result = parsePublicTracking(data);
    if (!result) {
      setMessage("No customer-visible tracking details were found for that reference.");
      return;
    }
    setShipment(result);
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3 text-foreground no-underline">
            <span className="grid size-9 shrink-0 place-items-center rounded-sm bg-primary text-primary-foreground">
              <Plane className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold leading-tight">SAFE AIR CARGO</span>
              <span className="block text-[10px] font-medium uppercase text-muted-foreground">
                Logistics Management System
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Operations
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase text-primary">Shipment tracking</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">Follow your shipment</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            Enter your shipment reference or airway bill number to view the latest shared updates.
          </p>
        </div>

        <form
          className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(event) => void trackShipment(event)}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="tracking-reference">Shipment reference or AWB</Label>
            <Input
              id="tracking-reference"
              autoComplete="off"
              value={reference}
              onChange={(event) => setReference(event.currentTarget.value)}
              placeholder="Enter reference number"
              aria-describedby={message ? "tracking-message" : undefined}
            />
          </div>
          <Button type="submit" className="min-h-10 sm:min-w-36" disabled={loading}>
            {loading ? "Checking…" : "Track shipment"}
            {!loading ? <ArrowRight aria-hidden="true" /> : null}
          </Button>
        </form>

        {message ? (
          <p id="tracking-message" className="mt-4 max-w-2xl text-sm text-destructive" role="alert">
            {message}
          </p>
        ) : null}

        {shipment ? (
          <section className="mt-10 max-w-3xl border-t border-border pt-7" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">Shipment</p>
                <h2 className="mt-1 text-xl font-semibold">{shipment.reference}</h2>
              </div>
              <span className="inline-flex min-h-8 items-center gap-2 rounded-sm bg-secondary px-3 text-sm font-medium text-secondary-foreground">
                <PackageCheck className="size-4" aria-hidden="true" />
                {shipmentStatusLabels[shipment.status]}
              </span>
            </div>

            <div className="mt-6 grid gap-5 border-y border-border py-5 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted-foreground">Route</p>
                  <p className="mt-1 text-sm font-medium">{shipment.origin}</p>
                  <p className="text-sm text-muted-foreground">to {shipment.destination}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pieces</p>
                <p className="mt-1 text-sm font-medium">{shipment.pieces}</p>
              </div>
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-xs text-muted-foreground">Estimated arrival</p>
                  <p className="mt-1 text-sm font-medium">{formatDate(shipment.eta)}</p>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="text-base font-semibold">Shared updates</h3>
              {shipment.events.length ? (
                <ol className="mt-5 grid gap-0">
                  {shipment.events.map((item, index) => (
                    <li
                      key={`${item.at ?? "event"}-${item.title}-${index}`}
                      className="relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3 pb-6 last:pb-0"
                    >
                      {index < shipment.events.length - 1 ? (
                        <span className="absolute left-[0.55rem] top-3 h-full w-px bg-border" aria-hidden="true" />
                      ) : null}
                      <span className="relative mt-1.5 size-3 rounded-full border-2 border-primary bg-background" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[item.location, formatDate(item.at)].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">No shared milestones are available yet.</p>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}