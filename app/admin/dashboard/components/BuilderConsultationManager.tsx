'use client';

import { useEffect, useState } from 'react';
import {
  Save,
  RefreshCw,
  ExternalLink,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  FileText,
  Users,
  MessageSquare,
  Sliders,
  LayoutTemplate,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_BUILDER_CONSULTATION_CONTENT,
  mergeBuilderConsultationContent,
  type BuilderConsultationContent,
  type BuilderIconKey,
} from '@/lib/builder-consultation';

type BuilderSubTab =
  | 'hero'
  | 'challenges'
  | 'help'
  | 'about_process'
  | 'form'
  | 'bottom_seo';

const ICON_OPTIONS: Array<{ value: BuilderIconKey; label: string }> = [
  { value: 'filter', label: 'Filter (Funnel)' },
  { value: 'users', label: 'Users / Visitors' },
  { value: 'trending_up', label: 'Trending Up / Growth' },
  { value: 'building', label: 'Building / Inventory' },
  { value: 'target', label: 'Target (Positioning)' },
  { value: 'megaphone', label: 'Megaphone (Marketing)' },
  { value: 'user_check', label: 'User Check (Conversion)' },
  { value: 'star', label: 'Star (Experience)' },
  { value: 'file_text', label: 'Document (Details)' },
  { value: 'message_square', label: 'Chat (Discussion)' },
  { value: 'compass', label: 'Compass (Direction)' },
];

