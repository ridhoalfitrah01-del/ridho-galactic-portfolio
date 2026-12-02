import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type ContactItem = {
  id: string;
  email: string | null;
  whatsapp: string | null;
  instagram: string | null;
  linkedin: string | null;
  github: string | null;
};

export function usePortfolioContact() {
  const [contact, setContact] = useState<ContactItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContact() {
      const { data, error } = await supabase
        .from("contact_info")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error(
          "Gagal mengambil informasi kontak:",
          error.message
        );
      } else {
        setContact(data as ContactItem | null);
      }

      setLoading(false);
    }

    fetchContact();
  }, []);

  return { contact, loading };
}

