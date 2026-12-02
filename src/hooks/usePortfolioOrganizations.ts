import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type OrganizationItem = {
  id: string;
  name: string;
  position: string | null;
  category: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};

export function usePortfolioOrganizations() {
  const [organizations, setOrganizations] = useState<OrganizationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrganizations() {
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        console.error(
          "Gagal mengambil data organisasi:",
          error.message
        );
      } else {
        setOrganizations((data ?? []) as OrganizationItem[]);
      }

      setLoading(false);
    }

    fetchOrganizations();
  }, []);

  return { organizations, loading };
}

