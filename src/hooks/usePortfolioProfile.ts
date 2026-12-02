import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type PortfolioProfile = {
  id?: string;
  full_name: string;
  headline: string;
  bio: string;
  profile_image: string;
  back_image: string;
  about_image: string;
  university: string;
  faculty: string;
  study_program: string;
};

const defaultProfile: PortfolioProfile = {
  full_name: "Ridho Alfitrah",
  headline: "Animal Science Student",
  bio: "Saya mahasiswa Fakultas Peternakan Universitas Andalas yang memiliki ketertarikan pada dunia peternakan, teknologi, desain kreatif, dan pengembangan diri.",
  profile_image: "/images/ridho-profile.jpg",
  back_image: "",
  about_image: "", 
  university: "Universitas Andalas",
  faculty: "Fakultas Peternakan",
  study_program: "S1 Peternakan",
};

export function usePortfolioProfile() {
  const [profile, setProfile] =
    useState<PortfolioProfile>(defaultProfile);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      const { data, error } = await supabase
        .from("portfolio_profile")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil profil:", error.message);
      } else if (data) {
        setProfile({
          ...defaultProfile,
          ...data,
        });
      }

      setLoading(false);
    }

    fetchProfile();
  }, []);

  return { profile, loading };
}

