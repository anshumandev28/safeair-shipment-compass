import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Boxes, CircleUserRound, LogOut, MapPinned, PackageCheck, Plane, Settings2 } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "@/lib/shipment-operations";
import type { CurrentProfile } from "@/hooks/use-current-access";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type OperationsSection = "shipments" | "detail";

interface OperationsShellProps {
  children: ReactNode;
  activeSection: OperationsSection;
  session: Session;
  roles: AppRole[];
  profile: CurrentProfile | null;
  departmentName: string | null;
  organizationName: string | null;
  onProfileSaved: () => void;
}

const roleLabels: Record<AppRole, string> = {
  super_admin: "Super admin",
  administrator: "Administrator",
  operations_manager: "Operations manager",
  booking_executive: "Booking executive",
  warehouse: "Warehouse",
  dispatch_manager: "Dispatch manager",
  finance: "Finance",
  sales: "Sales",
  support: "Support",
  customer: "Customer",
};

function ProfileEditor({
  open,
  onOpenChange,
  session,
  profile,
  departmentName,
  organizationName,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: Session;
  profile: CurrentProfile | null;
  departmentName: string | null;
  organizationName: string | null;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ full_name: fullName || null, phone: phone || null })
      .eq("id", session.user.id);
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onSaved();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Account details</DialogTitle>
          <DialogDescription>Keep your contact details current for shipment operations.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={saveProfile}>
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input id="profile-name" name="fullName" defaultValue={profile?.full_name ?? ""} autoComplete="name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input id="profile-phone" name="phone" defaultValue={profile?.phone ?? ""} autoComplete="tel" />
          </div>
          <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Department</p>
              <p className="mt-1 text-sm text-foreground">{departmentName ?? "Not assigned"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Company</p>
              <p className="mt-1 text-sm text-foreground">{organizationName ?? "Not assigned"}</p>
            </div>
          </div>
          {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save details"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OperationsShell({
  children,
  activeSection,
  session,
  roles,
  profile,
  departmentName,
  organizationName,
  onProfileSaved,
}: OperationsShellProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const roleLabel = roles[0] ? roleLabels[roles[0]] : "Staff account";
  const displayName = profile?.full_name || session.user.email || "Staff member";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="flex min-h-screen flex-col bg-sidebar text-sidebar-foreground">
        <div className="border-b border-sidebar-border px-6 py-6">
          <Link to="/" className="flex items-center gap-3 text-sidebar-foreground no-underline">
            <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground">
              <Plane className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-sm font-bold leading-tight">SAFE AIR CARGO</span>
              <span className="mt-1 block text-[10px] font-medium uppercase leading-tight text-sidebar-foreground/65">Logistics Management System</span>
            </span>
          </Link>
        </div>

        <div className="px-4 pt-6">
          <p className="px-3 text-[10px] font-semibold uppercase text-sidebar-foreground/50">Workspace</p>
          <nav className="mt-2 grid gap-1" aria-label="Main navigation">
            <Link
              to="/"
              className={`flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-medium no-underline transition-colors ${activeSection === "shipments" ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"}`}
            >
              <Boxes className="size-4" aria-hidden="true" />
              Shipments
            </Link>
            <Link
              to="/tracking"
              className="flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-medium text-sidebar-foreground/75 no-underline transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
            >
              <MapPinned className="size-4" aria-hidden="true" />
              Public tracking
              <ArrowUpRight className="ml-auto size-3.5 opacity-60" aria-hidden="true" />
            </Link>
          </nav>
        </div>

        <div className="mt-auto border-t border-sidebar-border p-4">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex w-full items-center gap-3 rounded-sm p-2 text-left transition-colors hover:bg-sidebar-accent/70"
            aria-label="Edit account details"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">{initials || <CircleUserRound className="size-4" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{displayName}</span>
              <span className="block truncate text-xs text-sidebar-foreground/55">{departmentName ?? roleLabel}</span>
            </span>
            <Settings2 className="size-4 shrink-0 text-sidebar-foreground/55" aria-hidden="true" />
          </button>
          <div className="mt-3 flex items-center justify-between gap-3 px-2">
            <span className="truncate text-xs text-sidebar-foreground/50">{roleLabel}</span>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label="Sign out"
              title="Sign out"
              onClick={() => void supabase.auth.signOut()}
            >
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-14 items-center justify-between border-b border-border bg-card px-5 sm:px-8">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <PackageCheck className="size-4 text-primary" aria-hidden="true" />
            Operations <span aria-hidden="true">/</span> Shipments
          </div>
          <span className="hidden text-xs font-medium text-muted-foreground sm:block">Safe Air Cargo · India</span>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>

      <ProfileEditor
        open={profileOpen}
        onOpenChange={setProfileOpen}
        session={session}
        profile={profile}
        departmentName={departmentName}
        organizationName={organizationName}
        onSaved={onProfileSaved}
      />
    </div>
  );
}