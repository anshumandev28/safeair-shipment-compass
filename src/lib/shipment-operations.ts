import type { Json, Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];
export type ShipmentStatus = Database["public"]["Enums"]["shipment_status"];

export const shipmentStatuses: ShipmentStatus[] = [
  "booked",
  "cargo_accepted",
  "screened",
  "manifested",
  "handed_over",
  "in_transit",
  "arrived",
  "customs_cleared",
  "out_for_delivery",
  "delivered",
  "invoiced",
  "closed",
  "on_hold",
  "cancelled",
];

export const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  booked: "Booked",
  cargo_accepted: "Cargo accepted",
  screened: "Screened",
  manifested: "Manifested",
  handed_over: "Handed over",
  in_transit: "In transit",
  arrived: "Arrived",
  customs_cleared: "Customs cleared",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  invoiced: "Invoiced",
  closed: "Closed",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

const bookingRoles: AppRole[] = ["booking_executive", "operations_manager"];
const shipmentUpdateRoles: AppRole[] = [
  ...bookingRoles,
  "warehouse",
  "dispatch_manager",
  "finance",
];

export function canCreateShipment(roles: AppRole[]): boolean {
  return roles.some((role) => bookingRoles.includes(role) || role === "administrator" || role === "super_admin");
}

export function canChangeShipmentStatus(roles: AppRole[]): boolean {
  return roles.some((role) => shipmentUpdateRoles.includes(role) || role === "administrator" || role === "super_admin");
}

export interface PublicTrackingEvent {
  title: string;
  status: ShipmentStatus | null;
  location: string | null;
  at: string | null;
}

export interface PublicTrackingShipment {
  reference: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  eta: string | null;
  pieces: number;
  delivered_at: string | null;
  events: PublicTrackingEvent[];
}

function isRecord(value: Json | undefined): value is { [key: string]: Json | undefined } {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isShipmentStatus(value: Json | undefined): value is ShipmentStatus {
  return typeof value === "string" && shipmentStatuses.includes(value as ShipmentStatus);
}

export function parsePublicTracking(value: Json): PublicTrackingShipment | null {
  if (!isRecord(value)) return null;

  const reference = value["reference"];
  const origin = value["origin"];
  const destination = value["destination"];
  const status = value["status"];
  const pieces = value["pieces"];
  if (
    typeof reference !== "string" ||
    typeof origin !== "string" ||
    typeof destination !== "string" ||
    !isShipmentStatus(status) ||
    typeof pieces !== "number"
  ) {
    return null;
  }

  const rawEvents = value["events"];
  const events = Array.isArray(rawEvents)
    ? rawEvents.flatMap((item): PublicTrackingEvent[] => {
        if (!isRecord(item)) return [];
        const title = item["title"];
        const location = item["location"];
        const at = item["at"];
        const eventStatus = item["status"];
        if (typeof title !== "string") return [];
        return [
          {
            title,
            status: isShipmentStatus(eventStatus) ? eventStatus : null,
            location: typeof location === "string" ? location : null,
            at: typeof at === "string" ? at : null,
          },
        ];
      })
    : [];

  const eta = value["eta"];
  const deliveredAt = value["delivered_at"];
  return {
    reference,
    origin,
    destination,
    status,
    eta: typeof eta === "string" ? eta : null,
    pieces,
    delivered_at: typeof deliveredAt === "string" ? deliveredAt : null,
    events,
  };
}