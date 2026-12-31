"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import { Playfair_Display } from "next/font/google";
import {
  Filter,
  Users,
  TrendingUp,
  Building2,
  Target,
  Megaphone,
  UserCheck,
  Star,
  CheckCircle2,
  ArrowRight,
  Phone,
  FileText,
  MessageSquare,
  Compass,
  Lock,
  AlertCircle,
} from "lucide-react";
import {
  buildBuilderConsultationWhatsappUrl,
  type BuilderConsultationContent,
  type BuilderIconKey,
} from "@/lib/builder-consultation";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-playfair",
});

interface ConsultationFormData {
  fullName: string;
  phone: string;
  companyName: string;
  projectLocation: string;
  projectStage: string;
  mainChallenge: string;
  otherInformation: string;
}

function renderBuilderIcon(icon: BuilderIconKey, className: string) {
  switch (icon) {
    case "filter":
      return <Filter className={className} />;
    case "users":
      return <Users className={className} />;
    case "trending_up":
      return <TrendingUp className={className} />;
    case "building":
      return <Building2 className={className} />;
    case "target":
      return <Target className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "user_check":
      return <UserCheck className={className} />;
    case "star":
      return <Star className={className} />;
    case "file_text":
      return <FileText className={className} />;
    case "message_square":
      return <MessageSquare className={className} />;
    case "compass":
      return <Compass className={className} />;
    default:
      return <TrendingUp className={className} />;
  }
}

function isDynamicOrExternal(src: string): boolean {
  return src.startsWith("http") || src.startsWith("/uploads/");
}

