import React, { useState } from 'react';
import { Save, Check, Mail, MapPin } from 'lucide-react';
import { Github, Linkedin } from '../../common/BrandIcons';

const ContactTab = ({ personalData, onSave }) => {
  const [formData, setFormData] = useState({ ...personalData });
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {showSavedToast && (
        <div className="p-3 bg-zinc-900 border border-zinc-700 text-white rounded-xl flex items-center gap-2 text-sm font-medium animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>Contact details and social links updated successfully in live site!</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-zinc-300" />
            Direct Email Address
          </label>
          <input
            type="email"
            name="email"
            value={formData.email || ''}
            onChange={handleChange}
            placeholder="codewithabir@gmail.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-white text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-zinc-300" />
            Location & City
          </label>
          <input
            type="text"
            name="location"
            value={formData.location || ''}
            onChange={handleChange}
            placeholder="Dhaka, Bangladesh"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-white text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
          Availability Status Badge
        </label>
        <input
          type="text"
          name="status"
          value={formData.status || ''}
          onChange={handleChange}
          placeholder="Open to Collaborations & Learning Opportunities"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-zinc-100 text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1 flex items-center gap-1.5">
            <Github className="w-3.5 h-3.5 text-zinc-300" />
            GitHub Profile URL
          </label>
          <input
            type="url"
            name="githubUrl"
            value={formData.githubUrl || ''}
            onChange={handleChange}
            placeholder="https://github.com/codewithabir"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-white text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1 flex items-center gap-1.5">
            <Linkedin className="w-3.5 h-3.5 text-zinc-300" />
            LinkedIn Profile URL
          </label>
          <input
            type="url"
            name="linkedinUrl"
            value={formData.linkedinUrl || ''}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/codewithabir"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-white text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
          GitHub Username (For GitHub Section stats)
        </label>
        <input
          type="text"
          name="githubUsername"
          value={formData.githubUsername || ''}
          onChange={handleChange}
          placeholder="codewithabir"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-zinc-800 text-white text-sm focus:border-zinc-400 focus:bg-[#0F0F0F] focus:outline-none placeholder:text-zinc-600 font-mono"
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4 border-t border-zinc-900">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 flex items-center gap-2 cursor-pointer transition-all"
        >
          <Save className="w-4 h-4" />
          Save Contact Details
        </button>
      </div>
    </form>
  );
};

export default ContactTab;
