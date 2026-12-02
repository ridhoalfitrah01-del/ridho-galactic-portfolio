import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import GalaxyBackground from "./components/3d/GalaxyBackground";
import GooeyNav from "./components/GooeyNav";
import Lanyard from "./components/Lanyard";
import StarBorder from "./components/StarBorder";
import TextType from "./components/TextType";
import InfiniteSpiral from "./components/InfiniteSpiral";
import FoldText from "./components/FoldText";
import Folder from "./components/Folder";
import { usePortfolioProfile } from "./hooks/usePortfolioProfile";
import { usePortfolioEducation } from "./hooks/usePortfolioEducation";
import { usePortfolioOrganizations } from "./hooks/usePortfolioOrganizations";
import { usePortfolioInternships } from "./hooks/usePortfolioInternships";
import { usePortfolioCertificates } from "./hooks/usePortfolioCertificates";
import { usePortfolioGallery } from "./hooks/usePortfolioGallery";
import { usePortfolioContact } from "./hooks/usePortfolioContact";

const navItems = [
  { label: "Beranda", href: "#home" },
  { label: "Tentang", href: "#about" },
  { label: "Pendidikan", href: "#education" },
  { label: "Organisasi", href: "#organization" },
  { label: "Magang", href: "#internship" },
  { label: "Galeri", href: "#gallery" },	
  { label: "Kontak", href: "#contact" },
];

