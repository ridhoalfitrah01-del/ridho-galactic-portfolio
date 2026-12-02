import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Save, UserRound, Upload, ImagePlus } from "lucide-react";

type ProfileForm = {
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

const initialProfile: ProfileForm = {
  full_name: "Ridho Alfitrah",
  headline: "",
  bio: "",
  profile_image: "",
  back_image: "",
  about_image: "",
  university: "",
  faculty: "",
  study_program: "",
};

export default function ProfileManager() {
  const [profile, setProfile] = useState<ProfileForm>(initialProfile);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      const { data, error } = await supabase
        .from("portfolio_profile")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        setMessage("Gagal mengambil data profil: " + error.message);
      } else if (data) {
        setProfileId(data.id);
        setProfile({
          full_name: data.full_name ?? "",
          headline: data.headline ?? "",
          bio: data.bio ?? "",
          profile_image: data.profile_image ?? "",
          back_image: data.back_image ?? "",
          about_image: data.about_image ?? "",
	  university: data.university ?? "",
          faculty: data.faculty ?? "",
          study_program: data.study_program ?? "",
        });
      }

      setLoading(false);
    };

    loadProfile();
  }, []);

  const handleChange = (
    field: keyof ProfileForm,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
   field: "profile_image" | "back_image" | "about_image"
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Pilih file gambar JPG, PNG, atau WEBP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(field);
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const folder =
  field === "profile_image"
    ? "profile"
    : field === "back_image"
      ? "profile-back"
      : "about";
    const filePath = `${folder}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setMessage("Gagal mengunggah foto: " + uploadError.message);
      setUploading(null);
      event.target.value = "";
      return;
    }

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    setProfile((previous) => ({
      ...previous,
      [field]: data.publicUrl,
    }));

    setMessage(
  field === "profile_image"
    ? "Foto depan Lanyard berhasil diunggah."
    : field === "back_image"
      ? "Foto belakang Lanyard berhasil diunggah."
      : "Foto Tentang Saya berhasil diunggah. Simpan perubahan profil."
);

    setUploading(null);
    event.target.value = "";
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    const result = profileId
      ? await supabase
          .from("portfolio_profile")
          .update(profile)
          .eq("id", profileId)
      : await supabase
          .from("portfolio_profile")
          .insert(profile)
          .select("id")
          .single();

    if (result.error) {
      setMessage("Gagal menyimpan: " + result.error.message);
    } else {
      if (!profileId && result.data) {
        setProfileId(result.data.id);
      }

      setMessage("Profil dan foto Lanyard berhasil disimpan!");
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <p className="py-10 text-center text-purple-300">
        Memuat data profil...
      </p>
    );
  }

  const fields: {
    key: keyof ProfileForm;
    label: string;
    placeholder: string;
  }[] = [
    {
      key: "full_name",
      label: "Nama Lengkap",
      placeholder: "Ridho Alfitrah",
    },
    {
      key: "headline",
      label: "Headline",
      placeholder: "Student • Creator • Dreamer",
    },
    {
      key: "university",
      label: "Universitas",
      placeholder: "Universitas Andalas",
    },
    {
      key: "faculty",
      label: "Fakultas",
      placeholder: "Fakultas Peternakan",
    },
    {
      key: "study_program",
      label: "Program Studi",
      placeholder: "Peternakan",
    },
  ];

  const imageFields = [
  {
    key: "profile_image" as const,
    label: "Foto Depan Lanyard",
    description: "Foto khusus sisi depan kartu Lanyard 3D.",
  },
  {
    key: "back_image" as const,
    label: "Foto Belakang Lanyard",
    description: "Foto khusus sisi belakang kartu Lanyard 3D.",
  },
  {
    key: "about_image" as const,
    label: "Foto Tentang Saya",
    description: "Foto khusus untuk bagian About Me.",
  },
];

  return (
    <section className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-3">
          <UserRound className="text-purple-300" size={25} />
          <h2 className="text-2xl font-bold">Profil Saya</h2>
        </div>
        <p className="text-sm text-gray-400">
          Kelola informasi pribadi, foto Lanyard, dan foto Tentang Saya.
        </p>
      </div>

      <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">

        <div className="grid gap-7 md:grid-cols-2">
          {imageFields.map((item) => (
            <div key={item.key}>
              <label className="mb-2 block text-sm font-semibold text-gray-200">
                {item.label}
              </label>

              <p className="mb-3 text-xs text-gray-500">
                {item.description}
              </p>

              {profile[item.key] ? (
                <img
                  src={profile[item.key]}
                  alt={`Preview ${item.label}`}
                  className="mb-4 h-64 w-full rounded-2xl border border-purple-400/30 bg-[#080713] object-contain p-2"
                />
              ) : (
                <div className="mb-4 flex h-64 w-full items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/20">
                  <div className="text-center">
                    <ImagePlus
                      size={38}
                      className="mx-auto mb-2 text-gray-500"
                    />
                    <p className="text-xs text-gray-500">
                      Belum ada foto
                    </p>
                  </div>
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/10 px-5 py-3 text-sm font-medium text-purple-200 transition hover:bg-purple-500/20">
                <Upload size={17} />
                {uploading === item.key
                  ? "Mengunggah..."
                  : "Pilih Foto dari HP"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    handleImageUpload(event, item.key)
                  }
                  disabled={uploading !== null}
                  className="hidden"
                />
              </label>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-5">
          {fields.map((field) => (
            <div key={field.key} className="mb-5">
              <label className="mb-2 block text-sm text-gray-300">
                {field.label}
              </label>
              <input
                value={profile[field.key]}
                onChange={(event) =>
                  handleChange(field.key, event.target.value)
                }
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/60"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Tentang Saya
          </label>
          <textarea
            rows={5}
            value={profile.bio}
            onChange={(event) =>
              handleChange("bio", event.target.value)
            }
            placeholder="Ceritakan tentang diri kamu..."
            className="w-full resize-y rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/60"
          />
        </div>

        {message && (
          <p className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-3 text-sm text-purple-200">
            {message}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving || uploading !== null}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-4 text-sm font-semibold transition hover:brightness-125 disabled:opacity-50 sm:w-auto"
        >
          <Save size={18} />
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </section>
  );
}

