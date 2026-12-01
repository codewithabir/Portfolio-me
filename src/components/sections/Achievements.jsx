import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import SectionHeader from '../common/SectionHeader';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import {
  Trophy,
  Award,
  Medal,
  Calendar,
  MapPin,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  ZoomIn,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const resolveAssetUrl = (src) => {
  if (!src) return src;
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const clean = src.replace(/^\.?\//, '');
  const appBase = window.location.pathname
    .replace(/\/admin\/?$/i, '')
    .replace(/\/+$/, '');
  return `${appBase}/${clean}`;
};

const isPdfAttachment = (url = '', fileName = '') =>
  /^data:application\/pdf/i.test(url) ||
  /\.pdf(\?.*)?$/i.test(url) ||
  /\.pdf$/i.test(fileName);

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Certification':
      return Award;
    case 'Award & Honor':
      return Medal;
    case 'Workshop & Event':
      return Calendar;
    case 'Competition':
    default:
      return Trophy;
  }
};

const Achievements = () => {
  const { achievementsData = [] } = usePortfolioData();
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewerIndex, setViewerIndex] = useState(null);

  const indexedAchievements = achievementsData.map((achievement, origIdx) => ({
    ...achievement,
    _origIdx: origIdx
  }));

  const categories = [
    'All',
    ...Array.from(new Set(achievementsData.map((a) => a.category).filter(Boolean)))
  ];
  const effectiveCategory = categories.includes(activeCategory) ? activeCategory : 'All';

  const visibleAchievements =
    effectiveCategory === 'All'
      ? indexedAchievements
      : indexedAchievements.filter((a) => a.category === effectiveCategory);

  const allAttachments = indexedAchievements.flatMap((achievement) =>
    (achievement.attachments || []).map((att, attIdx) => ({
      ...att,
      key: att.id || `ach-${achievement._origIdx}-att-${attIdx}`,
      achievementTitle: achievement.title,
      achievementCategory: achievement.category
    }))
  );

  const openViewerByKey = (key) => {
    const idx = allAttachments.findIndex((item) => item.key === key);
    if (idx !== -1) {
      setViewerIndex(idx);
    }
  };

  useEffect(() => {
    if (viewerIndex === null || allAttachments.length === 0) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setViewerIndex(null);
      } else if (e.key === 'ArrowLeft' && allAttachments.length > 1) {
        setViewerIndex((prev) =>
          prev === null ? null : (prev - 1 + allAttachments.length) % allAttachments.length
        );
      } else if (e.key === 'ArrowRight' && allAttachments.length > 1) {
        setViewerIndex((prev) =>
          prev === null ? null : (prev + 1) % allAttachments.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewerIndex, allAttachments.length]);

  const currentViewerItem =
    viewerIndex !== null && allAttachments[viewerIndex]
      ? allAttachments[viewerIndex]
      : null;

  const currentResolvedUrl = currentViewerItem
    ? resolveAssetUrl(currentViewerItem.url)
    : '';
  const isCurrentDataUrl = /^data:/i.test(currentResolvedUrl);

  return (
    <section className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          pill="Milestones & Credentials"
          title="Competitions, Certifications &"
          highlightedTitle="Achievements"
          subtitle="Competitions attended, technical certifications earned, awards, and verified supporting documents."
        />

        {/* Category Filter Pills */}
        {achievementsData.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((category) => {
              const isActive = effectiveCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-red-600 text-white border border-red-500 shadow-md shadow-red-600/25'
                      : 'bg-red-50/80 dark:bg-[#180C10] text-slate-600 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50 hover:border-red-500/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Achievements Cards or Empty State */}
        {achievementsData.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 sm:p-12 border border-dashed border-red-300/70 dark:border-red-800/50 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-600 dark:text-red-400 mx-auto mb-4">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
              Competitions, Certifications & Awards
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Competition participations, verified certificates, and honor credentials appear here as they are published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {visibleAchievements.map((achievement) => {
              const CategoryIcon = getCategoryIcon(achievement.category);
              const cardAttachments = (achievement.attachments || []).map((att, attIdx) => ({
                ...att,
                key: att.id || `ach-${achievement._origIdx}-att-${attIdx}`
              }));
              const imageAttachments = cardAttachments.filter((a) => a.type === 'image');
              const docAttachments = cardAttachments.filter((a) => a.type !== 'image');
              const leadImage = imageAttachments[0];
              const extraImages = imageAttachments.slice(1);
              const hasCredentialUrl = Boolean(achievement.credentialUrl?.trim());

              return (
                <div
                  key={achievement.id || achievement._origIdx}
                  className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-red-200/80 dark:border-red-900/45 flex flex-col transition-all duration-300"
                >
                  {/* Top Lead Certificate / Competition Photo Banner */}
                  {leadImage && (
                    <button
                      type="button"
                      onClick={() => openViewerByKey(leadImage.key)}
                      title={leadImage.title || 'View fullscreen'}
                      className="aspect-[16/9] w-full relative overflow-hidden bg-red-50/70 dark:bg-[#140B0E] border-b border-red-200/60 dark:border-red-900/40 group/img cursor-pointer text-left"
                    >
                      <img
                        src={resolveAssetUrl(leadImage.url)}
                        alt={leadImage.title || achievement.title || 'Achievement visual'}
                        className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-80 group-hover/img:opacity-95 transition-opacity" />

                      {imageAttachments.length > 1 && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-[11px] font-mono text-white backdrop-blur-xs">
                          <ImageIcon className="w-3 h-3" />
                          <span>+{imageAttachments.length - 1} more</span>
                        </span>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-white truncate">
                          {leadImage.title || 'Certificate / Photo'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-[11px] font-medium text-white backdrop-blur-xs shrink-0">
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>View Fullscreen</span>
                        </span>
                      </div>
                    </button>
                  )}

                  {/* Card Content */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Top Category + Result/Status Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20">
                          <CategoryIcon className="w-3.5 h-3.5" />
                          <span>{achievement.category || 'Achievement'}</span>
                        </span>

                        {achievement.badge && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-red-600/10 dark:bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/25">
                            <Sparkles className="w-3 h-3" />
                            <span>{achievement.badge}</span>
                          </span>
                        )}
                      </div>

                      {/* Title & Issuer */}
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 leading-snug">
                        {achievement.title}
                      </h3>

                      {achievement.issuer && (
                        <div className="text-sm font-semibold text-red-600 dark:text-red-400 font-mono mb-3">
                          {achievement.issuer}
                        </div>
                      )}

                      {/* Date & Location Metadata */}
                      {(achievement.date || achievement.location) && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-zinc-400 mb-4 font-mono">
                          {achievement.date && (
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-red-500" />
                              <span>{achievement.date}</span>
                            </span>
                          )}
                          {achievement.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-red-500" />
                              <span>{achievement.location}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Description */}
                      {achievement.description && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed mb-4">
                          {achievement.description}
                        </p>
                      )}

                      {/* Skill / Topic Tags */}
                      {achievement.tags && achievement.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {achievement.tags.map((tag, tagIdx) => (
                            <span
                              key={`${tag}-${tagIdx}`}
                              className="px-2.5 py-1 rounded-lg bg-red-50/80 dark:bg-[#1A0C11] border border-red-200/70 dark:border-red-900/45 text-[11px] font-mono text-slate-700 dark:text-zinc-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Attachments, Document Chips & External Credential Link */}
                    {(extraImages.length > 0 || docAttachments.length > 0 || hasCredentialUrl) && (
                      <div className="pt-4 mt-2 border-t border-red-100 dark:border-red-900/40 space-y-3">
                        {extraImages.length > 0 && (
                          <div className="grid grid-cols-4 gap-2">
                            {extraImages.map((imgItem) => (
                              <button
                                key={imgItem.key}
                                type="button"
                                onClick={() => openViewerByKey(imgItem.key)}
                                title={imgItem.title || 'View photo'}
                                className="h-14 rounded-xl overflow-hidden border border-red-200/80 dark:border-red-900/50 relative group/thumb cursor-pointer bg-red-50/50 dark:bg-[#180C10]"
                              >
                                <img
                                  src={resolveAssetUrl(imgItem.url)}
                                  alt={imgItem.title || 'Additional certificate photo'}
                                  className="w-full h-full object-cover group-hover/thumb:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-white">
                                  <ZoomIn className="w-3.5 h-3.5" />
                                </div>
                              </button>
                            ))}
                          </div>
                        )}

                        {docAttachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {docAttachments.map((docItem) => (
                              <button
                                key={docItem.key}
                                type="button"
                                onClick={() => openViewerByKey(docItem.key)}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-50/80 dark:bg-[#180C10] border border-red-200/80 dark:border-red-900/50 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:border-red-500/50 transition-all cursor-pointer max-w-full"
                              >
                                <FileText className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                                <span className="truncate">
                                  {docItem.title || docItem.fileName || 'Supporting Document'}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {hasCredentialUrl && (
                          <div>
                            <a
                              href={resolveAssetUrl(achievement.credentialUrl.trim())}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Verify Credential</span>
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Portaled Fullscreen Certificate & Supporting Document Lightbox */}
      {currentViewerItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{ colorScheme: 'dark' }}
            className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-md flex flex-col overscroll-contain animate-in fade-in duration-200"
            onClick={() => setViewerIndex(null)}
          >
            {/* Top Viewer Bar */}
            <div
              className="px-4 sm:px-6 py-3.5 bg-black/80 border-b border-zinc-800 flex items-center justify-between gap-4 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-bold text-white truncate">
                  {currentViewerItem.title || currentViewerItem.fileName || 'Document'}
                </h4>
                <p className="text-xs font-mono text-zinc-400 truncate">
                  {currentViewerItem.achievementTitle} · {viewerIndex + 1} / {allAttachments.length}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={currentResolvedUrl}
                  download={
                    isCurrentDataUrl
                      ? currentViewerItem.fileName || currentViewerItem.title || 'document'
                      : undefined
                  }
                  target={isCurrentDataUrl ? undefined : '_blank'}
                  rel={isCurrentDataUrl ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 hover:bg-zinc-800 text-xs font-medium transition-colors"
                >
                  {isCurrentDataUrl ? (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </>
                  )}
                </a>
                <button
                  type="button"
                  onClick={() => setViewerIndex(null)}
                  className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Close viewer (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Viewer Stage */}
            <div
              className="flex-1 min-h-0 relative flex items-center justify-center p-4 sm:p-8"
              onClick={() => setViewerIndex(null)}
            >
              {allAttachments.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewerIndex(
                      (viewerIndex - 1 + allAttachments.length) % allAttachments.length
                    );
                  }}
                  className="absolute left-3 sm:left-6 z-10 p-2.5 rounded-full bg-black/80 border border-zinc-700 text-white hover:bg-zinc-900 transition-colors cursor-pointer"
                  title="Previous item (Left arrow)"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div
                className="flex items-center justify-center w-full max-w-5xl max-h-full"
                onClick={(e) => e.stopPropagation()}
              >
                {currentViewerItem.type === 'image' ? (
                  <img
                    src={currentResolvedUrl}
                    alt={currentViewerItem.title || 'Certificate preview'}
                    className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl border border-zinc-800"
                  />
                ) : isPdfAttachment(currentResolvedUrl, currentViewerItem.fileName) ? (
                  <iframe
                    src={currentResolvedUrl}
                    title={currentViewerItem.title || 'PDF document preview'}
                    className="w-full max-w-4xl h-[78vh] rounded-xl bg-white border border-zinc-800"
                  />
                ) : (
                  <div className="max-w-md w-full rounded-2xl bg-[#0B0608] border border-red-900/50 p-8 text-center space-y-4 shadow-2xl">
                    <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto">
                      <FileText className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <h5 className="text-base font-bold text-white">
                        {currentViewerItem.title || 'Supporting Document'}
                      </h5>
                      {currentViewerItem.fileName && (
                        <p className="text-xs font-mono text-zinc-400 truncate">
                          {currentViewerItem.fileName}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      This document format cannot be rendered directly inline. Open or download it to inspect the full file.
                    </p>
                    <a
                      href={currentResolvedUrl}
                      download={
                        isCurrentDataUrl
                          ? currentViewerItem.fileName || currentViewerItem.title || 'document'
                          : undefined
                      }
                      target={isCurrentDataUrl ? undefined : '_blank'}
                      rel={isCurrentDataUrl ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
                    >
                      {isCurrentDataUrl ? (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Download Document</span>
                        </>
                      ) : (
                        <>
                          <ExternalLink className="w-4 h-4" />
                          <span>Open / Download Document</span>
                        </>
                      )}
                    </a>
                  </div>
                )}
              </div>

              {allAttachments.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewerIndex((viewerIndex + 1) % allAttachments.length);
                  }}
                  className="absolute right-3 sm:right-6 z-10 p-2.5 rounded-full bg-black/80 border border-zinc-700 text-white hover:bg-zinc-900 transition-colors cursor-pointer"
                  title="Next item (Right arrow)"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default Achievements;