function App() {
  const [activeIndex, setActiveIndex] = useState(0);

const { profile, loading: profileLoading } = usePortfolioProfile();
useEffect(() => {
  console.log("FOTO ABOUT DARI SUPABASE:", profile.about_image);
}, [profile.about_image]);
const { education } = usePortfolioEducation();
const { organizations } = usePortfolioOrganizations();
const { internships } = usePortfolioInternships();
const { certificates } = usePortfolioCertificates();
const [selectedCertificate, setSelectedCertificate] =
  useState<(typeof certificates)[number] | null>(null);
const { gallery } = usePortfolioGallery();
const { contact } = usePortfolioContact();
  const handleNavigation = (index: number) => {
    setActiveIndex(index);

    const target = document.querySelector(
      navItems[index].href
    );

    target?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03030b] text-white">
      <GalaxyBackground />

      <div className="relative z-10">

        {/* NAVBAR */}
        <header className="fixed left-0 right-0 top-0 z-50 flex flex-col items-center gap-4 px-4 pt-5">
          <div className="flex w-full max-w-7xl items-center justify-between">
            <a
              href="#home"
              onClick={() => setActiveIndex(0)}
              className="text-xl font-black tracking-[0.2em]"
            >
              RIDHO<span className="text-purple-400">.</span>
            </a>

            <span className="rounded-full border border-cyan-300/20 bg-black/40 px-4 py-2 text-[10px] tracking-[0.2em] text-cyan-200 backdrop-blur-xl">
              PORTFOLIO 2026
            </span>
          </div>

          <div className="max-w-full overflow-x-auto rounded-full border border-white/10 bg-[#090817]/75 p-1 shadow-[0_0_35px_rgba(139,92,246,0.15)] backdrop-blur-2xl">
            <GooeyNav
              items={navItems}
              activeIndex={activeIndex}
              onChange={handleNavigation}
              theme="dark"
              size="sm"
              frame={false}
              color="#a78bfa"
              activeTextColor="#100b25"
              animationTime={650}
              particleCount={12}
              spread={45}
              gooeyness={0.65}
            />
          </div>
        </header>

	
{/* HOME */}
<section
  id="home"
  className="flex min-h-screen scroll-mt-36 items-center justify-center px-5 pb-16 pt-36 md:px-12"
>
  <div className="mx-auto grid w-full max-w-6xl items-center gap-4 md:grid-cols-2 md:gap-8">

    {/* TEXT PROFILE */}
    <div className="order-1 text-center md:order-1 md:text-left">

      <div className="mb-6 inline-block rounded-full border border-purple-400/30 bg-purple-500/10 px-5 py-2 text-[10px] tracking-[0.3em] text-purple-200 backdrop-blur-xl">
        ✦ WELCOME TO MY UNIVERSE ✦
      </div>

      <p className="mb-4 text-xs tracking-[0.25em] text-cyan-200">
        STUDENT • CREATOR • DREAMER
      </p>

      <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
       {profile.full_name.split(" ")[0]}
<span className="block bg-gradient-to-r from-purple-400 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
  {profile.full_name.split(" ").slice(1).join(" ")}
</span>
      </h1>

     <div className="mt-6 space-y-3">
  <div className="min-h-[32px] text-lg font-semibold text-cyan-200">
    <TextType
     text={[
  profile.headline || "Animal Science Student",
        "Creative Explorer",
        "Future Animal Scientist",
        "Technology Enthusiast",
      ]}
      typingSpeed={65}
      deletingSpeed={35}
      pauseDuration={1800}
      initialDelay={500}
      loop={true}
      showCursor={true}
      cursorCharacter="▋"
      cursorColor="#22d3ee"
      cursorBlinkDuration={0.6}
      typeEffect="blur"
      className="inline-block"
    />
  </div>

  <p className="text-xs tracking-widest text-purple-300">
  {profile.university}
  </p>
</div>

      <p className="mt-6 text-sm leading-8 text-gray-400">
        Exploring Knowledge, Creativity, and Innovation.
        <br />
        Turning curiosity into experience and ideas into reality.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4 md:justify-start">

  <StarBorder
    as="button"
    color="#a78bfa"
    trailColor="#22d3ee"
    duration={4}
    thickness={1.5}
    radius={999}
    trailLength={0.3}
    stars={2}
    glow={0.8}
    sparkle={true}
    hover="lap"
    theme="dark"
    backgroundColor="#100b25"
    textColor="#ffffff"
    onClick={() => handleNavigation(1)}
    className="font-semibold"
  >
    Explore My Universe
  </StarBorder>

  <StarBorder
    as="button"
    color="#22d3ee"
    trailColor="#a78bfa"
    duration={5}
    thickness={1.5}
    radius={999}
    stars={2}
    glow={0.8}
    sparkle={true}
    hover="lap"
    theme="dark"
    backgroundColor="#100b25"
    textColor="#ffffff"
    onClick={() => handleNavigation(6)}
  >
    Contact Me
  </StarBorder>

</div>
      </div>

    {/* 3D LANYARD */}
<div className="order-2 flex w-full items-center justify-center md:order-2">
  <div className="h-[520px] w-full max-w-[420px] md:h-[650px]">
    {!profileLoading && (
<Lanyard
  frontImage={profile.profile_image}
  backImage={profile.back_image}
  imageFit="cover"
/>
    )}
  </div>
</div>

  </div>
</section>


       
       
        {/* ABOUT */}
        <section
          id="about"
          className="relative min-h-screen scroll-mt-36 overflow-hidden px-6 py-28 md:px-12"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[140px]" />

	<div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">


            {/* ABOUT TEXT */}
            <div className="order-1 text-center lg:text-left">
              <p className="text-xs tracking-[0.4em] text-purple-300">
                DISCOVER MY STORY
              </p>

              <div className="mt-7">
                <FoldText
                  text="Mengenal Saya"
                  splitBy="word"
                  hinge="top"
                  foldStyle="paper"
                  duration={0.9}
                  stagger={0.12}
                  staggerFrom="center"
                  foldAngle={110}
                  perspective={900}
                  creaseShading={0.7}
                  trigger="scroll"
                  fontSize="clamp(2.5rem, 7vw, 4.5rem)"
                  fontWeight={900}
                  color="#ffffff"
                />
              </div>

              <p className="mt-8 text-sm leading-8 text-gray-400 sm:text-base sm:leading-9">
                {profile.bio}
              </p>

              <p className="mt-5 text-sm leading-8 text-gray-400">
                Bagi saya, setiap pengalaman adalah kesempatan untuk
                belajar, berkembang, dan menciptakan sesuatu yang
                bermanfaat bagi masa depan.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                <span className="rounded-full border border-purple-400/30 bg-purple-400/10 px-5 py-2 text-xs text-purple-200">
                  Animal Science
                </span>

                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-5 py-2 text-xs text-cyan-200">
                  Technology
                </span>

                <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-5 py-2 text-xs text-blue-200">
                  Creative Design
                </span>
              </div>
            </div>

            {/* HALFTONE PHOTO */}
            <div className="order-2 mx-auto w-full max-w-[420px]">
              <div className="relative overflow-hidden rounded-[32px] border border-purple-400/30 bg-[#100b25] p-2 shadow-[0_0_60px_rgba(139,92,246,0.18)]">

                <div className="relative h-[420px] overflow-hidden rounded-[25px] sm:h-[520px]">
                  <img
  src={profile.about_image || "/images/ridho-profile.jpg"}
  alt="Foto Tentang Saya"
  className="h-full w-full rounded-[25px] object-cover"
/>
                </div>

                <div className="pointer-events-none absolute bottom-5 left-5 rounded-full border border-cyan-300/30 bg-[#100b25]/80 px-4 py-2 backdrop-blur-xl">
                  <p className="text-[10px] tracking-[0.25em] text-cyan-200">
                    RIDHO ALFITRAH
                  </p>
                </div>

              </div>

              <p className="mt-5 text-center text-[10px] tracking-[0.3em] text-purple-300/70">
                MOVE YOUR FINGER TO REVEAL
              </p>
            </div>

          </div>
        </section>


        {/* EDUCATION */}
        <section
          id="education"
          className="relative min-h-screen scroll-mt-36 overflow-hidden px-6 py-28 md:px-12"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[150px]" />

          <div className="relative mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs tracking-[0.4em] text-cyan-300">
                MY ACADEMIC JOURNEY
              </p>

              <h2 className="mt-5 text-4xl font-black text-white md:text-6xl">
                Education
                <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  & Background
                </span>
              </h2>

              <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-gray-400 md:text-base">
                Perjalanan pendidikan adalah bagian dari proses
                belajar, berkembang, dan mempersiapkan masa depan.
              </p>
            </div>

           
<div className="relative mx-auto mt-20 max-w-3xl">
  <div className="absolute bottom-8 left-[19px] top-8 w-px bg-gradient-to-b from-cyan-300 via-purple-500 to-transparent md:left-1/2" />

  {education.map((item, index) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, x: 60, y: 30 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.9,
        delay: index * 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative mb-12 pl-14 md:pl-0"
    >
      <div className="absolute left-[11px] top-10 z-10 h-[17px] w-[17px] rounded-full border-4 border-[#0b0820] bg-cyan-300 shadow-[0_0_20px_5px_rgba(34,211,238,0.6)] md:left-1/2 md:-translate-x-1/2" />

      <div className="md:grid md:grid-cols-2 md:gap-16">
        <div className="md:pr-10 md:text-right">
          <p className="text-xs tracking-[0.3em] text-cyan-300">
            {item.start_year ?? "—"} — {item.is_current ? "PRESENT" : item.end_year ?? "—"}
          </p>
          <p className="mt-3 text-sm text-gray-500">
            {item.is_current ? "CURRENT EDUCATION" : "EDUCATION"}
          </p>
        </div>

        <div className="mt-5 md:mt-0 md:pl-10">
          <motion.div
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="group relative overflow-hidden rounded-[28px] border border-cyan-300/20 bg-[#100d22]/85 p-7 shadow-[0_0_45px_rgba(34,211,238,0.06)] backdrop-blur-xl transition-colors duration-500 hover:border-cyan-300/50 md:p-9"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-[10px] tracking-widest text-cyan-200">
                  {item.degree || "EDUCATION"}
                </span>
                {item.logo_url ? (
  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan-300/20 bg-white p-2 shadow-[0_0_25px_rgba(34,211,238,0.12)]">
    <img
      src={item.logo_url}
      alt={`Logo ${item.institution}`}
      className="h-full w-full object-contain"
      loading="lazy"
    />
  </div>
) : (
  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-3xl text-cyan-300">
    ✦
  </div>
)}
              </div>

              <h3 className="mt-8 text-2xl font-bold text-white md:text-3xl">
                {item.institution}
              </h3>

              {item.faculty && (
                <p className="mt-3 text-sm text-cyan-200">
                  {item.faculty}
                </p>
              )}

              {item.description && (
                <p className="mt-5 text-sm leading-7 text-gray-400">
                  {item.description}
                </p>
              )}

              <div className="mt-8 border-t border-white/10 pt-5">
                <p className="text-[10px] tracking-[0.25em] text-gray-500">
                  ACADEMIC STATUS
                </p>
                <p className="mt-2 text-sm text-gray-300">
                  {item.is_current ? "Mahasiswa Aktif" : "Selesai"}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  ))}
