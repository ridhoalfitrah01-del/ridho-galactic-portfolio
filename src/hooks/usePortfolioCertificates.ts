import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type CertificateItem = {
  id: string;
  title: string;
  issuer: string | null;
  issue_date: string | null;
  image_url: string | null;
  file_url: string | null;
  description: string | null;
};

export function usePortfolioCertificates() {
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCertificates() {
      const { data, error } = await supabase
        .from("certificates")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(
          "Gagal mengambil data sertifikat:",
          error.message
        );
      } else {
        setCertificates((data ?? []) as CertificateItem[]);
      }

      setLoading(false);
    }

    fetchCertificates();
  }, []);

  return { certificates, loading };
}

