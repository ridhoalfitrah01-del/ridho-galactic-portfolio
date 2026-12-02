import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  Settings,
  Mail,
  MessageCircle,
  Camera,
  BriefcaseBusiness,
  Code,
  Save,
  RefreshCw,
} from "lucide-react";

type ContactInfo = {
  id: string;
  email: string | null;
  whatsapp: string | null;
  instagram: string | null;
  linkedin: string | null;
  github: string | null;
};

const emptyForm = {
  email: "",
  whatsapp: "",
  instagram: "",
  linkedin: "",
  github: "",
};

export default function SettingsManager() {
  const [form, setForm] = useState(emptyForm);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    setMessage("");
    setErrorMessage("");

    const { data, error } = await supabase
      .from("contact_info")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error) {
      setErrorMessage("Gagal mengambil pengaturan: " + error.message);
    } else if (data) {
      const contact = data as ContactInfo;

      setRecordId(contact.id);
      setForm({
        email: contact.email ?? "",
        whatsapp: contact.whatsapp ?? "",
        instagram: contact.instagram ?? "",
        linkedin: contact.linkedin ?? "",
        github: contact.github ?? "",
      });
    }

    setLoading(false);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const payload = {
      email: form.email.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
      instagram: form.instagram.trim() || null,
      linkedin: form.linkedin.trim() || null,
      github: form.github.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = recordId
      ? await supabase
          .from("contact_info")
          .update(payload)
          .eq("id", recordId)
          .select("id")
          .maybeSingle()
      : await supabase
          .from("contact_info")
          .insert(payload)
          .select("id")
          .single();

    if (error) {
      setErrorMessage("Gagal menyimpan pengaturan: " + error.message);
    } else if (!data) {
      setErrorMessage(
        "Tidak ada data yang diperbarui. Periksa izin akses Supabase."
      );
    } else {
      setRecordId(data.id);
      setMessage("Pengaturan kontak berhasil disimpan.");
    }

    setSaving(false);
  }

  const fields = [
    {
      name: "email",
      label: "Email",
      placeholder: "nama@email.com",
      icon: Mail,
      type: "email",
    },
    {
      name: "whatsapp",
      label: "WhatsApp",
      placeholder: "628123456789",
      icon: MessageCircle,
      type: "tel",
    },
{
  name: "instagram",
  label: "Instagram",
  placeholder: "https://instagram.com/username",
  icon: Camera,
  type: "url",
},
{
  name: "linkedin",
  label: "LinkedIn",
  placeholder: "https://linkedin.com/in/username",
  icon: BriefcaseBusiness,
  type: "url",
},
{
  name: "github",
  label: "GitHub",
  placeholder: "https://github.com/username",
  icon: Code,
  type: "url",
},
  ] as const;

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
            <Settings size={24} />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Pengaturan Kontak</h2>
            <p className="text-sm text-white/50">
              Kelola informasi kontak dan media sosial portofolio.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="rounded-xl border border-white/10 p-3 text-white/70 hover:bg-white/10"
          title="Muat ulang"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-green-400/20 bg-green-400/10 p-4 text-sm text-green-300">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-white/50">
          Memuat pengaturan...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"
        >
          <div>
            <h3 className="text-lg font-semibold">
              Informasi Kontak
            </h3>
            <p className="mt-1 text-sm text-white/45">
              Masukkan alamat kontak dan tautan media sosial yang ingin ditampilkan.
            </p>
          </div>

          {fields.map((field) => {
            const Icon = field.icon;

            return (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-white/70">
                  {field.label}
                </label>

                <div className="relative">
                  <Icon
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />

                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 py-3 pl-12 pr-4 text-white outline-none transition focus:border-cyan-400"
                  />
                </div>
              </div>
            );
          })}

          <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
            <p className="text-sm text-cyan-200">
              Tips: Gunakan URL lengkap dengan https:// untuk tautan media sosial.
              Nomor WhatsApp sebaiknya menggunakan kode negara, misalnya 62.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50 sm:w-auto"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </form>
      )}
    </div>
  );
}