</div>


            <p className="mt-16 text-center text-[10px] tracking-[0.3em] text-cyan-300/60">
              LEARN · GROW · DISCOVER
            </p>
          </div>
        </section>

        {/* ORGANIZATION */}
        <section
          id="organization"
          className="relative min-h-screen scroll-mt-36 overflow-hidden px-6 py-28 md:px-12"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[150px]" />

          <div className="relative mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-xs tracking-[0.4em] text-purple-300">
                BEYOND THE CLASSROOM
              </p>

              <h2 className="mt-5 text-4xl font-black text-white md:text-6xl">
                Organizational
                <span className="block bg-gradient-to-r from-purple-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  Journey
                </span>
              </h2>

              <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-gray-400 md:text-base">
                Setiap organisasi adalah ruang untuk bertumbuh,
                membangun relasi, mengembangkan kepemimpinan,
                dan menciptakan pengalaman baru.
              </p>
            </div>

		
<div
  className="mt-20 grid gap-7 md:grid-cols-2 lg:grid-cols-3"
  style={{ perspective: "1200px" }}
>
  {organizations.map((item, index) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 70, rotateX: 15 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.8,
        delay: index * 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        y: -12,
        rotateY: index % 2 === 0 ? 4 : -4,
        scale: 1.025,
      }}
      style={{ transformStyle: "preserve-3d" }}
      className="group relative"
    >
      <div className="pointer-events-none absolute -inset-1 rounded-[30px] bg-purple-500/20 opacity-0 blur-2xl transition duration-500 group-hover:opacity-100" />

      <div className="relative h-full overflow-hidden rounded-[28px] border border-white/10 bg-[#100d22]/85 p-8 shadow-[0_15px_60px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-colors duration-500 group-hover:border-purple-300/40">
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 opacity-10 blur-3xl transition duration-500 group-hover:opacity-30" />

        <div className="relative flex items-center justify-between">
          <span className="text-xs tracking-[0.3em] text-gray-500">
            EXPERIENCE {String(index + 1).padStart(2, "0")}
          </span>

          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-purple-500/10 text-3xl text-purple-300">
            ✦
          </span>
        </div>

        <div className="relative mt-12">
          <p className="text-[10px] tracking-[0.25em] text-cyan-300">
            {item.category || "ORGANIZATION"}
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white md:text-3xl">
            {item.name}
          </h3>

          {item.position && (
            <p className="mt-3 text-sm text-purple-200">
              {item.position}
            </p>
          )}

          <p className="mt-5 min-h-[105px] text-sm leading-8 text-gray-400">
            {item.description || "Pengalaman organisasi dan pengembangan diri."}
          </p>
        </div>

        <div className="relative mt-8 border-t border-white/10 pt-5">
          <p className="text-[10px] tracking-[0.2em] text-gray-500">
            EXPERIENCE PERIOD
          </p>

          <p className="mt-2 text-xs text-cyan-200/80">
            {item.start_date || "—"} — {item.end_date || "Sekarang"}
          </p>
        </div>

        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.name}
            className="relative mt-6 h-56 w-full rounded-xl border border-white/10 bg-[#080713] object-contain p-2"
            loading="lazy"
          />
        )}
      </div>
    </motion.div>
  ))}
