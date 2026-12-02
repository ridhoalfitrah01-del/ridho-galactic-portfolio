import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  BriefcaseBusiness,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  RefreshCw,
  Upload,
  ImagePlus,
  ExternalLink,
} from "lucide-react";

type Internship = {
  id: string;
  company: string;
  position: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image_url: string | null;
};

const emptyForm = {
  company: "",
  position: "",
  start_date: "",
  end_date: "",
  description: "",
  image_url: "",
};

export default function InternshipManager() {
  const [items, setItems] = useState<Internship[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchInternships();
  }, []);

  async function fetchInternships() {
    setLoading(true);

    const { data, error } = await supabase
      .from("internships")
      .select("*")
      .order("start_date", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil data: " + error.message);
    } else {
      setItems((data ?? []) as Internship[]);
    }

    setLoading(false);
  }

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Upload foto dari HP ke Supabase Storage
  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Pilih file gambar yang valid.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const filePath = `internships/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setMessage("Gagal mengunggah foto: " + uploadError.message);
      setUploading(false);
      e.target.value = "";
      return;
    }

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    setForm((prev) => ({
      ...prev,
      image_url: data.publicUrl,
    }));

    setMessage("Foto berhasil diunggah. Silakan simpan pengalaman magang.");

    setUploading(false);
    e.target.value = "";
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(item: Internship) {
    setForm({
      company: item.company ?? "",
      position: item.position ?? "",
      start_date: item.start_date ?? "",
      end_date: item.end_date ?? "",
      description: item.description ?? "",
      image_url: item.image_url ?? "",
    });

    setEditingId(item.id);
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (!form.company.trim()) {
      setMessage("Nama perusahaan atau tempat magang wajib diisi.");
      return;
    }

    if (
      form.start_date &&
      form.end_date &&
      form.end_date < form.start_date
    ) {
      setMessage("Tanggal selesai tidak boleh sebelum tanggal mulai.");
      return;
    }

    setSaving(true);

    const payload = {
      company: form.company.trim(),
      position: form.position.trim() || null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("internships")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("internships")
          .insert(payload);

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      closeForm();
      setMessage("Data pengalaman magang berhasil disimpan.");
      await fetchInternships();
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus pengalaman magang ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("internships")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
    } else {
      setMessage("Pengalaman magang berhasil dihapus.");
      await fetchInternships();
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "Belum ditentukan";

    return new Date(date + "T00:00:00").toLocaleDateString(
      "id-ID",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                Pengalaman Magang
              </h2>

              <p className="text-sm text-white/50">
                Kelola pengalaman magang dan kerja praktik.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchInternships}
            className="rounded-xl border border-white/10 p-3 text-white/70 hover:bg-white/10"
            title="Muat ulang"
          >
            <RefreshCw size={18} />
          </button>

          <button
            type="button"
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <Plus size={18} />
            Tambah Magang
          </button>
        </div>
      </div>

      {/* Pesan */}
      {message && (
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-200">
          {message}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {editingId
                ? "Edit Pengalaman Magang"
                : "Tambah Pengalaman Magang"}
            </h3>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nama dan posisi */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-white/70">
                Nama Perusahaan / Instansi *
              </label>

              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                required
                placeholder="Contoh: PT. ABC Indonesia"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Posisi / Jabatan
              </label>

              <input
                name="position"
                value={form.position}
                onChange={handleChange}
                placeholder="Contoh: Peserta Magang"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Tanggal Mulai
              </label>

              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Tanggal Selesai
              </label>

              <input
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Deskripsi Pengalaman
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Ceritakan kegiatan, tugas, dan pengalaman selama magang..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          {/* Upload foto */}
          <div>
            <label className="mb-3 block text-sm text-white/70">
              Foto Dokumentasi
            </label>

            {form.image_url ? (
              <div className="mb-4">
                <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#080713] p-2 sm:w-96">
                  <img
                    src={form.image_url}
                    alt="Preview dokumentasi magang"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, image_url: "" })
                  }
                  className="mt-2 text-xs text-red-300 hover:text-red-200"
                >
                  Hapus foto dari formulir
                </button>
              </div>
            ) : (
              <div className="mb-4 flex h-40 w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#080713] text-white/40 sm:w-96">
                <ImagePlus size={32} />
                <p className="mt-2 text-xs">
                  Belum ada foto dipilih
                </p>
              </div>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20">
              <Upload size={17} />

              {uploading ? "Mengunggah..." : "Pilih Foto dari HP"}

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading || saving}
                className="hidden"
              />
            </label>

            <p className="mt-2 text-xs text-white/40">
              JPG, PNG, atau WEBP. Maksimal 5 MB.
            </p>
          </div>

          {/* Tombol */}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Menyimpan..." : "Simpan Pengalaman"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-white/10 px-5 py-3 text-white/70 hover:bg-white/10"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Daftar pengalaman */}
      {loading ? (
        <div className="py-12 text-center text-white/50">
          Memuat pengalaman magang...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 py-14 text-center">
          <BriefcaseBusiness
            size={42}
            className="mx-auto mb-4 text-white/30"
          />

          <h3 className="font-semibold">
            Belum Ada Pengalaman Magang
          </h3>

          <p className="mt-2 text-sm text-white/45">
            Tambahkan pengalaman magang pertamamu.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
            >
              {item.image_url && (
                <div className="flex h-56 w-full items-center justify-center border-b border-white/10 bg-[#080713] p-3">
                  <img
                    src={item.image_url}
                    alt={item.company}
                    className="max-h-full max-w-full object-contain"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="space-y-3 p-5">
                <div>
                  <h3 className="text-lg font-bold">
                    {item.company}
                  </h3>

                  <p className="text-sm text-cyan-300">
                    {item.position || "Posisi tidak dicantumkan"}
                  </p>
                </div>

                <p className="text-xs text-white/50">
                  {formatDate(item.start_date)} — {formatDate(item.end_date)}
                </p>

                {item.description && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-white/65">
                    {item.description}
                  </p>
                )}

                {item.image_url && (
                  <a
                    href={item.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-cyan-300 hover:text-cyan-200"
                  >
                    <ExternalLink size={14} />
                    Lihat foto ukuran penuh
                  </a>
                )}

                <div className="flex gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/10"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-2 rounded-lg border border-red-400/20 px-3 py-2 text-sm text-red-300 hover:bg-red-400/10"
                  >
                    <Trash2 size={15} />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

