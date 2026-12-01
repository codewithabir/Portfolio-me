import React, { useState, useEffect } from 'react';
import { 
  X, 
  Lock, 
  Unlock, 
  Terminal, 
  User, 
  Layers, 
  GraduationCap, 
  Award, 
  Mail, 
  Database,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import HeroTab from './tabs/HeroTab';
import SkillsTab from './tabs/SkillsTab';
import EducationTab from './tabs/EducationTab';
import AchievementsTab from './tabs/AchievementsTab';
import ContactTab from './tabs/ContactTab';
import BackupTab from './tabs/BackupTab';

const AdminModal = ({ isOpen, onClose }) => {
  const { 
    personalData, 
    skillsData, 
    educationData, 
    achievementsData, 
    allData,
    updatePersonalData, 
    updateSkillsData, 
    updateEducationData, 
    updateAchievementsData, 
    resetAllData,
    importAllData,
    updatePasscode,
    verifyPasscode 
  } = usePortfolioData();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (verifyPasscode(passcodeInput)) {
      setIsAuthenticated(true);
      setPasscodeError(false);
      setPasscodeInput('');
    } else {
      setPasscodeError(true);
      setPasscodeInput('');
    }
  };

  const handleLockSession = () => {
    setIsAuthenticated(false);
  };

  const tabs = [
    { id: 'hero', label: 'Hero & Bio', icon: User },
    { id: 'skills', label: 'Skills', icon: Layers },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'contact', label: 'Contact & Links', icon: Mail },
    { id: 'backup', label: 'Sync & Backup', icon: Database },
  ];

  const activeTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];
  const ActiveTabIcon = activeTabMeta.icon;

  return (
    <div
      style={{ colorScheme: 'dark' }}
      className={
        isAuthenticated
          ? 'fixed inset-0 z-[60] bg-black overscroll-contain'
          : 'fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200 overscroll-contain'
      }
    >
      <div
        className={
          isAuthenticated
            ? 'w-screen h-screen max-w-none max-h-none flex flex-col bg-black text-zinc-100 border-0 rounded-none overflow-hidden'
            : 'w-full max-w-md flex flex-col bg-black text-zinc-100 border border-zinc-800 rounded-2xl shadow-2xl shadow-black overflow-hidden'
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="px-5 sm:px-7 py-3.5 bg-[#050505] border-b border-zinc-800/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-sm sm:text-base text-white tracking-tight">
                  Portfolio Admin Control Terminal
                </h3>
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                    isAuthenticated
                      ? 'bg-zinc-900 text-zinc-100 border border-zinc-700'
                      : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                  }`}
                >
                  {isAuthenticated && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  {isAuthenticated ? 'Authenticated' : 'Locked'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 font-mono">
                Live Section Controller · /admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={handleLockSession}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium"
                  title="Lock session"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium"
                  title="Exit admin panel"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
                title="Close panel"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Modal Body */}
        {!isAuthenticated ? (
          /* Passcode Gate Screen */
          <div className="p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-6 bg-black">
            <div className="w-16 h-16 rounded-2xl bg-[#0A0A0A] border border-zinc-800 flex items-center justify-center text-white shadow-lg shadow-black">
              <Lock className="w-8 h-8" />
            </div>

            <div className="max-w-md space-y-2">
              <h4 className="text-xl font-bold text-white tracking-tight">
                Admin Authentication Required
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Enter your administrative passcode to unlock live control over your portfolio's hero, skills, education, achievements, and contact details.
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full max-w-xs space-y-3">
              <div className="relative">
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (passcodeError) setPasscodeError(false);
                  }}
                  placeholder="Enter admin passcode"
                  autoFocus
                  className={`w-full px-4 py-2.5 rounded-xl bg-[#0A0A0A] border text-white text-center text-sm font-mono tracking-widest focus:outline-none transition-colors placeholder:text-zinc-600 ${
                    passcodeError
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-zinc-800 focus:border-zinc-400'
                  }`}
                />
              </div>

              {passcodeError && (
                <p className="text-xs text-red-400 font-medium flex items-center justify-center gap-1 animate-shake">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Incorrect passcode. Try again.
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Unlock Terminal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Full-Screen Dashboard */
          <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-black">
            {/* Sidebar Navigation Tabs */}
            <div className="w-full md:w-64 shrink-0 p-3 md:p-4 bg-[#050505] border-b md:border-b-0 md:border-r border-zinc-800/90 flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto admin-black-scroll">
              <div className="hidden md:block px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                Sections
              </div>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-zinc-900 text-white border border-zinc-700 shadow-xs'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Content Area */}
            <div className="flex-1 min-h-0 p-5 sm:p-8 lg:p-10 overflow-y-auto bg-black admin-black-scroll">
              <div className="max-w-4xl mx-auto w-full pb-12">
                <div className="flex items-center gap-3 border-b border-zinc-900 pb-4 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
                    <ActiveTabIcon className="w-4 h-4" />
                  </div>
                  <h4 className="font-heading text-lg font-semibold text-white tracking-tight">
                    {activeTabMeta.label}
                  </h4>
                </div>

                {activeTab === 'hero' && (
                  <HeroTab
                    personalData={personalData}
                    onSave={updatePersonalData}
                  />
                )}
                {activeTab === 'skills' && (
                  <SkillsTab
                    skillsData={skillsData}
                    onSave={updateSkillsData}
                  />
                )}
                {activeTab === 'education' && (
                  <EducationTab
                    educationData={educationData}
                    onSave={updateEducationData}
                  />
                )}
                {activeTab === 'achievements' && (
                  <AchievementsTab
                    achievementsData={achievementsData}
                    onSave={updateAchievementsData}
                  />
                )}
                {activeTab === 'contact' && (
                  <ContactTab
                    personalData={personalData}
                    onSave={updatePersonalData}
                  />
                )}
                {activeTab === 'backup' && (
                  <BackupTab
                    allData={allData}
                    onReset={resetAllData}
                    onImport={importAllData}
                    onUpdatePasscode={updatePasscode}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminModal;