</div>
         

            <p className="mt-12 text-center text-[10px] tracking-[0.3em] text-purple-300/60">
              EVERY EXPERIENCE BUILDS A NEW VERSION OF YOU
            </p>
          </div>
        </section>

        {/* INTERNSHIP */}
        <section
          id="internship"
          className="min-h-[65vh] scroll-mt-36 px-6 py-28 text-center"
        >
          <p className="text-xs tracking-[0.4em] text-cyan-300">
            EXPERIENCE & ACHIEVEMENT
          </p>
          <h2 className="mt-5 text-4xl font-bold">
            Internship
          </h2>
          <p className="mx-auto mt-8 max-w-xl leading-8 text-gray-400">
            Pengalaman magang, pelatihan, sertifikat, dan
            pencapaian akan ditampilkan di bagian ini.
          </p>
        
          
<div className="mx-auto mt-16 max-w-5xl text-left">
  {internships.length === 0 ? (
    <div className="rounded-[28px] border border-cyan-300/20 bg-[#100d22]/85 p-8 text-center">
      <p className="text-sm text-gray-400">
        Pengalaman magang akan ditampilkan di sini.
      </p>
    </div>
  ) : (
    <div className="grid gap-7 md:grid-cols-2">
      {internships.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 60, rotateX: 12 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: 0.9,
            delay: index * 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileHover={{ y: -8, scale: 1.01 }}
          className="group relative overflow-hidden rounded-[30px] border border-cyan-300/20 bg-[#100d22]/85 p-7 shadow-[0_0_50px_rgba(34,211,238,0.06)] backdrop-blur-xl transition duration-500 hover:border-cyan-300/50 md:p-10"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-[10px] tracking-[0.25em] text-cyan-200">
                PROFESSIONAL EXPERIENCE
              </span>
              <span className="text-3xl text-cyan-300">✧</span>
            </div>

            <div className="mt-9">
              <p className="text-xs tracking-[0.3em] text-purple-300">
                {item.position || "INTERNSHIP"}
              </p>

              <h3 className="mt-3 text-2xl font-black text-white md:text-3xl">
                {item.company}
              </h3>

              <p className="mt-5 text-sm leading-8 text-gray-400">
                {item.description || "Pengalaman dan pembelajaran profesional."}
              </p>
            </div>

            <div className="mt-9 border-t border-white/10 pt-5">
              <p className="text-[10px] tracking-[0.25em] text-gray-500">
                INTERNSHIP PERIOD
              </p>
              <p className="mt-2 text-sm text-cyan-200">
                {item.start_date || "—"} — {item.end_date || "Sekarang"}
              </p>
            </div>

            {item.image_url && (
              <img
                src={item.image_url}
                alt={item.company}
                loading="lazy"
                className="mt-6 h-56 w-full rounded-2xl border border-white/10 bg-[#080713] object-contain p-2"
              />
            )}
          </div>
        </motion.div>
      ))}
    </div>
  )}
