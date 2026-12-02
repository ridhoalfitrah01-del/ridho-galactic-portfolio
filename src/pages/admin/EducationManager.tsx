import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";
import {
  Plus,
  Pencil,
  Trash2,
  GraduationCap,
  X,
  Save,
  RefreshCw,
} from "lucide-react";

type EducationRecord = {
  id: string;
  institution: string;
  faculty: string | null;
  degree: string | null;
  start_year: number | null;
  end_year: number | null;
  description: string | null;
  is_current: boolean | null;
  sort_order: number | null;
  logo_url: string | null;
};

const emptyForm = {
  institution: "",
  faculty: "",
  degree: "",
  start_year: "",
  end_year: "",
  description: "",
  is_current: true,
  sort_order: "0",
  logo_url: "",
};

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0c0b1b] px-4 py-3 text-sm text-white outline-none transition focus:border-purple-400";

export default function EducationManager() {
  const [educationList, setEducationList] = useState<EducationRecord[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const handleLogoUpload = async (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setError("File harus berupa gambar.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Ukuran logo maksimal 5 MB.");
    return;
  }

  setUploadingLogo(true);
  setError("");
  setMessage("");

  const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
  const filePath = `education/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("portfolio-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    setError(uploadError.message);
    setUploadingLogo(false);
    event.target.value = "";
    return;
  }

  const { data } = supabase.storage
    .from("portfolio-media")
    .getPublicUrl(filePath);

  setForm((previous) => ({
    ...previous,
    logo_url: data.publicUrl,
  }));

  setMessage("Logo berhasil diunggah. Jangan lupa simpan data pendidikan.");
  setUploadingLogo(false);
  event.target.value = "";
};

  const loadEducation = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("education")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("start_year", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setEducationList((data ?? []) as EducationRecord[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadEducation();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      institution: form.institution.trim(),
      faculty: form.faculty.trim() || null,
      degree: form.degree.trim() || null,
      start_year: form.start_year
        ? Number(form.start_year)
        : null,
      end_year: form.is_current
        ? null
        : form.end_year
          ? Number(form.end_year)
          : null,
      description: form.description.trim() || null,
      is_current: form.is_current,
      sort_order: Number(form.sort_order) || 0,
      logo_url: form.logo_url.trim() || null,
    };


    const result = editingId
      ? await supabase
          .from("education")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("education")
          .insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(
      editingId
        ? "Pendidikan berhasil diperbarui."
        : "Pendidikan berhasil ditambahkan."
    );

    resetForm();
    await loadEducation();
    setSaving(false);
  };

  const handleEdit = (item: EducationRecord) => {
    setEditingId(item.id);
    setMessage("");
    setError("");

    setForm({
      institution: item.institution ?? "",
      faculty: item.faculty ?? "",
      degree: item.degree ?? "",
      start_year: item.start_year?.toString() ?? "",
      end_year: item.end_year?.toString() ?? "",
      description: item.description ?? "",
      is_current: item.is_current ?? false,
      sort_order: item.sort_order?.toString() ?? "0",
      logo_url: item.logo_url ?? "",   
 });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus riwayat pendidikan ini?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("education")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Riwayat pendidikan berhasil dihapus.");
    await loadEducation();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs tracking-[0.3em] text-cyan-300">
          ACADEMIC MANAGEMENT
        </p>
        <h2 className="mt-2 text-3xl font-bold">
          Manajemen <span className="text-purple-400">Pendidikan</span>
        </h2>
        <p className="mt-2 text-sm text-gray-400">
          Kelola riwayat pendidikan yang akan ditampilkan di portofolio.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300">
            {editingId ? <Pencil size={21} /> : <Plus size={21} />}
          </div>
          <div>
            <h3 className="font-semibold">
              {editingId ? "Edit Pendidikan" : "Tambah Pendidikan"}
            </h3>
            <p className="text-xs text-gray-500">
              Isi informasi riwayat pendidikan
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Nama institusi *
            </label>
            <input
              className={fieldClass}
              placeholder="Contoh: Universitas Andalas"
              value={form.institution}
              onChange={(e) =>
                setForm({ ...form, institution: e.target.value })
              }
              required
            />
          </div>

	          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Logo Institusi
            </label>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {form.logo_url && (
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-white/10 bg-white p-2">
                  <img
                    src={form.logo_url}
                    alt="Preview logo institusi"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="w-full text-sm text-gray-400 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-500/20 file:px-4 file:py-2 file:text-purple-300 hover:file:bg-purple-500/30"
                />

                <p className="mt-2 text-xs text-gray-500">
                  PNG, JPG, atau WEBP. Maksimal 5 MB.
                </p>

                {uploadingLogo && (
                  <p className="mt-2 text-xs text-cyan-300">
                    Mengunggah logo...
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Fakultas
              </label>
              <input
                className={fieldClass}
                placeholder="Contoh: Fakultas Peternakan"
                value={form.faculty}
                onChange={(e) =>
                  setForm({ ...form, faculty: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Jenjang / Program Studi
              </label>
              <input
                className={fieldClass}
                placeholder="Contoh: S1 Peternakan"
                value={form.degree}
                onChange={(e) =>
                  setForm({ ...form, degree: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Tahun mulai
              </label>
              <input
                type="number"
                min="1900"
                max="2100"
                className={fieldClass}
                placeholder="2024"
                value={form.start_year}
                onChange={(e) =>
                  setForm({ ...form, start_year: e.target.value })
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Tahun selesai
              </label>
              <input
                type="number"
                min="1900"
                max="2100"
                className={fieldClass}
                placeholder="2028"
                value={form.end_year}
                disabled={form.is_current}
                onChange={(e) =>
                  setForm({ ...form, end_year: e.target.value })
                }
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.is_current}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_current: e.target.checked,
                  end_year: "",
                })
              }
              className="h-4 w-4 accent-purple-500"
            />
            Pendidikan masih berlangsung
          </label>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Deskripsi
            </label>
            <textarea
              rows={4}
              className={fieldClass}
              placeholder="Ceritakan pengalaman atau informasi pendidikan..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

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
            <p className="mt-1 text-xs text-gray-500">
              Angka lebih kecil ditampilkan lebih dahulu.
            </p>
          </div>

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

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-500 disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Menyimpan..." : "Simpan Pendidikan"}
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

      <div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">Riwayat Pendidikan</h3>
            <p className="mt-1 text-xs text-gray-500">
              {educationList.length} data tersimpan
            </p>
          </div>

          <button
            onClick={loadEducation}
            className="rounded-xl border border-white/10 p-3 text-gray-300 hover:bg-white/5"
            aria-label="Muat ulang"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-400">
            Memuat data pendidikan...
          </p>
        ) : educationList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
            <GraduationCap className="mx-auto mb-3 text-purple-400" size={36} />
            <p className="font-semibold">Belum ada riwayat pendidikan</p>
            <p className="mt-2 text-sm text-gray-500">
              Tambahkan riwayat pendidikan melalui formulir di atas.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {educationList.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-3">
                    <div className="h-fit rounded-xl bg-purple-500/15 p-3 text-purple-300">
                      <GraduationCap size={22} />
                    </div>

                    <div>
                      <h4 className="font-semibold">{item.institution}</h4>
                      {item.faculty && (
                        <p className="mt-1 text-sm text-gray-400">
                          {item.faculty}
                        </p>
                      )}
                      {item.degree && (
                        <p className="mt-1 text-sm text-gray-400">
                          {item.degree}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-cyan-300">
                        {item.start_year ?? "Tahun belum diisi"} –{" "}
                        {item.is_current
                          ? "Sekarang"
                          : item.end_year ?? "Belum ditentukan"}
                      </p>
                      {item.description && (
                        <p className="mt-3 text-sm leading-relaxed text-gray-500">
                          {item.description}
                        </p>
                      )}
                      {item.is_current && (
                        <span className="mt-3 inline-block rounded-full bg-green-400/10 px-3 py-1 text-xs text-green-300">
                          Sedang berlangsung
                        </span>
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

