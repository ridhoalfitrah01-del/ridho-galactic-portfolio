import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { motion } from "framer-motion";
import { LockKeyhole, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError) {
      setError("Email atau password salah. Silakan coba lagi.");
      setLoading(false);
      return;
    }

    const { data: isAdmin, error: adminError } = await supabase.rpc(
      "is_portfolio_admin"
    );

    if (adminError || !isAdmin) {
      await supabase.auth.signOut();
      setError("Akun ini tidak memiliki akses administrator.");
      setLoading(false);
      return;
    }

    window.location.href = "/admin/dashboard";
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03030b] text-white flex items-center justify-center px-5 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(91,33,182,0.22),transparent_55%)]" />

      <div className="absolute left-10 top-20 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_20px_#67e8f9]" />
      <div className="absolute right-16 top-40 h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_20px_#a78bfa]" />

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-[0_0_80px_rgba(124,58,237,0.12)] backdrop-blur-2xl sm:p-9"
      >
        <div className="mb-8 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/30 bg-purple-500/10 text-purple-300 shadow-[0_0_35px_rgba(168,85,247,0.2)]">
            <ShieldCheck size={32} />
          </div>
        </div>

        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-semibold tracking-[0.35em] text-cyan-300">
            GALACTIC PORTFOLIO
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Admin <span className="text-purple-400">Portal</span>
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Masuk untuk mengelola seluruh konten portofolio.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Administrator
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 transition focus-within:border-purple-400/60">
              <Mail size={18} className="text-purple-300" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@email.com"
                autoComplete="username"
                className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-4 transition focus-within:border-purple-400/60">
              <LockKeyhole size={18} className="text-purple-300" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
                className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 text-sm font-semibold shadow-lg shadow-purple-900/30 transition hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memeriksa akun..." : "Masuk ke Dashboard"}
            {!loading && (
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>
        </form>

        <div className="mt-8 border-t border-white/10 pt-6 text-center">
          <p className="text-xs text-gray-500">
            Restricted Access · Administrator Only
          </p>
        </div>
      </motion.section>
    </main>
  );
}