</div>

          <div className="mt-20 flex flex-col items-center gap-8">
            <div className="text-center">
              <p className="text-xs tracking-[0.35em] text-purple-300">
                ACHIEVEMENTS & CREDENTIALS
              </p>
              <h3 className="mt-3 text-2xl font-bold text-white">
                My Certificates
              </h3>
              <p className="mt-3 text-sm text-gray-400">
                Kumpulan sertifikat, pelatihan, dan pencapaian saya.
              </p>
            </div>

            <Folder
             items={certificates.map((item) => ({
  title: item.title,
  description: [
    item.issuer,
    item.issue_date,
    item.description,
  ]
    .filter(Boolean)
    .join(" · "),
  image: item.image_url || undefined,
  alt: `Sertifikat ${item.title}`,
}))}
onItemClick={(_, index) => {
  setSelectedCertificate(certificates[index] ?? null);
}}
              label="MY CERTIFICATES"
              mode="flap"
              variant="glass"
              color="#7c3aed"
              paperColor="#f8fafc"
              tabPosition="center"
              layout="spread"
              size={1}
              openOn="click"
              draggable={true}
              zoomOnClick={true}
              intro={true}
              frost={0.35}
              theme="dark"
            />

{selectedCertificate && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    onClick={() => setSelectedCertificate(null)}
  >
    <div
      className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-purple-300/30 bg-[#100d22] p-5 shadow-[0_0_60px_rgba(139,92,246,0.25)] sm:p-8"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setSelectedCertificate(null)}
        className="absolute right-4 top-4 rounded-full border border-white/15 px-3 py-1 text-sm text-white hover:bg-white/10"
      >
        Tutup ✕
      </button>

      <p className="text-xs tracking-[0.3em] text-purple-300">
        CERTIFICATE DETAIL
      </p>

      <h3 className="mb-5 mt-3 pr-16 text-xl font-bold text-white sm:text-2xl">
        {selectedCertificate.title}
      </h3>

      {selectedCertificate.image_url && (
        <img
          src={selectedCertificate.image_url}
          alt={selectedCertificate.title}
          className="max-h-[55vh] w-full rounded-xl bg-[#080713] object-contain"
        />
      )}

      {selectedCertificate.issuer && (
        <p className="mt-4 text-cyan-200">
          {selectedCertificate.issuer}
        </p>
      )}

      {selectedCertificate.issue_date && (
        <p className="mt-1 text-sm text-gray-400">
          {selectedCertificate.issue_date}
        </p>
      )}

      {selectedCertificate.description && (
        <p className="mt-4 text-sm leading-7 text-gray-300">
          {selectedCertificate.description}
        </p>
      )}

      {selectedCertificate.file_url && (
        <a
          href={selectedCertificate.file_url}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex rounded-full border border-cyan-300/40 px-5 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/10"
        >
          Lihat PDF ↗
        </a>
      )}
    </div>
  </div>
)}

            <p className="text-[10px] tracking-[0.25em] text-cyan-300/70">
              CLICK TO OPEN · DRAG TO EXPLORE
            </p>

          </div>

