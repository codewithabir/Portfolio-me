import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Check,
  Trophy,
  ChevronDown,
  ChevronUp,
  Upload,
  FileText,
  Image as ImageIcon,
  Link2,
  Tag
} from 'lucide-react';

const MAX_DOC_BYTES = 1.5 * 1024 * 1024;
const MAX_IMAGE_DIM = 1400;

const createId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const stripExtension = (fileName) => {
  if (!fileName) return 'Certificate Document';
  const lastDot = fileName.lastIndexOf('.');
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
};

const inferAttachmentType = (url, selectedType = 'auto') => {
  if (selectedType === 'image' || selectedType === 'document') {
    return selectedType;
  }
  if (
    /^data:image\//i.test(url) ||
    /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(url)
  ) {
    return 'image';
  }
  return 'document';
};

const resolvePreviewUrl = (src) => {
  if (!src) return src;
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const clean = src.replace(/^\.?\//, '');
  const appBase = window.location.pathname
    .replace(/\/admin\/?$/i, '')
    .replace(/\/+$/, '');
  return `${appBase}/${clean}`;
};

const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });

const compressRasterImage = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        const maxSide = Math.max(width, height);
        if (maxSide > MAX_IMAGE_DIM) {
          const scale = MAX_IMAGE_DIM / maxSide;
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          readFileAsDataURL(file).then(resolve, reject);
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let dataUrl = canvas.toDataURL('image/webp', 0.84);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        }
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to process image "${file.name}".`));
    };

    img.src = objectUrl;
  });

const processUploadedFile = async (file) => {
  const title = stripExtension(file.name);

  if (file.type?.startsWith('image/')) {
    if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
      if (file.size > MAX_DOC_BYTES) {
        throw new Error(
          `"${file.name}" exceeds 1.5 MB browser storage limit. Optimize the file or paste an external URL below.`
        );
      }
      const url = await readFileAsDataURL(file);
      return {
        id: createId('att'),
        title,
        url,
        type: 'image',
        fileName: file.name
      };
    }

    const compressedUrl = await compressRasterImage(file);
    return {
      id: createId('att'),
      title,
      url: compressedUrl,
      type: 'image',
      fileName: file.name
    };
  }

  if (file.size > MAX_DOC_BYTES) {
    throw new Error(
      'File exceeds 1.5 MB browser storage limit. Upload an image/screenshot of the certificate or paste a hosted PDF / Google Drive link below.'
    );
  }

  const url = await readFileAsDataURL(file);
  return {
    id: createId('att'),
    title,
    url,
    type: 'document',
    fileName: file.name
  };
};

const AchievementsTab = ({ achievementsData = [], onSave }) => {
  const [achievements, setAchievements] = useState([...achievementsData]);
  const [expandedIndex, setExpandedIndex] = useState(
    achievementsData.length > 0 ? 0 : -1
  );
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [tagDrafts, setTagDrafts] = useState({});
  const [linkDrafts, setLinkDrafts] = useState({});

  const markDirty = () => {
    setHasUnsavedChanges(true);
  };

  const handleFieldChange = (index, field, value) => {
    setAchievements((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    markDirty();
  };

  const handleAddNewAchievement = () => {
    const newEntry = {
      id: createId('ach'),
      title: 'New Competition or Certification',
      category: 'Competition',
      issuer: '',
      date: '',
      badge: '',
      location: '',
      credentialUrl: '',
      description: '',
      tags: [],
      attachments: []
    };
    setAchievements((prev) => [newEntry, ...prev]);
    setExpandedIndex(0);
    setUploadError(null);
    markDirty();
  };

  const handleDeleteAchievement = (index) => {
    setAchievements((prev) => prev.filter((_, i) => i !== index));
    if (expandedIndex === index) {
      setExpandedIndex(-1);
    } else if (expandedIndex > index) {
      setExpandedIndex(expandedIndex - 1);
    }
    setUploadError(null);
    markDirty();
  };

  const handleAddTag = (achIndex) => {
    const raw = (tagDrafts[achIndex] || '').trim();
    if (!raw) return;

    setAchievements((prev) => {
      const updated = [...prev];
      const existing = updated[achIndex].tags || [];
      updated[achIndex] = { ...updated[achIndex], tags: [...existing, raw] };
      return updated;
    });
    setTagDrafts((prev) => ({ ...prev, [achIndex]: '' }));
    markDirty();
  };

  const handleRemoveTag = (achIndex, tagIndex) => {
    setAchievements((prev) => {
      const updated = [...prev];
      const filtered = (updated[achIndex].tags || []).filter(
        (_, i) => i !== tagIndex
      );
      updated[achIndex] = { ...updated[achIndex], tags: filtered };
      return updated;
    });
    markDirty();
  };

  const handleFilesSelected = async (achIndex, fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploadingIdx(achIndex);
    setUploadError(null);

    try {
      const processed = [];
      const errors = [];

      for (const file of files) {
        try {
          const item = await processUploadedFile(file);
          processed.push(item);
        } catch (err) {
          errors.push(err?.message || `Failed to attach "${file.name}".`);
        }
      }

      if (processed.length > 0) {
        setAchievements((prev) => {
          const updated = [...prev];
          const existing = updated[achIndex].attachments || [];
          updated[achIndex] = {
            ...updated[achIndex],
            attachments: [...existing, ...processed]
          };
          return updated;
        });
        markDirty();
      }

      if (errors.length > 0) {
        setUploadError({ index: achIndex, message: errors.join(' ') });
      }
    } finally {
      setUploadingIdx(null);
    }
  };

  const updateLinkDraft = (achIndex, patch) => {
    setLinkDrafts((prev) => {
      const current = prev[achIndex] || { title: '', url: '', type: 'auto' };
      return { ...prev, [achIndex]: { ...current, ...patch } };
    });
  };

  const handleAddLinkAttachment = (achIndex) => {
    const draft = linkDrafts[achIndex] || { title: '', url: '', type: 'auto' };
    const cleanUrl = draft.url.trim();
    if (!cleanUrl) {
      setUploadError({
        index: achIndex,
        message: 'Please enter an image URL, PDF path, or credential link.'
      });
      return;
    }

    const cleanTitle =
      draft.title.trim() ||
      stripExtension(cleanUrl.split('/').pop()?.split('?')[0]) ||
      'Certificate / Supporting Document';

    const newAttachment = {
      id: createId('att'),
      title: cleanTitle,
      url: cleanUrl,
      type: inferAttachmentType(cleanUrl, draft.type)
    };

    setAchievements((prev) => {
      const updated = [...prev];
      const existing = updated[achIndex].attachments || [];
      updated[achIndex] = {
        ...updated[achIndex],
        attachments: [...existing, newAttachment]
      };
      return updated;
    });

    setUploadError(null);
    updateLinkDraft(achIndex, { title: '', url: '', type: 'auto' });
    markDirty();
  };

  const handleAttachmentTitleChange = (achIndex, attIndex, value) => {
    setAchievements((prev) => {
      const updated = [...prev];
      const attachments = [...(updated[achIndex].attachments || [])];
      attachments[attIndex] = { ...attachments[attIndex], title: value };
      updated[achIndex] = { ...updated[achIndex], attachments };
      return updated;
    });
    markDirty();
  };

  const handleRemoveAttachment = (achIndex, attIndex) => {
    setAchievements((prev) => {
      const updated = [...prev];
      const attachments = (updated[achIndex].attachments || []).filter(
        (_, i) => i !== attIndex
      );
      updated[achIndex] = { ...updated[achIndex], attachments };
      return updated;
    });
    markDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(achievements);
    setHasUnsavedChanges(false);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      {showSavedToast && (
        <div className="p-3 bg-zinc-900 border border-zinc-700 text-white rounded-xl flex items-center gap-2 text-sm font-medium animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>Achievements & certificates successfully updated in live site!</span>
        </div>
      )}

      {/* Top Static Notice & Add New Achievement CTA */}
      <div className="p-4 rounded-xl border border-zinc-800 bg-[#060606] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-zinc-400 leading-relaxed">
          Club roles in <span className="text-zinc-200 font-medium">Activities</span> remain static. Add or manage dynamic competitions, certifications, and awards below.
        </p>
        <button
          type="button"
          onClick={handleAddNewAchievement}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Achievement</span>
        </button>
      </div>

      {/* Achievements Accordion List */}
      {achievements.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-zinc-800 bg-[#050505] text-center space-y-2">
          <Trophy className="w-6 h-6 text-zinc-400 mx-auto" />
          <p className="text-xs text-zinc-400">
            No achievements yet. Click <span className="text-white font-medium">+ Add New Achievement</span> above to add a competition, certificate, or award.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {achievements.map((ach, idx) => {
            const isExpanded = expandedIndex === idx;
            const attachments = ach.attachments || [];
            const tags = ach.tags || [];
            const draft = linkDrafts[idx] || { title: '', url: '', type: 'auto' };

            return (
              <div
                key={ach.id || idx}
                className="rounded-xl border border-zinc-800/90 bg-[#060606] overflow-hidden transition-all"
              >
                {/* Accordion Header */}
                <div
                  className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#0C0C0C] transition-colors"
                  onClick={() => setExpandedIndex(isExpanded ? -1 : idx)}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shrink-0">
                      <Trophy className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-white truncate">
                          {ach.title || 'Untitled Achievement'}
                        </h4>
                        {ach.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-200">
                            {ach.badge}
                          </span>
                        )}
                        {attachments.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-300">
                            {attachments.length} {attachments.length === 1 ? 'file' : 'files'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 truncate">
                        {ach.category || 'Competition'} · {ach.date || 'No date'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAchievement(idx);
                      }}
                      className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                      title="Delete achievement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400" />
                    )}
                  </div>
                </div>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="p-4 border-t border-zinc-800/90 space-y-4 bg-black">
                    {/* Row 1: Title & Category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Achievement / Competition / Certificate Title
                        </label>
                        <input
                          type="text"
                          value={ach.title || ''}
                          onChange={(e) => handleFieldChange(idx, 'title', e.target.value)}
                          placeholder="e.g. ICPC Regional Preliminary / AWS Certified"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Category
                        </label>
                        <select
                          value={ach.category || 'Competition'}
                          onChange={(e) => handleFieldChange(idx, 'category', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0C0C0C] border border-zinc-800 text-zinc-200 text-xs focus:border-zinc-400 focus:outline-none"
                        >
                          <option value="Competition" className="bg-black text-white">Competition</option>
                          <option value="Certification" className="bg-black text-white">Certification</option>
                          <option value="Award & Honor" className="bg-black text-white">Award & Honor</option>
                          <option value="Workshop & Event" className="bg-black text-white">Workshop & Event</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 2: Issuer & Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Organizer / Issuing Organization
                        </label>
                        <input
                          type="text"
                          value={ach.issuer || ''}
                          onChange={(e) => handleFieldChange(idx, 'issuer', e.target.value)}
                          placeholder="e.g. BUET / Coursera / NITER Computer Club"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Date / Year
                        </label>
                        <input
                          type="text"
                          value={ach.date || ''}
                          onChange={(e) => handleFieldChange(idx, 'date', e.target.value)}
                          placeholder="e.g. Nov 2026"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                      </div>
                    </div>

                    {/* Row 3: Result Badge & Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Result / Rank / Status Badge
                        </label>
                        <input
                          type="text"
                          value={ach.badge || ''}
                          onChange={(e) => handleFieldChange(idx, 'badge', e.target.value)}
                          placeholder="e.g. Finalist / Certified / 1st Runner-up"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-zinc-200 text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                          Location / Mode
                        </label>
                        <input
                          type="text"
                          value={ach.location || ''}
                          onChange={(e) => handleFieldChange(idx, 'location', e.target.value)}
                          placeholder="e.g. Dhaka, Bangladesh or Online"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                      </div>
                    </div>

                    {/* Credential Verification URL */}
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Verification / Credential URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={ach.credentialUrl || ''}
                        onChange={(e) => handleFieldChange(idx, 'credentialUrl', e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs font-mono focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                    </div>

                    {/* Detailed Description */}
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Detailed Description
                      </label>
                      <textarea
                        rows={3}
                        value={ach.description || ''}
                        onChange={(e) => handleFieldChange(idx, 'description', e.target.value)}
                        placeholder="Describe what you built, competed in, solved, or learned..."
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600 resize-none"
                      />
                    </div>

                    {/* Skills & Highlights Tags */}
                    <div className="p-3.5 rounded-xl border border-zinc-800/90 bg-[#060606] space-y-3">
                      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Skills & Highlights Tags ({tags.length})</span>
                      </label>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {tags.map((t, tagIdx) => (
                            <span
                              key={`${t}-${tagIdx}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0E0E0E] border border-zinc-800 text-xs text-zinc-200"
                            >
                              {t}
                              <button
                                type="button"
                                onClick={() => handleRemoveTag(idx, tagIdx)}
                                className="text-zinc-500 hover:text-red-400 cursor-pointer"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tagDrafts[idx] || ''}
                          onChange={(e) =>
                            setTagDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag(idx);
                            }
                          }}
                          placeholder="Add tag (e.g. C++, Hackathon, Web Dev)..."
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-dashed border-zinc-700 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTag(idx)}
                          className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs font-medium hover:bg-zinc-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Tag
                        </button>
                      </div>
                    </div>

                    {/* Certificates, Photos & Supporting Documents */}
                    <div className="pt-4 border-t border-zinc-900 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                          Certificates, Photos & Supporting Documents
                        </label>
                        <span className="text-[11px] font-mono text-zinc-500">
                          {attachments.length} attached
                        </span>
                      </div>

                      <label
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleFilesSelected(idx, e.dataTransfer.files);
                        }}
                        className="border border-dashed border-zinc-700 hover:border-zinc-400 bg-[#060606] hover:bg-[#0B0B0B] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                      >
                        <input
                          type="file"
                          accept="image/*,.pdf,.doc,.docx"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            handleFilesSelected(idx, e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <Upload className="w-5 h-5 text-zinc-300 mb-1.5" />
                        <span className="text-xs font-medium text-white">
                          {uploadingIdx === idx
                            ? 'Processing selected files...'
                            : 'Click to upload or drag & drop certificate images / documents'}
                        </span>
                        <span className="text-[11px] text-zinc-500 mt-0.5">
                          Supports PNG, JPG, WebP (auto-compressed) and PDF / DOC / DOCX up to 1.5 MB
                        </span>
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) => updateLinkDraft(idx, { title: e.target.value })}
                          placeholder="Document title (e.g. Official Certificate)"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddLinkAttachment(idx);
                            }
                          }}
                          className="sm:col-span-4 px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                        <input
                          type="text"
                          value={draft.url}
                          onChange={(e) => updateLinkDraft(idx, { url: e.target.value })}
                          placeholder="Image / PDF / Drive URL or /certs/file.pdf"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddLinkAttachment(idx);
                            }
                          }}
                          className="sm:col-span-4 px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs font-mono focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                        />
                        <select
                          value={draft.type}
                          onChange={(e) => updateLinkDraft(idx, { type: e.target.value })}
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#0C0C0C] border border-zinc-800 text-zinc-200 text-xs focus:border-zinc-400 focus:outline-none"
                        >
                          <option value="auto" className="bg-black text-white">Auto</option>
                          <option value="image" className="bg-black text-white">Image</option>
                          <option value="document" className="bg-black text-white">Document</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAddLinkAttachment(idx)}
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs font-medium hover:bg-zinc-800 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          Add Link
                        </button>
                      </div>

                      {uploadError && uploadError.index === idx && (
                        <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/30 rounded-lg px-3 py-2">
                          {uploadError.message}
                        </p>
                      )}

                      {attachments.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {attachments.map((att, aIdx) => {
                            const isImage = att.type === 'image';
                            return (
                              <div
                                key={att.id || aIdx}
                                className="p-2.5 rounded-xl bg-[#060606] border border-zinc-800/90 flex items-center gap-3"
                              >
                                {isImage ? (
                                  <img
                                    src={resolvePreviewUrl(att.url)}
                                    alt={att.title || 'Certificate preview'}
                                    className="w-14 h-10 object-cover rounded-lg border border-zinc-800 shrink-0 bg-black"
                                  />
                                ) : (
                                  <div className="w-14 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200 shrink-0">
                                    <FileText className="w-5 h-5" />
                                  </div>
                                )}

                                <div className="flex-1 min-w-0 space-y-1">
                                  <input
                                    type="text"
                                    value={att.title || ''}
                                    onChange={(e) =>
                                      handleAttachmentTitleChange(idx, aIdx, e.target.value)
                                    }
                                    placeholder="Certificate or document title"
                                    className="w-full px-2.5 py-1 rounded-lg bg-[#0C0C0C] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                                  />
                                  {att.fileName && (
                                    <div className="text-[10px] font-mono text-zinc-500 truncate px-0.5">
                                      {att.fileName}
                                    </div>
                                  )}
                                </div>

                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[10px] font-mono uppercase text-zinc-300 shrink-0">
                                  {isImage ? (
                                    <ImageIcon className="w-3 h-3" />
                                  ) : (
                                    <FileText className="w-3 h-3" />
                                  )}
                                  {isImage ? 'Image' : 'Document'}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveAttachment(idx, aIdx)}
                                  className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
                                  title="Remove attachment"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Save Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-900">
        {hasUnsavedChanges ? (
          <span className="text-xs text-zinc-400">
            Unsaved changes — click Save Achievements to publish
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 flex items-center gap-2 cursor-pointer transition-all"
        >
          <Save className="w-4 h-4" />
          Save Achievements
        </button>
      </div>
    </div>
  );
};

export default AchievementsTab;
