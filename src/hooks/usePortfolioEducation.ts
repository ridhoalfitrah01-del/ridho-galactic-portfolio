import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type EducationItem = {
  id: string;
  institution: string;
  faculty: string | null;
  degree: string | null;
  start_year: number | null;
  end_year: number | null;
  description: string | null;
  logo_url: string | null;
  is_current: boolean;
  sort_order: number;
};

export function usePortfolioEducation() {
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEducation() {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        console.error(
          "Gagal mengambil data pendidikan:",
          error.message
        );
      } else {
        setEducation((data ?? []) as EducationItem[]);
      }

      setLoading(false);
    }

    fetchEducation();
  }, []);

  return { education, loading };
}