</section>

	{/* GALLERY */}
<section
  id="gallery"
  className="relative min-h-screen scroll-mt-24 overflow-hidden px-5 py-28 md:px-12"
>
  <div className="mx-auto max-w-7xl">

    <div className="mb-12 text-center">
      <p className="text-xs tracking-[0.4em] text-cyan-300">
        MOMENTS THROUGH MY LENS
      </p>

      <h2 className="mt-5 text-4xl font-black sm:text-6xl">
        My Visual{" "}
        <span className="bg-gradient-to-r from-purple-400 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
          Universe
        </span>
      </h2>

      <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400">
        A collection of moments, experiences, and stories
        from my journey in knowledge, creativity, and animal science.
      </p>
    </div>

    <div className="relative h-[480px] w-full overflow-hidden rounded-3xl border border-purple-400/20 bg-[#090817]/40 shadow-[0_0_60px_rgba(139,92,246,0.12)] backdrop-blur-xl md:h-[620px]">

      <InfiniteSpiral
       
items={gallery.map((item) => ({
  src: item.image_url,
  alt: item.title || "Ridho gallery",
}))}

        speed={0.35}
        direction="up"
        animationMode="all"
        radius={190}
        cardWidth={145}
        cardHeight={185}
        verticalSpacing={105}
        perspective={1100}
        cardsPerTurn={7}
        cardRadius={14}
        centerScale={1.25}
        edgeFade={0.25}
        edgeBlur={3}
        pauseOnHover={true}
        imageFit="cover"
        className="h-full w-full"
      />

    </div>

    <p className="mt-8 text-center text-xs tracking-widest text-purple-300/70">
      ✦ DRAG TO EXPLORE MY MEMORIES ✦
    </p>

  </div>
