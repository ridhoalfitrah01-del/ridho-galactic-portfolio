import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  category: string | null;
  sort_order: number;
};

export function usePortfolioGallery() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGallery() {
      const { data, error } = await supabase
        .from("gallery")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        console.error(
          "Gagal mengambil data galeri:",
          error.message
        );
      } else {
        setGallery((data ?? []) as GalleryItem[]);
      }

      setLoading(false);
    }

    fetchGallery();
  }, []);

  return { gallery, loading };
}