export default function BuilderConsultationClient({
  content,
}: {
  content: BuilderConsultationContent;
}) {
  const [formData, setFormData] = useState<ConsultationFormData>({
    fullName: "",
    phone: "",
    companyName: "",
    projectLocation: "",
    projectStage: "",
    mainChallenge: "",
    otherInformation: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState("");
  const [popupBlocked, setPopupBlocked] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    if (errorMessage) setErrorMessage("");
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const scrollToForm = () => {
    const el = document.getElementById("consultation-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage("");
    setPopupBlocked(false);

    // Step 1: Validate all required form fields & basic phone format (no OTP)
    if (formData.fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name (minimum 2 characters).");
      return;
    }

    const normalizedPhone = formData.phone.replace(/[\s\-()]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(normalizedPhone)) {
      setErrorMessage("Please enter a valid 10-15 digit WhatsApp / phone number.");
      return;
    }

    if (!formData.companyName.trim()) {
      setErrorMessage("Please enter your builder or company name.");
      return;
    }

    if (!formData.projectLocation.trim()) {
      setErrorMessage("Please enter your project location.");
      return;
    }

    if (!formData.projectStage.trim()) {
      setErrorMessage("Please select your current project stage.");
      return;
    }

    if (!formData.mainChallenge.trim()) {
      setErrorMessage("Please select your main project challenge.");
      return;
    }

    setLoading(true);

    try {
      // Step 2: Save complete inquiry in MySQL CRM database first
      const res = await fetch("/api/builder-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          source: "Veer Real Estate Website – Builder Consultation Form",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(
          data?.error || "Failed to save consultation inquiry. Please try again."
        );
      }

      // Step 3: Only after successful DB submission, prepare and open WhatsApp
      const whatsappUrl = buildBuilderConsultationWhatsappUrl(
        formData,
        content.hero.whatsappNumber
      );
      setSubmittedWhatsappUrl(whatsappUrl);
      setSubmitted(true);

      if (content.form.redirectToWhatsapp !== false) {
        const popup = window.open(
          whatsappUrl,
          "_blank",
          "noopener,noreferrer"
        );
        if (!popup || popup.closed || typeof popup.closed === "undefined") {
          setPopupBlocked(true);
        }
      }
    } catch (err: any) {
      console.error("Lead submission error:", err);
      // Database failure must NOT open WhatsApp or clear form fields
      setErrorMessage(
        err?.message ||
          "Unable to save your consultation request right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const eyebrowSegments = (content.hero.eyebrowText || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  const heroImgSrc = content.hero.heroImage || "/images/sudhir-hero-final.jpg";
  const challengeBgSrc =
    content.challenges.backgroundImage || "/images/builder-challenge-skyline.jpg";
  const aboutImgSrc = content.about.image || "/images/sudhir-about-final.jpg";
  const bottomBgSrc =
    content.bottomCta.backgroundImage || "/images/builder-bottom-skyline-clean.jpg";

  const renderParagraph1 = (text: string) => {
    const marker = "15+ years";
    const idx = text.indexOf(marker);
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <strong className="text-[#0F172A] font-semibold">{marker}</strong>
        {text.slice(idx + marker.length)}
      </>
    );
  };

  const renderSuccessMessage = (template: string) => {
    const parts = template.split("{name}");
    if (parts.length === 1) return template;
    return (
      <>
        {parts.map((part, i) => (
          <Fragment key={i}>
            {part}
            {i < parts.length - 1 && <strong>{formData.fullName}</strong>}
          </Fragment>
        ))}
      </>
    );
  };

  const phoneClean = (content.hero.phoneHref || content.hero.phoneDisplay || "+919727027052").replace(/\s+/g, "");

  return (
    <main
      className={`min-h-screen bg-[#FDFBF7] text-[#1E293B] ${playfair.variable} font-sans selection:bg-[#E8AA38] selection:text-white`}
    >
      {/* ========================================================
          SECTION 1: HERO (Dark Navy, Golden Accent, Sudhir Prajapati)
          ======================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#020B14] via-[#05172C] to-[#08223F] text-white pt-8 pb-14 md:pt-14 md:pb-20 border-b border-[#0d2238]">
        {/* Subtle background ambient gradients */}
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#1a4470] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-10 w-96 h-96 bg-[#E8AA38]/15 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 md:px-8 relative z-10 max-w-7xl">
          {/* Top Tagline / Eyebrow */}
          {eyebrowSegments.length > 0 && (
            <div className="flex items-center justify-center md:justify-start mb-6 md:mb-8">
              <p className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-white/70 border-b border-white/15 pb-2">
                {eyebrowSegments.map((seg, idx) => (
                  <Fragment key={idx}>
                    {idx > 0 && (
                      <span className="text-[#E8AA38] mx-2 font-bold">|</span>
                    )}
                    {seg}
                  </Fragment>
                ))}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 text-center md:text-left space-y-6">
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.16]">
                {content.hero.titleLine1 && (
                  <span className="text-white block">{content.hero.titleLine1}</span>
                )}
                {content.hero.titleLine2 && (
                  <span className="text-[#E8AA38] block mt-1">
                    {content.hero.titleLine2}
                  </span>
                )}
                {content.hero.titleLine3 && (
                  <span className="text-white block mt-1">
                    {content.hero.titleLine3}
                  </span>
                )}
              </h1>

              <p className="text-white/80 text-sm md:text-base lg:text-lg max-w-2xl leading-relaxed">
                {content.hero.description}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
                <button
                  onClick={scrollToForm}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-slate-950 font-bold text-sm md:text-base uppercase tracking-wider bg-gradient-to-r from-[#F9C354] via-[#F1B33B] to-[#D89423] hover:from-[#fcd37a] hover:to-[#e59d28] shadow-lg shadow-[#E8AA38]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span>{content.hero.primaryCtaText}</span>
                  <ArrowRight className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                </button>

                {content.hero.phoneDisplay && (
                  <a
                    href={`tel:${phoneClean}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl text-white/90 border border-white/20 hover:bg-white/10 text-sm font-semibold transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E8AA38]" />
                    <span>{content.hero.phoneDisplay}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Hero Visual */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md lg:max-w-none group">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#E8AA38]/30 via-transparent to-transparent blur-xl opacity-60 group-hover:opacity-80 transition duration-500" />

                <div className="relative rounded-2xl overflow-hidden border border-white/20 bg-[#07192b] shadow-2xl">
                  <Image
                    src={heroImgSrc}
                    alt={content.hero.heroImageAlt || "Sudhir Prajapati - Veer Real Estate"}
                    width={700}
                    height={560}
                    priority
                    unoptimized={isDynamicOrExternal(heroImgSrc)}
                    className="w-full h-auto object-cover transform hover:scale-[1.01] transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 2: THE REAL CHALLENGES (Off-white / Warm Cream Cards)
          ======================================================== */}
      {content.challenges.visible !== false && (
        <section className="relative py-14 md:py-20 bg-[#FDFBF7] border-b border-[#EAE3D2] overflow-hidden">
          {/* Subtle decorative architectural background */}
          {challengeBgSrc && (
            <div className="absolute right-0 top-0 bottom-0 w-80 opacity-15 pointer-events-none hidden xl:block">
              <Image
                src={challengeBgSrc}
                alt="Real estate developments"
                fill
                unoptimized={isDynamicOrExternal(challengeBgSrc)}
                className="object-cover object-left"
              />
            </div>
          )}

          <div className="container mx-auto px-4 md:px-8 relative z-10 max-w-7xl">
            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B87A18] block mb-2">
                  {content.challenges.eyebrow}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#0F172A] leading-tight">
                  {content.challenges.headingLine1}
                  {content.challenges.headingLine2 && (
                    <>
                      <br />
                      {content.challenges.headingLine2}
                    </>
                  )}
                </h2>
              </div>
              <div className="md:max-w-md">
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  {content.challenges.subtitleLine1}
                  {content.challenges.subtitleLine2 && (
                    <>
                      <br className="hidden sm:inline" /> {content.challenges.subtitleLine2}
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {content.challenges.cards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#F3DFC1] shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F5B638] to-[#D4952A] shadow-md shadow-[#E8AA38]/20 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      {renderBuilderIcon(
                        card.icon,
                        "w-5 h-5 text-slate-950 stroke-[2.2]"
                      )}
                    </div>
                    <h3 className="font-bold text-[#0F172A] text-base md:text-lg mb-2">
                      {card.title}
                      {card.subtitle && (
                        <span className="block text-slate-500 font-normal text-sm mt-0.5">
                          {card.subtitle}
                        </span>
                      )}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mt-3">
                      {card.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Bottom Highlight Note */}
            <div className="mt-8 pt-6 border-t border-[#EAE3D2] flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-slate-700 text-sm md:text-base font-medium text-center sm:text-left">
                {content.challenges.bottomHighlightBold && (
                  <strong className="text-[#0F172A]">
                    {content.challenges.bottomHighlightBold}
                  </strong>
                )}{" "}
                {content.challenges.bottomHighlightText}
              </p>
              {content.challenges.bottomCtaText && (
                <button
                  onClick={scrollToForm}
                  className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#B87A18] hover:text-[#915f0f] inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{content.challenges.bottomCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          SECTION 3: HOW I CAN HELP (Deep Midnight Navy with 4 Columns)
          ======================================================== */}
      {content.help.visible !== false && (
        <section className="bg-[#051628] text-white py-14 md:py-20 border-b border-[#0f243b]">
          <div className="container mx-auto px-4 md:px-8 max-w-7xl">
            {/* Header */}
            <div className="max-w-3xl mb-12">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8AA38] block mb-2">
                {content.help.eyebrow}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold leading-tight text-white">
                {content.help.headingLine1}
                {content.help.headingLine2 && (
                  <>
                    <br />
                    {content.help.headingLine2}
                  </>
                )}
              </h2>
            </div>

            {/* Strategic Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 divide-y sm:divide-y-0 lg:divide-x divide-white/10">
              {content.help.pillars.map((pillar, idx) => {
                const padClass =
                  idx === 0
                    ? "pt-6 sm:pt-0 lg:pr-6 space-y-3"
                    : idx === content.help.pillars.length - 1
                    ? "pt-6 sm:pt-0 lg:pl-6 space-y-3"
                    : "pt-6 sm:pt-0 lg:px-6 space-y-3";
                return (
                  <div key={idx} className={padClass}>
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#E8AA38] mb-4">
                      {renderBuilderIcon(pillar.icon, "w-6 h-6 stroke-[2]")}
                    </div>
                    <h3 className="font-bold text-lg text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-white/70 text-sm leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          SECTION 4: 2-COLUMN MAIN SECTION (ABOUT ME + FORM)
          ======================================================== */}
      <section className="py-14 md:py-20 bg-[#F7F5F0]">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 7 Columns: ABOUT ME + STATS + HOW IT WORKS */}
            {(content.about.visible !== false ||
              content.howItWorks.visible !== false) && (
              <div className="lg:col-span-7 space-y-8">
                {/* Card 1: ABOUT ME */}
                {content.about.visible !== false && (
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D2] shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B87A18] block mb-2">
                      {content.about.eyebrow}
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight mb-6">
                      {content.about.headingLine1}
                      {content.about.headingLine2 && (
                        <>
                          <br />
                          {content.about.headingLine2}
                        </>
                      )}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      {/* Photo */}
                      <div className="sm:col-span-5 flex justify-center sm:justify-start">
                        <div className="relative w-44 sm:w-full max-w-[200px] aspect-[4/5] rounded-2xl overflow-hidden border border-[#E8AA38]/40 shadow-md">
                          <Image
                            src={aboutImgSrc}
                            alt={content.about.imageAlt || "Sudhir Prajapati - Real Estate Consultant"}
                            fill
                            unoptimized={isDynamicOrExternal(aboutImgSrc)}
                            className="object-cover object-top hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      </div>

                      {/* Bio Description */}
                      <div className="sm:col-span-7 space-y-4">
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                          {renderParagraph1(content.about.paragraph1)}
                        </p>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                          {content.about.paragraph2}
                        </p>
                      </div>
                    </div>

                    {/* 3 Metric Stats */}
                    <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-8 pt-6 border-t border-[#EAE3D2] text-center sm:text-left">
                      {content.about.stats.map((stat, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3"
                        >
                          {renderBuilderIcon(
                            stat.icon,
                            stat.icon === "star"
                              ? "w-6 h-6 text-[#E8AA38] fill-[#E8AA38] shrink-0"
                              : "w-6 h-6 text-[#E8AA38] shrink-0"
                          )}
                          <div>
                            <span className="font-serif text-xl sm:text-2xl font-bold text-[#0F172A] block leading-none">
                              {stat.value}
                            </span>
                            <span className="text-[11px] sm:text-xs text-slate-500 font-medium">
                              {stat.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Card 2: HOW IT WORKS */}
                {content.howItWorks.visible !== false && (
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EAE3D2] shadow-sm">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B87A18] block mb-2">
                      {content.howItWorks.eyebrow}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#0F172A] leading-tight mb-6">
                      {content.howItWorks.heading}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative items-start">
                      {content.howItWorks.steps.map((step, idx) => (
                        <div key={idx} className="space-y-3 relative">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-bold text-xs shrink-0">
                              {idx + 1}
                            </div>
                            {renderBuilderIcon(step.icon, "w-5 h-5 text-[#D4952A]")}
                          </div>
                          <h4 className="font-bold text-[#0F172A] text-sm md:text-base">
                            {step.title}
                          </h4>
                          <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Right 5 Columns: LEAD CONSULTATION FORM */}
            <div
              id="consultation-form"
              className={`${
                content.about.visible === false &&
                content.howItWorks.visible === false
                  ? "lg:col-span-12 max-w-xl mx-auto w-full"
                  : "lg:col-span-5"
              } scroll-mt-24`}
            >
              <div className="bg-[#FFFDF9] rounded-3xl p-6 sm:p-8 border-2 border-[#E8AA38]/40 shadow-xl shadow-[#E8AA38]/10 relative overflow-hidden">
                {/* Gold accent top bar */}
                <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#F9C354] via-[#E8AA38] to-[#D89423]" />

                <div className="mb-6 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B87A18] block mb-1">
                    {content.form.eyebrow}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    {content.form.heading}
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-sm mt-2 leading-relaxed">
                    {content.form.subtitle}
                  </p>
                </div>

                {submitted ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="font-serif text-xl font-bold text-[#0F172A]">
                      {content.form.successTitle}
                    </h4>
                    <p className="text-slate-600 text-sm max-w-sm mx-auto leading-relaxed">
                      {renderSuccessMessage(content.form.successMessage)}
                    </p>
                    {popupBlocked && submittedWhatsappUrl && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 max-w-sm mx-auto">
                        Your inquiry has been saved, and your browser blocked the WhatsApp popup. Click the button below to continue to WhatsApp and press Send.
                      </div>
                    )}
                    {submittedWhatsappUrl && (
                      <div className="pt-1">
                        <a
                          href={submittedWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Open WhatsApp Chat</span>
                        </a>
                      </div>
                    )}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setPopupBlocked(false);
                          setSubmittedWhatsappUrl("");
                          setErrorMessage("");
                          setFormData({
                            fullName: "",
                            phone: "",
                            companyName: "",
                            projectLocation: "",
                            projectStage: "",
                            mainChallenge: "",
                            otherInformation: "",
                          });
                        }}
                        className="text-xs font-semibold text-[#B87A18] hover:underline cursor-pointer"
                      >
                        Submit another inquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Row 1: Name & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Your full name"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all placeholder:text-slate-400 bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Phone / WhatsApp <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+91 XXXXX XXXXX"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all placeholder:text-slate-400 bg-white"
                        />
                      </div>
                    </div>

                    {/* Row 2: Builder / Company */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Builder / Developer Company{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="companyName"
                        required
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Company name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all placeholder:text-slate-400 bg-white"
                      />
                    </div>

                    {/* Row 3: Project Location */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Project Location <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="projectLocation"
                        required
                        value={formData.projectLocation}
                        onChange={handleChange}
                        placeholder="City or area"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all placeholder:text-slate-400 bg-white"
                      />
                    </div>

                    {/* Row 4: Stage & Challenge */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Current Project Stage{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="projectStage"
                          required
                          value={formData.projectStage}
                          onChange={handleChange}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all bg-white text-slate-700 cursor-pointer"
                        >
                          <option value="">Select stage</option>
                          {content.form.projectStages.map((stage, idx) => (
                            <option key={idx} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Main Challenge <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="mainChallenge"
                          required
                          value={formData.mainChallenge}
                          onChange={handleChange}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all bg-white text-slate-700 cursor-pointer"
                        >
                          <option value="">Select challenge</option>
                          {content.form.mainChallenges.map((challenge, idx) => (
                            <option key={idx} value={challenge}>
                              {challenge}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Row 5: Other Information (Optional) */}
                    <div>
                      <label
                        htmlFor="otherInformation"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Other Information
                      </label>
                      <textarea
                        id="otherInformation"
                        name="otherInformation"
                        rows={3}
                        value={formData.otherInformation}
                        onChange={handleChange}
                        placeholder="Describe your project requirements or share any additional information..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3D9C7] focus:border-[#E8AA38] focus:ring-2 focus:ring-[#E8AA38]/20 text-sm outline-none transition-all placeholder:text-slate-400 bg-white resize-y"
                      />
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 rounded-xl text-slate-950 font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-[#F9C354] via-[#F1B33B] to-[#D89423] hover:from-[#fcd37a] hover:to-[#e59d28] shadow-lg shadow-[#E8AA38]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <span>Connecting...</span>
                        ) : (
                          <>
                            <span>{content.form.submitButtonText}</span>
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </>
                        )}
                      </button>
                    </div>

                    {/* Confidentiality Notice */}
                    <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-slate-500 text-center">
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{content.form.confidentialityText}</span>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: BOTTOM CALL-TO-ACTION BANNER
          ======================================================== */}
      {content.bottomCta.visible !== false && (
        <section className="relative overflow-hidden bg-[#03101E] text-white py-12 md:py-16 border-t border-white/10">
          {/* Right Skyline Background Graphic */}
          {bottomBgSrc && (
            <div className="absolute right-0 top-0 bottom-0 w-full sm:w-1/2 opacity-25 lg:opacity-40 pointer-events-none">
              <Image
                src={bottomBgSrc}
                alt="Skyline"
                fill
                unoptimized={isDynamicOrExternal(bottomBgSrc)}
                className="object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#03101E] via-[#03101E]/80 to-transparent" />
            </div>
          )}

          <div className="container mx-auto px-4 md:px-8 relative z-10 max-w-7xl">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center lg:text-left max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8AA38] block">
                  {content.bottomCta.eyebrow}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                  {content.bottomCta.heading}
                </h2>
                <p className="text-white/75 text-sm md:text-base leading-relaxed">
                  {content.bottomCta.description}
                </p>
              </div>

              <div className="shrink-0 w-full sm:w-auto text-center">
                <button
                  onClick={scrollToForm}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-slate-950 font-bold text-sm md:text-base uppercase tracking-wider bg-gradient-to-r from-[#F9C354] via-[#F1B33B] to-[#D89423] hover:from-[#fcd37a] hover:to-[#e59d28] shadow-lg shadow-[#E8AA38]/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span>{content.bottomCta.ctaText}</span>
                  <ArrowRight className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
