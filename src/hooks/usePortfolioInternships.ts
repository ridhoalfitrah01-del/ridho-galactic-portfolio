import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type InternshipItem = {
  id: string;
  company: string;
  position: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image_url: string | null;
};

export function usePortfolioInternships() {
  const [internships, setInternships] = useState<InternshipItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInternships() {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(
          "Gagal mengambil data magang:",
          error.message
        );
      } else {
        setInternships((data ?? []) as InternshipItem[]);
      }

      setLoading(false);
    }

    fetchInternships();
  }, []);

  return { internships, loading };
}

