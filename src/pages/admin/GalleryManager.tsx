import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  Images,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  RefreshCw,
  ExternalLink,
  Upload,
  ImagePlus,
} from "lucide-react";

type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  category: string | null;
  sort_order: number | null;
  created_at: string | null;
};

const emptyForm = {
  title: "",
  description: "",
  image_url: "",
  category: "",
  sort_order: "1",
};

export default function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchGallery();
  }, []);

  async function fetchGallery() {
    setLoading(true);

    const { data, error } = await supabase
      .from("gallery")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil galeri: " + error.message);
    } else {
      setItems((data ?? []) as GalleryItem[]);
    }

    setLoading(false);
  }

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(item: GalleryItem) {
    setForm({
      title: item.title ?? "",
      description: item.description ?? "",
      image_url: item.image_url ?? "",
      category: item.category ?? "",
      sort_order: String(item.sort_order ?? 1),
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

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const filePath = `gallery/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      setMessage("Gagal upload foto: " + error.message);
    } else {
      const { data } = supabase.storage
        .from("portfolio-media")
        .getPublicUrl(filePath);

      setForm((prev) => ({
        ...prev,
        image_url: data.publicUrl,
      }));

      setMessage("Foto galeri berhasil diupload.");
    }

    setUploading(false);
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (!form.title.trim()) {
      setMessage("Judul foto wajib diisi.");
      return;
    }

    if (!form.image_url.trim()) {
      setMessage("Silakan upload foto atau masukkan URL foto.");
      return;
    }

    if (uploading) {
      setMessage("Tunggu sampai proses upload selesai.");
      return;
    }

    const sortOrder = Number(form.sort_order);

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setMessage("Urutan harus berupa angka bulat minimal 0.");
      return;
    }

    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim(),
      category: form.category.trim() || null,
      sort_order: sortOrder,
    };

    const { error } = editingId
      ? await supabase
          .from("gallery")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("gallery")
          .insert(payload);

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      closeForm();
      setMessage("Foto galeri berhasil disimpan.");
      await fetchGallery();
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus foto galeri ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("gallery")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
    } else {
      setMessage("Foto galeri berhasil dihapus.");
      await fetchGallery();
    }
  }

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
            <Images size={24} />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Galeri</h2>
            <p className="text-sm text-white/50">
              Kelola dokumentasi foto dan aktivitas.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchGallery}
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
            Tambah Foto
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-200">
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {editingId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
            </h3>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Judul Foto *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Contoh: Praktikum Fakultas Peternakan"
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-white/70">
                Kategori
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
              >
                <option value="">Pilih kategori</option>
                <option value="Perkuliahan">Perkuliahan</option>
                <option value="Praktikum">Praktikum</option>
                <option value="Organisasi">Organisasi</option>
                <option value="Kepanitiaan">Kepanitiaan</option>
                <option value="Magang">Magang</option>
                <option value="Prestasi">Prestasi</option>
                <option value="Personal">Personal</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Urutan Tampilan
              </label>
              <input
                type="number"
                name="sort_order"
                min="0"
                step="1"
                value={form.sort_order}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <ImagePlus size={18} className="text-cyan-300" />
              <label className="text-sm font-semibold text-white/80">
                Foto Galeri *
              </label>
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/30 bg-cyan-400/5 px-4 py-4 text-sm text-cyan-200 transition hover:bg-cyan-400/10">
              <Upload size={18} />
              {uploading ? "Mengupload foto..." : "Pilih Foto dari HP"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <p className="mt-2 text-xs text-white/40">
              Format gambar, maksimal 5 MB.
            </p>

            <input
              type="url"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              required
              placeholder="Atau masukkan URL foto..."
              className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-cyan-400"
            />

            {form.image_url && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-white/50">
                  Preview foto — seluruh bagian gambar akan terlihat
                </p>
                <img
                  src={form.image_url}
                  alt="Pratinjau galeri"
                  className="h-56 w-full rounded-xl border border-white/10 bg-[#080713] object-contain p-2"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Deskripsi
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Ceritakan kegiatan dalam foto ini..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Menyimpan..." : "Simpan Foto"}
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

      {loading ? (
        <div className="py-12 text-center text-white/50">
          Memuat galeri...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 py-14 text-center">
          <Images
            size={42}
            className="mx-auto mb-4 text-white/30"
          />
          <h3 className="font-semibold">Galeri Masih Kosong</h3>
          <p className="mt-2 text-sm text-white/45">
            Tambahkan foto dokumentasi pertamamu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
            >
              <div className="relative">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-56 w-full border-b border-white/10 bg-[#080713] object-contain p-2"
                  loading="lazy"
                />

                {item.category && (
                  <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-slate-950/80 px-3 py-1 text-xs text-cyan-300 backdrop-blur">
                    {item.category}
                  </span>
                )}
              </div>

              <div className="space-y-3 p-4">
                <div>
                  <h3 className="font-bold">{item.title}</h3>

                  {item.description && (
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-white/55">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <a
                    href={item.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/10"
                  >
                    <ExternalLink size={14} />
                    Lihat Foto
                  </a>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/10"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-2 rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-400/10"
                  >
                    <Trash2 size={14} />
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

