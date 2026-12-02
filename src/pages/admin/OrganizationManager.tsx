import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Save,
  X,
  RefreshCw,
  ExternalLink,
  Upload,
  ImagePlus,
} from "lucide-react";

type Organization = {
  id: string;
  name: string;
  position: string | null;
  category: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number | null;
};

const emptyForm = {
  name: "",
  position: "",
  category: "Organisasi",
  start_date: "",
  end_date: "",
  description: "",
  image_url: "",
  sort_order: "0",
};

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0c0b1b] px-4 py-3 text-sm text-white outline-none transition focus:border-purple-400";

export default function OrganizationManager() {
  const [items, setItems] = useState<Organization[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOrganizations = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("start_date", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setItems((data ?? []) as Organization[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
  };

  // Upload foto dari HP ke Supabase Storage
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar yang valid.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const filePath = `organizations/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setError("Gagal mengunggah gambar: " + uploadError.message);
      setUploading(false);
      event.target.value = "";
      return;
    }

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    setForm((previous) => ({
      ...previous,
      image_url: data.publicUrl,
    }));

    setMessage(
      "Foto berhasil diunggah. Klik Simpan Organisasi untuk menerapkan perubahan."
    );

    setUploading(false);
    event.target.value = "";
  };

  // Simpan atau perbarui organisasi
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      name: form.name.trim(),
      position: form.position.trim() || null,
      category: form.category,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      sort_order: Number(form.sort_order) || 0,
    };

    if (
      payload.start_date &&
      payload.end_date &&
      payload.end_date < payload.start_date
    ) {
      setError("Tanggal selesai tidak boleh sebelum tanggal mulai.");
      setSaving(false);
      return;
    }

    const result = editingId
      ? await supabase
          .from("organizations")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("organizations")
          .insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingId
        ? "Data organisasi berhasil diperbarui."
        : "Organisasi berhasil ditambahkan."
    );

    resetForm();
    setMessage(
      editingId
        ? "Data organisasi berhasil diperbarui."
        : "Organisasi berhasil ditambahkan."
    );

    await loadOrganizations();
    setSaving(false);
  };

  // Masukkan data organisasi ke formulir edit
  const handleEdit = (item: Organization) => {
    setEditingId(item.id);
    setMessage("");
    setError("");

    setForm({
      name: item.name ?? "",
      position: item.position ?? "",
      category: item.category ?? "Organisasi",
      start_date: item.start_date ?? "",
      end_date: item.end_date ?? "",
      description: item.description ?? "",
      image_url: item.image_url ?? "",
      sort_order: item.sort_order?.toString() ?? "0",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Hapus organisasi
  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus data organisasi ini?")) {
      return;
    }

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("organizations")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Data organisasi berhasil dihapus.");
    await loadOrganizations();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs tracking-[0.3em] text-cyan-300">
          ORGANIZATION MANAGEMENT
        </p>

        <h2 className="mt-2 text-3xl font-bold">
          Manajemen <span className="text-purple-400">Organisasi</span>
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Kelola pengalaman organisasi dan kepanitiaan.
        </p>
      </div>

      {/* Form */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
            {editingId ? <Pencil size={21} /> : <Plus size={21} />}
          </div>

          <div>
            <h3 className="font-semibold">
              {editingId ? "Edit Pengalaman" : "Tambah Pengalaman"}
            </h3>

            <p className="text-xs text-gray-500">
              Informasi organisasi dan kepanitiaan
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nama */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Nama organisasi / kepanitiaan *
            </label>

            <input
              className={fieldClass}
              placeholder="Contoh: Himpunan Mahasiswa Peternakan"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />
          </div>

          {/* Posisi dan kategori */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Jabatan / Posisi
              </label>

              <input
                className={fieldClass}
                placeholder="Contoh: Anggota Divisi Humas"
                value={form.position}
                onChange={(e) =>
                  setForm({ ...form, position: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Kategori
              </label>

              <select
                className={fieldClass}
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                <option value="Organisasi">Organisasi</option>
                <option value="Kepanitiaan">Kepanitiaan</option>
                <option value="Komunitas">Komunitas</option>
                <option value="Relawan">Relawan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          {/* Tanggal */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Tanggal mulai
              </label>

              <input
                type="date"
                className={fieldClass}
                value={form.start_date}
                onChange={(e) =>
                  setForm({ ...form, start_date: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Tanggal selesai
              </label>

              <input
                type="date"
                className={fieldClass}
                value={form.end_date}
                onChange={(e) =>
                  setForm({ ...form, end_date: e.target.value })
                }
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Deskripsi pengalaman
            </label>

            <textarea
              rows={4}
              className={fieldClass}
              placeholder="Jelaskan tanggung jawab, kegiatan, dan pengalamanmu..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          {/* Upload foto */}
          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Foto Dokumentasi
            </label>

            {form.image_url ? (
              <div className="mb-4">
                <img
                  src={form.image_url}
                  alt="Preview dokumentasi organisasi"
                  className="h-48 w-full rounded-xl border border-white/10 bg-[#080713] object-contain p-2 sm:w-80"
                />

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
              <div className="mb-4 flex h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] text-gray-500 sm:w-80">
                <ImagePlus size={30} />
                <p className="mt-2 text-xs">Belum ada foto dipilih</p>
              </div>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-500/10 px-5 py-3 text-sm font-medium text-purple-200 transition hover:bg-purple-500/20">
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

            <p className="mt-2 text-xs text-gray-500">
              JPG, PNG, atau WEBP. Maksimal 5 MB.
            </p>
          </div>

          {/* Urutan */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Urutan tampilan
            </label>

            <input
              type="number"
              className={fieldClass}
              value={form.sort_order}
              onChange={(e) =>
                setForm({ ...form, sort_order: e.target.value })
              }
            />
          </div>

          {/* Pesan */}
          {message && (
            <p className="rounded-xl border border-green-400/20 bg-green-400/10 p-3 text-sm text-green-300">
              {message}
            </p>
          )}

          {error && (
            <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {/* Tombol */}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-500 disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Menyimpan..." : "Simpan Organisasi"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
              >
                <X size={17} />
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Daftar organisasi */}
      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">Daftar Organisasi</h3>

            <p className="mt-1 text-xs text-gray-500">
              {items.length} pengalaman tersimpan
            </p>
          </div>

          <button
            onClick={loadOrganizations}
            className="rounded-xl border border-white/10 p-3 text-gray-300 hover:bg-white/5"
            aria-label="Muat ulang"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-400">
            Memuat data organisasi...
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <Users className="mx-auto mb-3 text-purple-400" size={36} />

            <p className="font-semibold">
              Belum ada pengalaman organisasi
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Tambahkan pengalaman organisasi melalui formulir di atas.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-3">
                    <div className="h-fit rounded-xl bg-purple-500/15 p-3 text-purple-300">
                      <Users size={22} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-semibold">{item.name}</h4>

                      {item.position && (
                        <p className="mt-1 text-sm text-gray-300">
                          {item.position}
                        </p>
                      )}

                      {item.category && (
                        <span className="mt-2 inline-block rounded-full bg-purple-400/10 px-3 py-1 text-xs text-purple-300">
                          {item.category}
                        </span>
                      )}

                      <p className="mt-2 text-xs text-cyan-300">
                        {item.start_date || "Tanggal belum diisi"}
                        {" — "}
                        {item.end_date || "Sekarang"}
                      </p>

                      {item.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-500">
                          {item.description}
                        </p>
                      )}

                      {item.image_url && (
                        <a
                          href={item.image_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-xs text-cyan-300 hover:text-cyan-200"
                        >
                          <ExternalLink size={14} />
                          Lihat foto dokumentasi
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex h-10 items-center gap-2 rounded-lg border border-purple-400/20 px-3 text-sm text-purple-300 hover:bg-purple-500/10"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex h-10 items-center gap-2 rounded-lg border border-red-400/20 px-3 text-sm text-red-300 hover:bg-red-500/10"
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
    </div>
  );
}

