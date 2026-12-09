import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "@/lib/shipment-operations";

export interface CurrentProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  department_id: string | null;
  organization_id: string | null;
  is_active: boolean;
}

interface CurrentAccess {
  roles: AppRole[];
  profile: CurrentProfile | null;
  departmentName: string | null;
  organizationName: string | null;
  loading: boolean;
  error: string | null;
}

const emptyAccess: CurrentAccess = {
  roles: [],
  profile: null,
  departmentName: null,
  organizationName: null,
  loading: false,
  error: null,
};

export function useCurrentAccess() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [access, setAccess] = useState<CurrentAccess>(emptyAccess);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
      setAuthError(null);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      setSession(data.session);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const userId = session?.user.id;
    if (!userId) {
      setAccess(emptyAccess);
      return () => {
        active = false;
      };
    }

    setAccess({ ...emptyAccess, loading: true });
    void (async () => {
      const [roleResult, profileResult] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", userId),
        supabase
          .from("profiles")
          .select("id, full_name, email, phone, department_id, organization_id, is_active")
          .eq("id", userId)
          .maybeSingle(),
      ]);

      if (roleResult.error) throw roleResult.error;
      if (profileResult.error) throw profileResult.error;

      const profile = profileResult.data;
      const roles = (roleResult.data ?? []).map((item) => item.role);
      const [departmentResult, organizationResult] = await Promise.all([
        profile?.department_id
          ? supabase.from("departments").select("name").eq("id", profile.department_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        profile?.organization_id
          ? supabase.from("organizations").select("name").eq("id", profile.organization_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (departmentResult.error) throw departmentResult.error;
      if (organizationResult.error) throw organizationResult.error;
      if (!active) return;

      setAccess({
        roles,
        profile,
        departmentName: departmentResult.data?.name ?? null,
        organizationName: organizationResult.data?.name ?? null,
        loading: false,
        error: null,
      });
    })().catch((error: unknown) => {
      if (!active) return;
      setAccess({ ...emptyAccess, loading: false, error: error instanceof Error ? error.message : "Unable to load account access." });
    });

    return () => {
      active = false;
    };
  }, [session?.user.id, refreshVersion]);

  return {
    session,
    authLoading,
    authError,
    ...access,
    isStaff: access.roles.some((role) => role !== "customer"),
    refreshProfile: () => setRefreshVersion((version) => version + 1),
  };
}