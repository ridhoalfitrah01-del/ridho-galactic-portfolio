import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  Award,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  RefreshCw,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Upload,
  ImagePlus,
} from "lucide-react";

type Certificate = {
  id: string;
  title: string;
  issuer: string | null;
  issue_date: string | null;
  image_url: string | null;
  file_url: string | null;
  description: string | null;
};

const emptyForm = {
  title: "",
  issuer: "",
  issue_date: "",
  image_url: "",
  file_url: "",
  description: "",
};

export default function CertificateManager() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCertificates();
  }, []);

  async function fetchCertificates() {
    setLoading(true);

    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil data: " + error.message);
    } else {
      setItems((data ?? []) as Certificate[]);
    }

    setLoading(false);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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

  function openEditForm(item: Certificate) {
    setForm({
      title: item.title ?? "",
      issuer: item.issuer ?? "",
      issue_date: item.issue_date ?? "",
      image_url: item.image_url ?? "",
      file_url: item.file_url ?? "",
      description: item.description ?? "",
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

    setUploadingImage(true);
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const filePath = `certificates/images/${Date.now()}-${safeName}`;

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

      setMessage("Foto sertifikat berhasil diupload.");
    }

    setUploadingImage(false);
  }

  async function handlePdfUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("File harus berformat PDF.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Ukuran PDF maksimal 10 MB.");
      return;
    }

    setUploadingPdf(true);
    setMessage("");

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const filePath = `certificates/files/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        contentType: "application/pdf",
        upsert: false,
      });

    if (error) {
      setMessage("Gagal upload PDF: " + error.message);
    } else {
      const { data } = supabase.storage
        .from("portfolio-media")
        .getPublicUrl(filePath);

      setForm((prev) => ({
        ...prev,
        file_url: data.publicUrl,
      }));

      setMessage("File PDF berhasil diupload.");
    }

    setUploadingPdf(false);
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (!form.title.trim()) {
      setMessage("Judul sertifikat wajib diisi.");
      return;
    }

    if (uploadingImage || uploadingPdf) {
      setMessage("Tunggu sampai proses upload selesai.");
      return;
    }

    setSaving(true);

    const payload = {
      title: form.title.trim(),
      issuer: form.issuer.trim() || null,
      issue_date: form.issue_date || null,
      image_url: form.image_url.trim() || null,
      file_url: form.file_url.trim() || null,
      description: form.description.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("certificates")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("certificates")
          .insert(payload);

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      closeForm();
      setMessage("Sertifikat berhasil disimpan.");
      await fetchCertificates();
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus sertifikat ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
    } else {
      setMessage("Sertifikat berhasil dihapus.");
      await fetchCertificates();
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "Tanggal tidak dicantumkan";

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-purple-400/10 p-3 text-purple-300">
            <Award size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Sertifikat</h2>
            <p className="text-sm text-white/50">
              Kelola sertifikat, pelatihan, seminar, dan penghargaan.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchCertificates}
            className="rounded-xl border border-white/10 p-3 text-white/70 hover:bg-white/10"
            title="Muat ulang"
          >
            <RefreshCw size={18} />
          </button>

          <button
            type="button"
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-xl bg-purple-500 px-4 py-3 font-semibold text-white transition hover:bg-purple-400"
          >
            <Plus size={18} />
            Tambah Sertifikat
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-purple-400/20 bg-purple-400/10 p-4 text-sm text-purple-200">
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
              {editingId ? "Edit Sertifikat" : "Tambah Sertifikat"}
            </h3>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-white/60 hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-white/70">
                Judul Sertifikat *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Contoh: Sertifikat Peserta Seminar Nasional"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Penerbit / Penyelenggara
              </label>
              <input
                name="issuer"
                value={form.issuer}
                onChange={handleChange}
                placeholder="Contoh: Universitas Andalas"
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Tanggal Terbit
              </label>
              <input
                type="date"
                name="issue_date"
                value={form.issue_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-purple-400"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-white/10 bg-slate-950/50 p-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <ImagePlus size={18} className="text-purple-300" />
                <label className="text-sm font-semibold text-white/80">
                  Foto Sertifikat
                </label>
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-purple-400/30 bg-purple-400/5 px-4 py-4 text-sm text-purple-200 transition hover:bg-purple-400/10">
                <Upload size={18} />
                {uploadingImage ? "Mengupload foto..." : "Pilih Foto dari HP"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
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
                placeholder="Atau masukkan URL foto..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-purple-400"
              />

              {form.image_url && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-white/50">
                    Preview foto — seluruh bagian gambar akan terlihat
                  </p>
                  <img
                    src={form.image_url}
                    alt="Preview sertifikat"
                    className="h-52 w-full rounded-xl border border-white/10 bg-[#080713] object-contain p-2 sm:w-96"
                  />
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="mb-2 flex items-center gap-2">
                <FileText size={18} className="text-purple-300" />
                <label className="text-sm font-semibold text-white/80">
                  File Sertifikat PDF
                </label>
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-purple-400/30 bg-purple-400/5 px-4 py-4 text-sm text-purple-200 transition hover:bg-purple-400/10">
                <Upload size={18} />
                {uploadingPdf ? "Mengupload PDF..." : "Pilih PDF dari HP"}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfUpload}
                  disabled={uploadingPdf}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-xs text-white/40">
                Hanya PDF, maksimal 10 MB.
              </p>

              <input
                type="url"
                name="file_url"
                value={form.file_url}
                onChange={handleChange}
                placeholder="Atau masukkan URL PDF..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-purple-400"
              />

              {form.file_url && (
                <a
                  href={form.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-purple-400/20 px-3 py-2 text-sm text-purple-300 hover:bg-purple-400/10"
                >
                  <FileText size={16} />
                  Lihat PDF yang dipilih
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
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
              placeholder="Jelaskan kegiatan atau pencapaian yang berkaitan dengan sertifikat ini..."
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-purple-400"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploadingImage || uploadingPdf}
              className="flex items-center gap-2 rounded-xl bg-purple-500 px-5 py-3 font-semibold text-white hover:bg-purple-400 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Menyimpan..." : "Simpan Sertifikat"}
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
          Memuat sertifikat...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 py-14 text-center">
          <Award
            size={42}
            className="mx-auto mb-4 text-white/30"
          />
          <h3 className="font-semibold">Belum Ada Sertifikat</h3>
          <p className="mt-2 text-sm text-white/45">
            Tambahkan sertifikat pertamamu.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-52 w-full border-b border-white/10 bg-[#080713] object-contain p-2"
                />
              ) : (
                <div className="flex h-36 items-center justify-center bg-purple-400/5">
                  <ImageIcon size={40} className="text-white/20" />
                </div>
              )}

              <div className="space-y-3 p-5">
                <div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="text-sm text-purple-300">
                    {item.issuer || "Penerbit tidak dicantumkan"}
                  </p>
                </div>

                <p className="text-xs text-white/50">
                  {formatDate(item.issue_date)}
                </p>

                {item.description && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-white/65">
                    {item.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {item.file_url && (
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg border border-purple-400/20 px-3 py-2 text-sm text-purple-300 hover:bg-purple-400/10"
                    >
                      <FileText size={15} />
                      Lihat File
                      <ExternalLink size={13} />
                    </a>
                  )}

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

