import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Save,
  Check,
  Award,
  ChevronDown,
  ChevronUp,
  Upload,
  FileText,
  Image as ImageIcon,
  Link2
} from 'lucide-react';

const MAX_DOC_BYTES = 1.5 * 1024 * 1024;
const MAX_IMAGE_DIM = 1400;

const createAttachmentId = () =>
  `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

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
        id: createAttachmentId(),
        title,
        url,
        type: 'image',
        fileName: file.name
      };
    }

    const compressedUrl = await compressRasterImage(file);
    return {
      id: createAttachmentId(),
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
    id: createAttachmentId(),
    title,
    url,
    type: 'document',
    fileName: file.name
  };
};

const ActivitiesTab = ({ activitiesData, onSave }) => {
  const [activities, setActivities] = useState([...activitiesData]);
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [linkDrafts, setLinkDrafts] = useState({});

  const markDirty = () => {
    setHasUnsavedChanges(true);
  };

  const handleFieldChange = (index, field, value) => {
    setActivities((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    markDirty();
  };

  const handleAddResponsibility = (actIndex, text) => {
    if (!text.trim()) return;
    setActivities((prev) => {
      const updated = [...prev];
      const list = [...(updated[actIndex].keyResponsibilities || []), text.trim()];
      updated[actIndex] = { ...updated[actIndex], keyResponsibilities: list };
      return updated;
    });
    markDirty();
  };

  const handleRemoveResponsibility = (actIndex, respIndex) => {
    setActivities((prev) => {
      const updated = [...prev];
      const list = updated[actIndex].keyResponsibilities.filter((_, i) => i !== respIndex);
      updated[actIndex] = { ...updated[actIndex], keyResponsibilities: list };
      return updated;
    });
    markDirty();
  };

  const handleAddNewActivity = () => {
    const newEntry = {
      title: 'New Achievement or Club Role',
      role: 'Member / Contributor',
      badge: 'Achievement 2026',
      period: '2026',
      description: 'Brief summary of the role, event, or certification.',
      keyResponsibilities: [
        'Key initiative or milestone achieved.',
        'Collaboration or leadership impact.'
      ],
      impact: 'Demonstrated growth and technical contribution.',
      attachments: []
    };
    setActivities((prev) => [...prev, newEntry]);
    setExpandedIndex(activities.length);
    markDirty();
  };

  const handleDeleteActivity = (index) => {
    if (activities.length <= 1) return;
    setActivities((prev) => prev.filter((_, i) => i !== index));
    if (expandedIndex >= index) {
      setExpandedIndex(Math.max(0, expandedIndex - 1));
    }
    markDirty();
  };

  const handleFilesSelected = async (actIndex, fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploadingIdx(actIndex);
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
        setActivities((prev) => {
          const updated = [...prev];
          const existing = updated[actIndex].attachments || [];
          updated[actIndex] = {
            ...updated[actIndex],
            attachments: [...existing, ...processed]
          };
          return updated;
        });
        markDirty();
      }

      if (errors.length > 0) {
        setUploadError({ index: actIndex, message: errors.join(' ') });
      }
    } finally {
      setUploadingIdx(null);
    }
  };

  const updateLinkDraft = (actIndex, patch) => {
    setLinkDrafts((prev) => {
      const current = prev[actIndex] || { title: '', url: '', type: 'auto' };
      return { ...prev, [actIndex]: { ...current, ...patch } };
    });
  };

  const handleAddLinkAttachment = (actIndex) => {
    const draft = linkDrafts[actIndex] || { title: '', url: '', type: 'auto' };
    const cleanUrl = draft.url.trim();
    if (!cleanUrl) {
      setUploadError({
        index: actIndex,
        message: 'Please enter an image URL, PDF path, or credential link.'
      });
      return;
    }

    const cleanTitle =
      draft.title.trim() ||
      stripExtension(cleanUrl.split('/').pop()?.split('?')[0]) ||
      'Certificate / Supporting Document';

    const newAttachment = {
      id: createAttachmentId(),
      title: cleanTitle,
      url: cleanUrl,
      type: inferAttachmentType(cleanUrl, draft.type)
    };

    setActivities((prev) => {
      const updated = [...prev];
      const existing = updated[actIndex].attachments || [];
      updated[actIndex] = {
        ...updated[actIndex],
        attachments: [...existing, newAttachment]
      };
      return updated;
    });

    setUploadError(null);
    updateLinkDraft(actIndex, { title: '', url: '', type: 'auto' });
    markDirty();
  };

  const handleAttachmentTitleChange = (actIndex, attIndex, value) => {
    setActivities((prev) => {
      const updated = [...prev];
      const attachments = [...(updated[actIndex].attachments || [])];
      attachments[attIndex] = { ...attachments[attIndex], title: value };
      updated[actIndex] = { ...updated[actIndex], attachments };
      return updated;
    });
    markDirty();
  };

  const handleRemoveAttachment = (actIndex, attIndex) => {
    setActivities((prev) => {
      const updated = [...prev];
      const attachments = (updated[actIndex].attachments || []).filter(
        (_, i) => i !== attIndex
      );
      updated[actIndex] = { ...updated[actIndex], attachments };
      return updated;
    });
    markDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(activities);
    setHasUnsavedChanges(false);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      {showSavedToast && (
        <div className="p-3 bg-zinc-900 border border-zinc-700 text-white rounded-xl flex items-center gap-2 text-sm font-medium animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>Activities and Achievements updated successfully in live site!</span>
        </div>
      )}

      {/* Activities Accordion List */}
      <div className="space-y-3">
        {activities.map((act, idx) => {
          const isExpanded = expandedIndex === idx;
          const attachments = act.attachments || [];
          const draft = linkDrafts[idx] || { title: '', url: '', type: 'auto' };

          return (
            <div
              key={idx}
              className="rounded-xl border border-zinc-800/90 bg-[#060606] overflow-hidden transition-all"
            >
              {/* Accordion Header */}
              <div
                className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#0C0C0C] transition-colors"
                onClick={() => setExpandedIndex(isExpanded ? -1 : idx)}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-white truncate">
                        {act.title || 'Untitled Activity'}
                      </h4>
                      {attachments.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-200">
                          {attachments.length} {attachments.length === 1 ? 'file' : 'files'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 truncate">
                      {act.role} · <span className="text-zinc-200">{act.badge}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteActivity(idx);
                    }}
                    disabled={activities.length <= 1}
                    className="p-1.5 text-zinc-500 hover:text-red-400 disabled:opacity-30 rounded-lg cursor-pointer"
                    title="Delete activity"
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Activity / Club / Event Title
                      </label>
                      <input
                        type="text"
                        value={act.title || ''}
                        onChange={(e) => handleFieldChange(idx, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Your Role / Position
                      </label>
                      <input
                        type="text"
                        value={act.role || ''}
                        onChange={(e) => handleFieldChange(idx, 'role', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Badge Pill
                      </label>
                      <input
                        type="text"
                        value={act.badge || ''}
                        onChange={(e) => handleFieldChange(idx, 'badge', e.target.value)}
                        placeholder="e.g. Executive Leadership"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-zinc-200 text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                        Period / Timeline
                      </label>
                      <input
                        type="text"
                        value={act.period || ''}
                        onChange={(e) => handleFieldChange(idx, 'period', e.target.value)}
                        placeholder="e.g. Active Tenure / 2024-Present"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                      Summary Description
                    </label>
                    <textarea
                      rows={2}
                      value={act.description || ''}
                      onChange={(e) => handleFieldChange(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                      Impact Statement
                    </label>
                    <input
                      type="text"
                      value={act.impact || ''}
                      onChange={(e) => handleFieldChange(idx, 'impact', e.target.value)}
                      placeholder="e.g. Impacted 300+ students through technical workshops..."
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-zinc-200 text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                    />
                  </div>

                  {/* Key Responsibilities list */}
                  <div className="space-y-2 pt-2 border-t border-zinc-900">
                    <label className="block text-xs font-semibold uppercase text-zinc-400">
                      Key Responsibilities & Bullet Points
                    </label>
                    <div className="space-y-2">
                      {act.keyResponsibilities?.map((resp, rIdx) => (
                        <div key={rIdx} className="flex items-center gap-2">
                          <span className="text-zinc-400 text-xs">•</span>
                          <input
                            type="text"
                            value={resp}
                            onChange={(e) => {
                              const updated = [...act.keyResponsibilities];
                              updated[rIdx] = e.target.value;
                              handleFieldChange(idx, 'keyResponsibilities', updated);
                            }}
                            className="flex-1 px-3 py-1 rounded-lg bg-[#0A0A0A] border border-zinc-800 text-white text-xs focus:border-zinc-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveResponsibility(idx, rIdx)}
                            className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        id={`new-resp-${idx}`}
                        placeholder="Add new responsibility bullet..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddResponsibility(idx, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-dashed border-zinc-700 text-white text-xs focus:border-zinc-400 focus:outline-none placeholder:text-zinc-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById(`new-resp-${idx}`);
                          if (el) {
                            handleAddResponsibility(idx, el.value);
                            el.value = '';
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs font-medium hover:bg-zinc-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Point
                      </button>
                    </div>
                  </div>

                  {/* Certificates, Images & Supporting Documents */}
                  <div className="pt-4 border-t border-zinc-900 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                        Certificates, Images & Supporting Documents
                      </label>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {attachments.length} attached
                      </span>
                    </div>

                    {/* Drag & Drop / Browse Upload Box */}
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
                          : 'Click to upload or drag & drop certificates / documents'}
                      </span>
                      <span className="text-[11px] text-zinc-500 mt-0.5">
                        Supports PNG, JPG, WebP (auto-compressed) and PDF / DOC / DOCX up to 1.5 MB
                      </span>
                    </label>

                    {/* Add External Link / Public Path Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => updateLinkDraft(idx, { title: e.target.value })}
                        placeholder="Title (e.g. NCC Leadership Certificate)"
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

                    {/* Validation Error Alert */}
                    {uploadError && uploadError.index === idx && (
                      <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/30 rounded-lg px-3 py-2">
                        {uploadError.message}
                      </p>
                    )}

                    {/* Attached Items List */}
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

      {/* Add New Activity Button */}
      <button
        type="button"
        onClick={handleAddNewActivity}
        className="w-full py-2.5 rounded-xl border border-dashed border-zinc-800 text-zinc-300 hover:border-zinc-500 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 bg-[#060606] transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Add New Activity / Achievement Card
      </button>

      {/* Save Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-900">
        {hasUnsavedChanges ? (
          <span className="text-xs text-zinc-400">
            Unsaved changes — click Save Activities Changes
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
          Save Activities Changes
        </button>
      </div>
    </div>
  );
};

export default ActivitiesTab;
