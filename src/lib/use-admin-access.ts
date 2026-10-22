import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

/** Shared admin-role check so every admin screen handles Supabase errors alike. */
export function useAdminAccess() {
  const { user } = useAuth();

  const roleQuery = useQuery({
    queryKey: ["admin-role", user?.id],
    enabled: !!user,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      if (!user) return false;

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (error) throw error;
      return !!data;
    },
  });

  return {
    user,
    isAdmin: roleQuery.data === true,
    isLoading: !!user && roleQuery.isLoading,
    isError: roleQuery.isError,
    error: roleQuery.error,
  };
}
