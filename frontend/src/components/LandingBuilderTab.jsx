import { useState } from 'react';
import { ArrowUp, ArrowDown, Eye, Edit3, Plus, Trash2, Save } from 'lucide-react';
import api, { getMediaUrl } from '../api/client';
import LandingPageRenderer from './LandingPageRenderer';

const SECTION_TYPES = [
  { type: 'about', label: 'About the Event' },
  { type: 'schedule', label: 'Event Schedule' },
  { type: 'speakers', label: 'Speakers / Guests' },
  { type: 'sponsors', label: 'Sponsors' },
  { type: 'venue', label: 'Venue Details' },
  { type: 'faqs', label: 'FAQs' },
  { type: 'contact', label: 'Contact Information' },
];

export default function LandingBuilderTab({ event, onSave }) {
  const [lp, setLp] = useState(event.landingPage || {});
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [highlightInput, setHighlightInput] = useState('');
  const [newSectionType, setNewSectionType] = useState('about');

  const theme = lp.theme || {
    primaryColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    fontFamily: 'Inter, system-ui, sans-serif',
  };

  const uploadImage = async (file) => {
    const fd = new FormData();
    fd.append('image', file);
    const res = await api.post('/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = await uploadImage(file);
    setLp({ ...lp, bannerImage: url });
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = await uploadImage(file);
    setLp({ ...lp, galleryImages: [...(lp.galleryImages || []), url] });
  };

  const moveSection = (index, dir) => {
    const sections = [...(lp.sections || [])];
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    [sections[index], sections[target]] = [sections[target], sections[index]];
    setLp({ ...lp, sections });
  };

  const updateSection = (index, patch) => {
    const sections = [...(lp.sections || [])];
    sections[index] = { ...sections[index], ...patch };
    setLp({ ...lp, sections });
  };

  const removeSection = (index) => {
    const sections = (lp.sections || []).filter((_, i) => i !== index);
    setLp({ ...lp, sections });
  };

  const addSection = () => {
    const meta = SECTION_TYPES.find((s) => s.type === newSectionType);
    const newSec = {
      id: `sec-${Date.now()}`,
      type: newSectionType,
      title: meta?.label || 'Section',
      enabled: true,
      content: newSectionType === 'about' ? { text: '' } : newSectionType === 'venue' ? { mode: event.mode, address: event.venue } : { items: [] },
    };
    setLp({ ...lp, sections: [...(lp.sections || []), newSec] });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ landingPage: lp });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
              !preview ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Edit3 className="w-4 h-4" /> Editor
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
              preview ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Eye className="w-4 h-4" /> Preview Page
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Landing Page'}
        </button>
      </div>

      {preview ? (
        <div className="border border-gray-300 rounded-xl overflow-hidden shadow-sm">
          <LandingPageRenderer event={{ ...event, landingPage: lp }} previewMode />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Appearance & Hero */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <h3 className="font-semibold text-gray-900">Hero & Content</h3>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Layout Template</label>
                <select
                  value={lp.template || 'classic'}
                  onChange={(e) => setLp({ ...lp, template: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="classic">Classic (Left-Aligned Hero)</option>
                  <option value="modern">Modern (Centered Hero)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Page Heading</label>
                <input
                  type="text"
                  value={lp.heading || ''}
                  onChange={(e) => setLp({ ...lp, heading: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subheading / Tagline</label>
                <textarea
                  rows={2}
                  value={lp.subheading || ''}
                  onChange={(e) => setLp({ ...lp, subheading: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Highlights</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={highlightInput}
                    onChange={(e) => setHighlightInput(e.target.value)}
                    placeholder="e.g. Free Certificates"
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!highlightInput.trim()) return;
                      setLp({ ...lp, highlights: [...(lp.highlights || []), highlightInput.trim()] });
                      setHighlightInput('');
                    }}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(lp.highlights || []).map((h, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                      {h}
                      <button
                        type="button"
                        onClick={() => setLp({ ...lp, highlights: lp.highlights.filter((_, idx) => idx !== i) })}
                        className="hover:text-red-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Custom Banner Image</label>
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="text-xs w-full" />
                {lp.bannerImage && (
                  <img src={getMediaUrl(lp.bannerImage)} alt="Banner" className="mt-2 h-24 w-full object-cover rounded-lg" />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Gallery Images</label>
                <input type="file" accept="image/*" onChange={handleGalleryUpload} className="text-xs w-full" />
                {(lp.galleryImages || []).length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {lp.galleryImages.map((img, i) => (
                      <div key={i} className="relative group">
                        <img src={getMediaUrl(img)} alt="" className="h-16 w-full object-cover rounded" />
                        <button
                          type="button"
                          onClick={() =>
                            setLp({ ...lp, galleryImages: lp.galleryImages.filter((_, idx) => idx !== i) })
                          }
                          className="absolute top-0.5 right-0.5 bg-red-600 text-white text-xs px-1.5 rounded"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Theme */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <h3 className="font-semibold text-gray-900">Colors & Typography</h3>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Primary</label>
                  <input
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) => setLp({ ...lp, theme: { ...theme, primaryColor: e.target.value } })}
                    className="w-full h-9 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Background</label>
                  <input
                    type="color"
                    value={theme.backgroundColor}
                    onChange={(e) => setLp({ ...lp, theme: { ...theme, backgroundColor: e.target.value } })}
                    className="w-full h-9 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Text</label>
                  <input
                    type="color"
                    value={theme.textColor}
                    onChange={(e) => setLp({ ...lp, theme: { ...theme, textColor: e.target.value } })}
                    className="w-full h-9 rounded cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Font Family</label>
                <select
                  value={theme.fontFamily}
                  onChange={(e) => setLp({ ...lp, theme: { ...theme, fontFamily: e.target.value } })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="Inter, system-ui, sans-serif">Sans-serif (Inter / System)</option>
                  <option value="Georgia, serif">Serif (Georgia)</option>
                  <option value="ui-monospace, monospace">Monospace</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right: Sections */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="font-semibold text-gray-900">Page Sections</h3>
                <div className="flex items-center gap-2">
                  <select
                    value={newSectionType}
                    onChange={(e) => setNewSectionType(e.target.value)}
                    className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm"
                  >
                    {SECTION_TYPES.map((s) => (
                      <option key={s.type} value={s.type}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addSection}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm"
                  >
                    <Plus className="w-4 h-4" /> Add Section
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {(lp.sections || []).map((sec, idx) => (
                  <div key={sec.id} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="checkbox"
                          checked={sec.enabled}
                          onChange={(e) => updateSection(idx, { enabled: e.target.checked })}
                        />
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) => updateSection(idx, { title: e.target.value })}
                          className="font-medium text-sm px-2 py-1 border border-gray-300 rounded bg-white flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-gray-500 hover:text-gray-800 disabled:opacity-30"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === lp.sections.length - 1}
                          className="p-1 text-gray-500 hover:text-gray-800 disabled:opacity-30"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Section-specific content editor */}
                    {sec.type === 'about' && (
                      <textarea
                        rows={3}
                        placeholder="About the event..."
                        value={sec.content?.text || ''}
                        onChange={(e) => updateSection(idx, { content: { ...sec.content, text: e.target.value } })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                      />
                    )}

                    {sec.type === 'venue' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Venue address or link"
                          value={sec.content?.address || ''}
                          onChange={(e) =>
                            updateSection(idx, { content: { ...sec.content, address: e.target.value } })
                          }
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Additional instructions"
                          value={sec.content?.instructions || ''}
                          onChange={(e) =>
                            updateSection(idx, { content: { ...sec.content, instructions: e.target.value } })
                          }
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                        />
                      </div>
                    )}

                    {sec.type === 'contact' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Organizer name"
                          value={sec.content?.organizer || ''}
                          onChange={(e) =>
                            updateSection(idx, { content: { ...sec.content, organizer: e.target.value } })
                          }
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Email / Phone"
                          value={sec.content?.contact || ''}
                          onChange={(e) =>
                            updateSection(idx, { content: { ...sec.content, contact: e.target.value } })
                          }
                          className="px-3 py-1.5 border border-gray-300 rounded text-sm bg-white"
                        />
                      </div>
                    )}

                    {['schedule', 'speakers', 'sponsors', 'faqs'].includes(sec.type) && (
                      <SectionItemsEditor
                        type={sec.type}
                        items={sec.content?.items || []}
                        onChange={(items) => updateSection(idx, { content: { ...sec.content, items } })}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionItemsEditor({ type, items, onChange }) {
  const addItem = () => {
    const empty =
      type === 'schedule'
        ? { time: '10:00', title: '', description: '' }
        : type === 'speakers'
        ? { name: '', role: '', bio: '' }
        : type === 'sponsors'
        ? { name: '', tier: 'Gold' }
        : { question: '', answer: '' };
    onChange([...items, empty]);
  };

  const updateItem = (i, key, val) => {
    const copy = [...items];
    copy[i] = { ...copy[i], [key]: val };
    onChange(copy);
  };

  const removeItem = (i) => onChange(items.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex flex-wrap gap-2 items-center bg-white p-2 rounded border border-gray-200">
          {type === 'schedule' && (
            <>
              <input
                type="text"
                placeholder="Time"
                value={item.time}
                onChange={(e) => updateItem(i, 'time', e.target.value)}
                className="w-24 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Session title"
                value={item.title}
                onChange={(e) => updateItem(i, 'title', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={(e) => updateItem(i, 'description', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
            </>
          )}

          {type === 'speakers' && (
            <>
              <input
                type="text"
                placeholder="Name"
                value={item.name}
                onChange={(e) => updateItem(i, 'name', e.target.value)}
                className="w-32 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Role / Company"
                value={item.role}
                onChange={(e) => updateItem(i, 'role', e.target.value)}
                className="w-36 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Short bio"
                value={item.bio}
                onChange={(e) => updateItem(i, 'bio', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
            </>
          )}

          {type === 'sponsors' && (
            <>
              <input
                type="text"
                placeholder="Sponsor name"
                value={item.name}
                onChange={(e) => updateItem(i, 'name', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Tier (e.g. Gold)"
                value={item.tier}
                onChange={(e) => updateItem(i, 'tier', e.target.value)}
                className="w-32 px-2 py-1 border border-gray-300 rounded text-xs"
              />
            </>
          )}

          {type === 'faqs' && (
            <>
              <input
                type="text"
                placeholder="Question"
                value={item.question}
                onChange={(e) => updateItem(i, 'question', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Answer"
                value={item.answer}
                onChange={(e) => updateItem(i, 'answer', e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
            </>
          )}

          <button type="button" onClick={() => removeItem(i)} className="text-gray-400 hover:text-red-600 px-1">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <button type="button" onClick={addItem} className="text-xs text-blue-600 font-medium hover:underline">
        + Add Item
      </button>
    </div>
  );
}
