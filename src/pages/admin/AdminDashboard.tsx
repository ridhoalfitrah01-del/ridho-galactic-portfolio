import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  UserRound,
  GraduationCap,
  Users,
  BriefcaseBusiness,
  Award,
  Images,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import ProfileManager from "./ProfileManager";
import EducationManager from "./EducationManager";
import OrganizationManager from "./OrganizationManager";
import InternshipManager from "./InternshipManager";
import CertificateManager from "./CertificateManager";
import GalleryManager from "./GalleryManager";
import SettingsManager from "./SettingsManager";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Profil Saya", icon: UserRound },
  { label: "Pendidikan", icon: GraduationCap },
  { label: "Organisasi", icon: Users },
  { label: "Pengalaman Magang", icon: BriefcaseBusiness },
  { label: "Sertifikat", icon: Award },
  { label: "Galeri", icon: Images },
  { label: "Pengaturan", icon: Settings },
];

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      const { data: sessionData } = await supabase.auth.getSession();

      if (!sessionData.session) {
        window.location.replace("/admin");
        return;
      }

      const { data, error } = await supabase.rpc(
        "is_portfolio_admin"
      );

      if (!active) return;

      if (error || !data) {
        await supabase.auth.signOut();
        window.location.replace("/admin");
        return;
      }

      setAuthorized(true);
      setLoading(false);
    };

    checkAdmin();

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/admin");
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#03030b] text-purple-300">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-purple-400/20 border-t-purple-400" />
          <p className="text-sm tracking-widest">
            VERIFYING ADMIN ACCESS
          </p>
        </div>
      </main>
    );
  }

  if (!authorized) return null;

  return (
    <main className="min-h-screen bg-[#03030b] text-white">
      <div className="flex min-h-screen flex-col md:flex-row">

        {/* SIDEBAR */}
       <aside className="w-full shrink-0 border-b border-white/10 bg-[#080715] p-6 md:w-64 md:border-b-0 md:border-r">
          <div className="mb-6 flex items-center justify-between md:mb-12">
  <div>
    <h1 className="text-xl font-black tracking-widest">
      RIDHO<span className="text-purple-400">.</span>
    </h1>
    <p className="mt-2 text-[10px] tracking-[0.25em] text-cyan-300">
      GALACTIC ADMIN
    </p>
  </div>

  <button
    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
    className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/10 text-2xl text-purple-300 md:hidden"
    aria-label="Toggle menu"
  >
    {isMobileMenuOpen ? "✕" : "☰"}
  </button>
</div>
	<div className={`${isMobileMenuOpen ? "block" : "hidden"} md:block`}>

          <p className="mb-4 text-[10px] tracking-widest text-gray-500">
            MANAGEMENT
          </p>

          <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
               <button
  key={item.label}
  onClick={() => {
  setActiveMenu(item.label);
  setIsMobileMenuOpen(false);
}}
                 className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
  activeMenu === item.label
    ? "border border-purple-400/20 bg-purple-500/15 text-purple-200"
    : "text-gray-400 hover:bg-white/5"
}`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="mt-12 flex w-full items-center gap-3 rounded-xl border border-red-400/20 px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Keluar
          </button>
	</div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-12">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs tracking-[0.3em] text-cyan-300">
                CONTROL CENTER
              </p>
              <h2 className="text-3xl font-bold">
                Dashboard <span className="text-purple-400">Admin</span>
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Selamat datang di pusat pengelolaan portofolio.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <ShieldCheck className="text-cyan-300" size={20} />
              <span className="text-xs text-gray-300">
                Administrator
              </span>
            </div>
          </header>

          
{activeMenu === "Dashboard" ? (
  <>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-purple-400/20 bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-cyan-500/10 p-7"
    >
      <p className="mb-3 text-xs tracking-[0.25em] text-cyan-300">
        YOUR PERSONAL UNIVERSE
      </p>
      <h3 className="text-2xl font-bold">
        Welcome Back, Ridho!
      </h3>
      <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400">
        Kelola profil, pendidikan, organisasi, pengalaman,
        sertifikat, dan galeri melalui satu pusat kendali.
      </p>
    </motion.div>

    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { title: "Profil", icon: UserRound },
        { title: "Pendidikan", icon: GraduationCap },
        { title: "Organisasi", icon: Users },
        { title: "Sertifikat", icon: Award },
      ].map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
          >
            <Icon className="mb-5 text-purple-300" size={25} />
            <p className="font-semibold">{item.title}</p>
            <p className="mt-2 text-xs text-gray-500">
              Pengelolaan konten
            </p>
          </div>
        );
      })}
    </div>
  </>
) : activeMenu === "Profil Saya" ? (
  <ProfileManager />
) : activeMenu === "Pendidikan" ? (
  <EducationManager />
) : activeMenu === "Organisasi" ? (
  <OrganizationManager />
) : activeMenu === "Pengalaman Magang" ? (
  <InternshipManager />
) : activeMenu === "Sertifikat" ? (
  <CertificateManager />
) : activeMenu === "Galeri" ? (
  <GalleryManager />
) : activeMenu === "Pengaturan" ? (
  <SettingsManager />
) : (
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7">
    <h3 className="text-xl font-bold">{activeMenu}</h3>
    <p className="mt-3 text-sm text-gray-400">
      Fitur ini akan kita bangun pada tahap berikutnya.
    </p>
  </div>
)}

          <button
            onClick={handleLogout}
            className="mt-8 flex items-center gap-2 rounded-xl border border-red-400/20 px-4 py-3 text-sm text-red-300 md:hidden"
          >
            <LogOut size={17} />
            Keluar dari Dashboard
          </button>
        </section>
      </div>
    </main>
  );
}