export default function BuilderConsultationManager({
  onOpenLeads,
  onSaved,
}: {
  onOpenLeads?: () => void;
  onSaved?: () => void;
}) {
  const [subTab, setSubTab] = useState<BuilderSubTab>('hero');
  const [content, setContent] = useState<BuilderConsultationContent>(() =>
    mergeBuilderConsultationContent(DEFAULT_BUILDER_CONSULTATION_CONTENT)
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadContent = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/content/page_builder_consultation');
      if (res.ok) {
        const data = await res.json();
        setContent(mergeBuilderConsultationContent(data?.contentData));
      } else {
        const pubRes = await fetch('/api/content?key=page_builder_consultation');
        if (pubRes.ok) {
          const pubData = await pubRes.json();
          setContent(mergeBuilderConsultationContent(pubData?.contentData));
        }
      }
    } catch (err) {
      console.error('Failed to load builder consultation page content:', err);
      setFeedback({
        type: 'error',
        message: 'Could not load saved consultation page data from database.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      setFeedback(null);
      const res = await fetch('/api/admin/content/page_builder_consultation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Builder Consultation Page Content',
          contentData: content,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save changes');
      }
      setFeedback({
        type: 'success',
        message:
          'Builder Consultation page changes saved & published to /builder-consultation!',
      });
      setTimeout(() => setFeedback(null), 4000);
      if (onSaved) onSaved();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to save Builder Consultation page.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (
      !confirm(
        'Reset all Builder Consultation page fields back to default copy and images? Click "Save Changes" afterward to publish the reset.'
      )
    ) {
      return;
    }
    setContent(
      mergeBuilderConsultationContent(DEFAULT_BUILDER_CONSULTATION_CONTENT)
    );
    setFeedback({
      type: 'success',
      message: 'Defaults restored in editor. Click "Save Changes" to publish.',
    });
  };

  const handleImageUpload = async (
    file: File,
    fieldKey: string,
    onUrl: (url: string) => void
  ) => {
    try {
      setUploadingField(fieldKey);
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'image');

      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || 'Upload failed');
      }

      onUrl(data.url);
      setFeedback({
        type: 'success',
        message: 'Image uploaded! Remember to save changes.',
      });
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploadingField(null);
    }
  };

  const moveItem = <T,>(arr: T[], index: number, dir: 'up' | 'down'): T[] => {
    const nextIdx = dir === 'up' ? index - 1 : index + 1;
    if (nextIdx < 0 || nextIdx >= arr.length) return arr;
    const copy = [...arr];
    const tmp = copy[index];
    copy[index] = copy[nextIdx];
    copy[nextIdx] = tmp;
    return copy;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
        <RefreshCw className="w-8 h-8 animate-spin text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">
          Loading Builder Consultation Page CMS...
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Fetching live page sections and settings from database.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] tracking-wide uppercase">
              Page CMS
            </span>
            <span className="text-xs text-slate-400">
              Route: /builder-consultation
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Manage Builder Consultation Page
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit headlines, images, challenge cards, strategic pillars, About Me stats, form options &amp; WhatsApp settings without changing the page theme.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenLeads && (
            <button
              type="button"
              onClick={onOpenLeads}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>View Leads</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadContent}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Defaults</span>
          </button>
          <a
            href="/builder-consultation"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Live Page</span>
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-amber-500/20 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-xs font-semibold animate-in fade-in duration-200 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Sub-navigation Pills */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-xs flex flex-wrap gap-1.5">
        {(
          [
            { id: 'hero', label: 'Hero & Contact', icon: LayoutTemplate },
            { id: 'challenges', label: 'Real Challenges', icon: Sparkles },
            { id: 'help', label: 'How I Can Help', icon: Sliders },
            { id: 'about_process', label: 'About & Process', icon: Users },
            { id: 'form', label: 'Consultation Form', icon: MessageSquare },
            { id: 'bottom_seo', label: 'Bottom CTA & SEO', icon: FileText },
          ] as Array<{ id: BuilderSubTab; label: string; icon: any }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================
          SUB-TAB 1: HERO & CONTACT
          ======================================================== */}
      {subTab === 'hero' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Section 1: Hero Banner &amp; Direct Contact
              </h3>
              <p className="text-xs text-slate-500">
                Top dark-navy banner with headline, hero photo, CTA button, call number, and WhatsApp routing.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Hero'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Top Tagline / Eyebrow (use | to separate items with gold divider)
            </label>
            <input
              type="text"
              value={content.hero.eyebrowText}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  hero: { ...p.hero, eyebrowText: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Headline Line 1 (White)
              </label>
              <input
                type="text"
                value={content.hero.titleLine1}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, titleLine1: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Headline Line 2 (Gold Highlight)
              </label>
              <input
                type="text"
                value={content.hero.titleLine2}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, titleLine2: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Headline Line 3 (White)
              </label>
              <input
                type="text"
                value={content.hero.titleLine3}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, titleLine3: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hero Subheadline / Description
            </label>
            <textarea
              rows={2}
              value={content.hero.description}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  hero: { ...p.hero, description: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Primary CTA Button Text
              </label>
              <input
                type="text"
                value={content.hero.primaryCtaText}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, primaryCtaText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Display Text
              </label>
              <input
                type="text"
                value={content.hero.phoneDisplay}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, phoneDisplay: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Link (tel:)
              </label>
              <input
                type="text"
                value={content.hero.phoneHref}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, phoneHref: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                WhatsApp Number (with country code)
              </label>
              <input
                type="text"
                value={content.hero.whatsappNumber}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    hero: { ...p.hero, whatsappNumber: e.target.value },
                  }))
                }
                placeholder="919727027052"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Hero Image Upload + Preview */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-3">
              <div className="aspect-[5/4] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <img
                  src={content.hero.heroImage || '/images/sudhir-hero-final.jpg'}
                  alt={content.hero.heroImageAlt || 'Hero Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-9 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hero Image URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={content.hero.heroImage}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        hero: { ...p.hero, heroImage: e.target.value },
                      }))
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <label className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingField === 'heroImage' ? 'Uploading...' : 'Upload'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, 'heroImage', (url) =>
                            setContent((p) => ({
                              ...p,
                              hero: { ...p.hero, heroImage: url },
                            }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hero Image Alt Text (SEO)
                </label>
                <input
                  type="text"
                  value={content.hero.heroImageAlt}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      hero: { ...p.hero, heroImageAlt: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 2: THE REAL CHALLENGES
          ======================================================== */}
      {subTab === 'challenges' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Section 2: The Real Challenges
              </h3>
              <p className="text-xs text-slate-500">
                Manage the warm-cream challenges section and its cards.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setContent((p) => ({
                    ...p,
                    challenges: {
                      ...p.challenges,
                      visible: !p.challenges.visible,
                    },
                  }))
                }
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  content.challenges.visible !== false
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}
              >
                {content.challenges.visible !== false ? (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Section Visible
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Section Hidden
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Challenges'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={content.challenges.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: { ...p.challenges, eyebrow: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Heading Line 1
              </label>
              <input
                type="text"
                value={content.challenges.headingLine1}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: { ...p.challenges, headingLine1: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Heading Line 2
              </label>
              <input
                type="text"
                value={content.challenges.headingLine2}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: { ...p.challenges, headingLine2: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Right Intro Line 1
              </label>
              <input
                type="text"
                value={content.challenges.subtitleLine1}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: { ...p.challenges, subtitleLine1: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Right Intro Line 2
              </label>
              <input
                type="text"
                value={content.challenges.subtitleLine2}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: { ...p.challenges, subtitleLine2: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Decorative Skyline Image URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={content.challenges.backgroundImage}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      challenges: {
                        ...p.challenges,
                        backgroundImage: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
                <label className="px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, 'challengeBg', (url) =>
                          setContent((p) => ({
                            ...p,
                            challenges: { ...p.challenges, backgroundImage: url },
                          }))
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Challenge Cards List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Challenge Cards ({content.challenges.cards.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setContent((p) => ({
                    ...p,
                    challenges: {
                      ...p.challenges,
                      cards: [
                        ...p.challenges.cards,
                        {
                          icon: 'building',
                          title: 'New Challenge',
                          subtitle: 'Key bottleneck',
                          description: 'Describe this builder challenge.',
                        },
                      ],
                    },
                  }))
                }
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Card
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.challenges.cards.map((card, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Card #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            challenges: {
                              ...p.challenges,
                              cards: moveItem(p.challenges.cards, idx, 'up'),
                            },
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            challenges: {
                              ...p.challenges,
                              cards: moveItem(p.challenges.cards, idx, 'down'),
                            },
                          }))
                        }
                        disabled={idx === content.challenges.cards.length - 1}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {content.challenges.cards.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setContent((p) => ({
                              ...p,
                              challenges: {
                                ...p.challenges,
                                cards: p.challenges.cards.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            }))
                          }
                          className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          const cards = [...content.challenges.cards];
                          cards[idx] = { ...cards[idx], title: e.target.value };
                          setContent((p) => ({
                            ...p,
                            challenges: { ...p.challenges, cards },
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        value={card.subtitle}
                        onChange={(e) => {
                          const cards = [...content.challenges.cards];
                          cards[idx] = {
                            ...cards[idx],
                            subtitle: e.target.value,
                          };
                          setContent((p) => ({
                            ...p,
                            challenges: { ...p.challenges, cards },
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Icon
                    </label>
                    <select
                      value={card.icon}
                      onChange={(e) => {
                        const cards = [...content.challenges.cards];
                        cards[idx] = {
                          ...cards[idx],
                          icon: e.target.value as BuilderIconKey,
                        };
                        setContent((p) => ({
                          ...p,
                          challenges: { ...p.challenges, cards },
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={card.description}
                      onChange={(e) => {
                        const cards = [...content.challenges.cards];
                        cards[idx] = {
                          ...cards[idx],
                          description: e.target.value,
                        };
                        setContent((p) => ({
                          ...p,
                          challenges: { ...p.challenges, cards },
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bottom Highlight Bold Text
              </label>
              <input
                type="text"
                value={content.challenges.bottomHighlightBold}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: {
                      ...p.challenges,
                      bottomHighlightBold: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bottom Highlight Continuation
              </label>
              <input
                type="text"
                value={content.challenges.bottomHighlightText}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: {
                      ...p.challenges,
                      bottomHighlightText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bottom Action Link Text
              </label>
              <input
                type="text"
                value={content.challenges.bottomCtaText}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    challenges: {
                      ...p.challenges,
                      bottomCtaText: e.target.value,
                    },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 3: HOW I CAN HELP
          ======================================================== */}
      {subTab === 'help' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Section 3: How I Can Help (Strategic Pillars)
              </h3>
              <p className="text-xs text-slate-500">
                Dark navy advisory pillars showcasing how Sudhir Prajapati helps builders grow sales.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setContent((p) => ({
                    ...p,
                    help: { ...p.help, visible: !p.help.visible },
                  }))
                }
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  content.help.visible !== false
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}
              >
                {content.help.visible !== false ? (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Section Visible
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Section Hidden
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Section'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={content.help.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    help: { ...p.help, eyebrow: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Heading Line 1
              </label>
              <input
                type="text"
                value={content.help.headingLine1}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    help: { ...p.help, headingLine1: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Heading Line 2
              </label>
              <input
                type="text"
                value={content.help.headingLine2}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    help: { ...p.help, headingLine2: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Strategic Pillars ({content.help.pillars.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setContent((p) => ({
                    ...p,
                    help: {
                      ...p.help,
                      pillars: [
                        ...p.help.pillars,
                        {
                          icon: 'target',
                          title: 'New Pillar',
                          description: 'Describe how this pillar helps.',
                        },
                      ],
                    },
                  }))
                }
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Pillar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.help.pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Pillar #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            help: {
                              ...p.help,
                              pillars: moveItem(p.help.pillars, idx, 'up'),
                            },
                          }))
                        }
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            help: {
                              ...p.help,
                              pillars: moveItem(p.help.pillars, idx, 'down'),
                            },
                          }))
                        }
                        disabled={idx === content.help.pillars.length - 1}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {content.help.pillars.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setContent((p) => ({
                              ...p,
                              help: {
                                ...p.help,
                                pillars: p.help.pillars.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            }))
                          }
                          className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={pillar.title}
                        onChange={(e) => {
                          const pillars = [...content.help.pillars];
                          pillars[idx] = {
                            ...pillars[idx],
                            title: e.target.value,
                          };
                          setContent((p) => ({
                            ...p,
                            help: { ...p.help, pillars },
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Icon
                      </label>
                      <select
                        value={pillar.icon}
                        onChange={(e) => {
                          const pillars = [...content.help.pillars];
                          pillars[idx] = {
                            ...pillars[idx],
                            icon: e.target.value as BuilderIconKey,
                          };
                          setContent((p) => ({
                            ...p,
                            help: { ...p.help, pillars },
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={pillar.description}
                      onChange={(e) => {
                        const pillars = [...content.help.pillars];
                        pillars[idx] = {
                          ...pillars[idx],
                          description: e.target.value,
                        };
                        setContent((p) => ({
                          ...p,
                          help: { ...p.help, pillars },
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 4: ABOUT ME & HOW IT WORKS
          ======================================================== */}
      {subTab === 'about_process' && (
        <div className="space-y-6">
          {/* Card 1: About Me */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Section 4A: About Me &amp; Metric Stats
                </h3>
                <p className="text-xs text-slate-500">
                  Consultant portrait, bio paragraphs, and key experience metrics.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      about: { ...p.about, visible: !p.about.visible },
                    }))
                  }
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    content.about.visible !== false
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {content.about.visible !== false ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save About'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Eyebrow
                </label>
                <input
                  type="text"
                  value={content.about.eyebrow}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      about: { ...p.about, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Heading Line 1
                </label>
                <input
                  type="text"
                  value={content.about.headingLine1}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      about: { ...p.about, headingLine1: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Heading Line 2
                </label>
                <input
                  type="text"
                  value={content.about.headingLine2}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      about: { ...p.about, headingLine2: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            {/* Portrait Photo + Bio */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="md:col-span-3 flex flex-col items-center gap-2">
                <div className="w-32 aspect-[4/5] rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <img
                    src={content.about.image || '/images/sudhir-about-final.jpg'}
                    alt={content.about.imageAlt || 'About preview'}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <label className="w-full px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingField === 'aboutImage' ? 'Uploading...' : 'Upload Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, 'aboutImage', (url) =>
                          setContent((p) => ({
                            ...p,
                            about: { ...p.about, image: url },
                          }))
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <div className="md:col-span-9 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Photo URL
                    </label>
                    <input
                      type="text"
                      value={content.about.image}
                      onChange={(e) =>
                        setContent((p) => ({
                          ...p,
                          about: { ...p.about, image: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Photo Alt Text
                    </label>
                    <input
                      type="text"
                      value={content.about.imageAlt}
                      onChange={(e) =>
                        setContent((p) => ({
                          ...p,
                          about: { ...p.about, imageAlt: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bio Paragraph 1
                  </label>
                  <textarea
                    rows={2}
                    value={content.about.paragraph1}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        about: { ...p.about, paragraph1: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bio Paragraph 2
                  </label>
                  <textarea
                    rows={2}
                    value={content.about.paragraph2}
                    onChange={(e) =>
                      setContent((p) => ({
                        ...p,
                        about: { ...p.about, paragraph2: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div>
              <span className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                Highlight Metric Stats (3 Columns)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {content.about.stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-600">
                        Stat #{idx + 1}
                      </span>
                      <select
                        value={stat.icon}
                        onChange={(e) => {
                          const stats = [...content.about.stats];
                          stats[idx] = {
                            ...stats[idx],
                            icon: e.target.value as BuilderIconKey,
                          };
                          setContent((p) => ({
                            ...p,
                            about: { ...p.about, stats },
                          }));
                        }}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => {
                        const stats = [...content.about.stats];
                        stats[idx] = { ...stats[idx], value: e.target.value };
                        setContent((p) => ({
                          ...p,
                          about: { ...p.about, stats },
                        }));
                      }}
                      placeholder="Value (e.g. 15+)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-bold"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const stats = [...content.about.stats];
                        stats[idx] = { ...stats[idx], label: e.target.value };
                        setContent((p) => ({
                          ...p,
                          about: { ...p.about, stats },
                        }));
                      }}
                      placeholder="Label"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: How It Works */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Section 4B: How It Works (Consultation Process)
                </h3>
                <p className="text-xs text-slate-500">
                  Step-by-step numbered process shown below About Me.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      howItWorks: {
                        ...p.howItWorks,
                        visible: !p.howItWorks.visible,
                      },
                    }))
                  }
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    content.howItWorks.visible !== false
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {content.howItWorks.visible !== false ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      howItWorks: {
                        ...p.howItWorks,
                        steps: [
                          ...p.howItWorks.steps,
                          {
                            icon: 'compass',
                            title: 'New Step',
                            description: 'Describe this step.',
                          },
                        ],
                      },
                    }))
                  }
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Step
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Eyebrow
                </label>
                <input
                  type="text"
                  value={content.howItWorks.eyebrow}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      howItWorks: { ...p.howItWorks, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={content.howItWorks.heading}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      howItWorks: { ...p.howItWorks, heading: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.howItWorks.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Step #{idx + 1}
                    </span>
                    {content.howItWorks.steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            howItWorks: {
                              ...p.howItWorks,
                              steps: p.howItWorks.steps.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="p-1 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <select
                    value={step.icon}
                    onChange={(e) => {
                      const steps = [...content.howItWorks.steps];
                      steps[idx] = {
                        ...steps[idx],
                        icon: e.target.value as BuilderIconKey,
                      };
                      setContent((p) => ({
                        ...p,
                        howItWorks: { ...p.howItWorks, steps },
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => {
                      const steps = [...content.howItWorks.steps];
                      steps[idx] = { ...steps[idx], title: e.target.value };
                      setContent((p) => ({
                        ...p,
                        howItWorks: { ...p.howItWorks, steps },
                      }));
                    }}
                    placeholder="Step title"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) => {
                      const steps = [...content.howItWorks.steps];
                      steps[idx] = { ...steps[idx], description: e.target.value };
                      setContent((p) => ({
                        ...p,
                        howItWorks: { ...p.howItWorks, steps },
                      }));
                    }}
                    placeholder="Step description"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 5: CONSULTATION FORM & DROPDOWN OPTIONS
          ======================================================== */}
      {subTab === 'form' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Section 4C: Consultation Form &amp; Dropdown Options
              </h3>
              <p className="text-xs text-slate-500">
                Customize form headings, submit text, success message, and dropdown choices (leads automatically save to Builder Leads).
              </p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Form'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={content.form.eyebrow}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, eyebrow: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Form Heading
              </label>
              <input
                type="text"
                value={content.form.heading}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, heading: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Form Subtitle
            </label>
            <textarea
              rows={2}
              value={content.form.subtitle}
              onChange={(e) =>
                setContent((p) => ({
                  ...p,
                  form: { ...p.form, subtitle: e.target.value },
                }))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Submit Button Text
              </label>
              <input
                type="text"
                value={content.form.submitButtonText}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, submitButtonText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confidentiality Note
              </label>
              <input
                type="text"
                value={content.form.confidentialityText}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, confidentialityText: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Success Heading
              </label>
              <input
                type="text"
                value={content.form.successTitle}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, successTitle: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
              <label className="flex items-center gap-2 mt-3 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={content.form.redirectToWhatsapp !== false}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      form: {
                        ...p.form,
                        redirectToWhatsapp: e.target.checked,
                      },
                    }))
                  }
                  className="rounded border-slate-300"
                />
                <span>Open WhatsApp chat on submission</span>
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Success Message (use {'{name}'} for submitter&apos;s name)
              </label>
              <textarea
                rows={3}
                value={content.form.successMessage}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    form: { ...p.form, successMessage: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
            </div>
          </div>

          {/* Dropdown Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Project Stages */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Current Project Stage Options ({content.form.projectStages.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      form: {
                        ...p.form,
                        projectStages: [...p.form.projectStages, 'New Stage'],
                      },
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {content.form.projectStages.map((st, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={st}
                      onChange={(e) => {
                        const list = [...content.form.projectStages];
                        list[idx] = e.target.value;
                        setContent((p) => ({
                          ...p,
                          form: { ...p.form, projectStages: list },
                        }));
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                    {content.form.projectStages.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            form: {
                              ...p.form,
                              projectStages: p.form.projectStages.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="p-2 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Main Challenges */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Main Challenge Options ({content.form.mainChallenges.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      form: {
                        ...p.form,
                        mainChallenges: [
                          ...p.form.mainChallenges,
                          'New Challenge Option',
                        ],
                      },
                    }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {content.form.mainChallenges.map((ch, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ch}
                      onChange={(e) => {
                        const list = [...content.form.mainChallenges];
                        list[idx] = e.target.value;
                        setContent((p) => ({
                          ...p,
                          form: { ...p.form, mainChallenges: list },
                        }));
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                    {content.form.mainChallenges.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setContent((p) => ({
                            ...p,
                            form: {
                              ...p.form,
                              mainChallenges: p.form.mainChallenges.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        className="p-2 rounded-lg hover:bg-rose-100 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          SUB-TAB 6: BOTTOM CTA & SEO METADATA
          ======================================================== */}
      {subTab === 'bottom_seo' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Section 5: Bottom Call-to-Action Banner
                </h3>
                <p className="text-xs text-slate-500">
                  Closing dark banner with skyline graphic and scroll-to-form button.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setContent((p) => ({
                      ...p,
                      bottomCta: {
                        ...p.bottomCta,
                        visible: !p.bottomCta.visible,
                      },
                    }))
                  }
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    content.bottomCta.visible !== false
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {content.bottomCta.visible !== false ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Eyebrow
                </label>
                <input
                  type="text"
                  value={content.bottomCta.eyebrow}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      bottomCta: { ...p.bottomCta, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  CTA Button Text
                </label>
                <input
                  type="text"
                  value={content.bottomCta.ctaText}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      bottomCta: { ...p.bottomCta, ctaText: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Banner Heading
              </label>
              <input
                type="text"
                value={content.bottomCta.heading}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    bottomCta: { ...p.bottomCta, heading: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Banner Description
              </label>
              <textarea
                rows={2}
                value={content.bottomCta.description}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    bottomCta: { ...p.bottomCta, description: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Right Skyline Background Image URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={content.bottomCta.backgroundImage}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      bottomCta: {
                        ...p.bottomCta,
                        backgroundImage: e.target.value,
                      },
                    }))
                  }
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
                <label className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingField === 'bottomBg' ? 'Uploading...' : 'Upload'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageUpload(f, 'bottomBg', (url) =>
                          setContent((p) => ({
                            ...p,
                            bottomCta: { ...p.bottomCta, backgroundImage: url },
                          }))
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Page SEO Metadata */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Page SEO Metadata (/builder-consultation)
              </h3>
              <p className="text-xs text-slate-500">
                Browser tab title and meta description served for this page.
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={content.seo.metaTitle}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    seo: { ...p.seo, metaTitle: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={content.seo.metaDescription}
                onChange={(e) =>
                  setContent((p) => ({
                    ...p,
                    seo: { ...p.seo, metaDescription: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