</section>

        {/* CONTACT */}
        <section
          id="contact"
          className="relative min-h-screen scroll-mt-36 overflow-hidden px-6 py-28 md:px-12"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[150px]" />

          <div className="relative mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs tracking-[0.4em] text-purple-300">
                LET'S CONNECT
              </p>

              <h2 className="mt-5 text-4xl font-black text-white md:text-6xl">
                Galactic
                <span className="block bg-gradient-to-r from-purple-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  Communication Hub
                </span>
              </h2>

              <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-gray-400 md:text-base">
                Punya ide, peluang kolaborasi, atau sekadar ingin
                bertukar cerita? Saya terbuka untuk terhubung
                dan menciptakan sesuatu yang bermanfaat.
              </p>
            </div>

            
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "WhatsApp",
                  subtitle: "Let's have a conversation",
                  detail: "Connect personally",
                  value: contact?.whatsapp,
                  href: contact?.whatsapp
                    ? contact.whatsapp.startsWith("http")
                      ? contact.whatsapp
                      : `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`
                    : null,
                  icon: "◈",
                  color: "from-green-400 to-emerald-500",
                  glow: "bg-green-500/20",
                },
                {
                  title: "Email",
                  subtitle: "For professional inquiries",
                  detail: "Send me an email",
                  value: contact?.email,
                  href: contact?.email
                    ? `mailto:${contact.email}`
                    : null,
                  icon: "✉",
                  color: "from-cyan-400 to-blue-500",
                  glow: "bg-cyan-500/20",
                },
                {
                  title: "Instagram",
                  subtitle: "Follow my journey",
                  detail: "Explore my moments",
                  value: contact?.instagram,
                  href: contact?.instagram
                    ? contact.instagram.startsWith("http")
                      ? contact.instagram
                      : `https://instagram.com/${contact.instagram.replace("@", "")}`
                    : null,
                  icon: "◎",
                  color: "from-fuchsia-400 to-purple-500",
                  glow: "bg-fuchsia-500/20",
                },
		
		
                {
                  title: "LinkedIn",
                  subtitle: "Professional network",
                  detail: "Let's connect professionally",
                  value: contact?.linkedin,
                  href: contact?.linkedin || null,
                  icon: "in",
                  color: "from-blue-400 to-cyan-500",
                  glow: "bg-blue-500/20",
                },
                {
                  title: "GitHub",
                  subtitle: "Explore my projects",
                  detail: "Discover my code",
                  value: contact?.github,
                  href: contact?.github || null,
                  icon: "</>",
                  color: "from-gray-300 to-purple-400",
                  glow: "bg-purple-500/20",
                },


              ]
                .filter((item) => Boolean(item.href))
                .map((item, index) => (
                  <motion.a
                    key={item.title}
                    href={item.href!}
                    target={item.title === "Email" ? undefined : "_blank"}
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 50, rotateX: 12 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.8,
                      delay: index * 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -10, scale: 1.03 }}
                    className="group relative block"
                  >
                    <div className={`pointer-events-none absolute -inset-1 rounded-[28px] ${item.glow} opacity-0 blur-2xl transition duration-500 group-hover:opacity-100`} />

                    <div className="relative h-full rounded-[26px] border border-white/10 bg-[#100d22]/85 p-8 text-center backdrop-blur-xl transition duration-500 group-hover:border-purple-300/40">
                      <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br ${item.color} bg-clip-text text-4xl text-transparent`}>
                        {item.icon}
                      </div>

                      <h3 className="mt-7 text-xl font-bold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-xs text-gray-400">
                        {item.subtitle}
                      </p>

                      <div className="mt-7 border-t border-white/10 pt-5">
                        <p className="text-xs text-cyan-200/80">
                          {item.detail}
                        </p>
                        <p className="mt-2 break-all text-xs text-gray-400">
                          {item.value}
                        </p>
                        <p className="mt-3 text-[10px] tracking-widest text-cyan-300">
                          CLICK TO CONNECT ↗
                        </p>
                      </div>
                    </div>
                  </motion.a>
                ))}
            </div>


            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="mt-16 rounded-[28px] border border-purple-400/20 bg-gradient-to-r from-purple-500/10 via-cyan-500/5 to-blue-500/10 p-8 text-center backdrop-blur-xl md:p-12"
            >
              <p className="text-xs tracking-[0.35em] text-purple-300">
                ONE UNIVERSE, MANY POSSIBILITIES
              </p>

              <h3 className="mt-5 text-2xl font-bold text-white md:text-3xl">
                Let's Create Something Great.
              </h3>

              <p className="mt-4 text-sm text-gray-400">
                Thank you for exploring my personal universe.
              </p>

              <p className="mt-8 text-[10px] tracking-[0.3em] text-cyan-300/70">
                RIDHO ALFITRAH · UNIVERSITAS ANDALAS
              </p>
            </motion.div>
          </div>
        </section>

        <footer className="border-t border-white/10 px-6 py-8 text-center text-xs tracking-widest text-gray-500">
          © 2026 RIDHO ALFITRAH · EXPLORING MY UNIVERSE
        </footer>

      </div>
    </main>
  );
}

export default App;

