import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioDataProvider } from './context/PortfolioDataContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Skills from './components/sections/Skills';
import Projects from './components/sections/Projects';
import Education from './components/sections/Education';
import Activities from './components/sections/Activities';
import Achievements from './components/sections/Achievements';
import GithubSection from './components/sections/GithubSection';
import Contact from './components/sections/Contact';
import ResumeModal from './components/common/ResumeModal';
import AdminModal from './components/admin/AdminModal';
import StickySection from './components/common/StickySection';

const checkIsAdminUrl = () => {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  return path.endsWith('/admin') || hash === '#admin' || hash === '#/admin';
};

const getBaseUrl = () => {
  let path = window.location.pathname.replace(/\/admin\/?$/i, '');
  if (!path || path === '') path = '/';
  return path;
};

const getAdminUrl = () => {
  const base = getBaseUrl();
  return base.endsWith('/') ? `${base}admin` : `${base}/admin`;
};

function PortfolioContent() {
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(checkIsAdminUrl);

  const handleOpenResume = () => {
    setIsResumeModalOpen(true);
  };

  const handleCloseResume = () => {
    setIsResumeModalOpen(false);
  };

  const handleCloseAdmin = () => {
    setIsAdminModalOpen(false);
    if (checkIsAdminUrl()) {
      window.history.pushState({}, '', getBaseUrl());
    }
  };

  // Sync state when URL changes (popstate or hashchange)
  useEffect(() => {
    const handleLocationChange = () => {
      const isTargetAdmin = checkIsAdminUrl();
      setIsAdminModalOpen(isTargetAdmin);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Keyboard shortcut listener: Ctrl+Shift+A (or Cmd+Shift+A) to open Admin Portal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminModalOpen(prev => {
          const next = !prev;
          if (next) {
            window.history.pushState({ admin: true }, '', getAdminUrl());
          } else {
            window.history.pushState({}, '', getBaseUrl());
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Centralized damped RAF loop for buttery-smooth stacked curtain overlap depth recession
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      return;
    }

    const sheetNodes = Array.from(document.querySelectorAll('[data-sticky-sheet]'));
    if (sheetNodes.length < 2) return;

    const sheets = sheetNodes.map((el) => ({
      el,
      inner: el.querySelector(':scope > [data-sticky-inner]'),
      shade: el.querySelector(':scope > [data-sticky-shade]'),
    }));

    const currentProgress = new Array(sheets.length).fill(0);
    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const alpha = 1 - Math.exp(-14 * dt);
      const vh = Math.max(window.innerHeight, 1);
      let stillMoving = false;

      for (let i = 0; i < sheets.length - 1; i++) {
        const nextTop = sheets[i + 1].el.getBoundingClientRect().top;
        const target = Math.max(0, Math.min(1, (vh - nextTop) / vh));
        const curr = currentProgress[i];
        let next = curr + (target - curr) * alpha;

        if (Math.abs(target - next) < 0.0008) {
          next = target;
        } else {
          stillMoving = true;
        }
        currentProgress[i] = next;

        const { inner, shade } = sheets[i];
        const p = next;

        if (inner) {
          if (p <= 0.001) {
            inner.style.transform = 'translate3d(0, 0, 0) scale(1)';
            inner.style.opacity = '1';
          } else {
            inner.style.transform = `translate3d(0, ${(-p * 36).toFixed(2)}px, 0) scale(${(1 - p * 0.05).toFixed(4)})`;
            inner.style.opacity = (1 - p * 0.42).toFixed(3);
          }
        }
        if (shade) {
          shade.style.opacity = p <= 0.001 ? '0' : (p * 0.48).toFixed(3);
        }
      }

      if (stillMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const kick = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });

    return () => {
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FCF9F9] dark:bg-[#0A0608] text-slate-800 dark:text-zinc-100 transition-colors duration-300 flex flex-col selection:bg-red-600 selection:text-white">
      {/* Sticky Navigation */}
      <Navbar onOpenResume={handleOpenResume} />

      {/* Main Content Sections: Stacked Sticky Overlapping Curtains */}
      <main className="flex-1 relative z-10">
        {/* Static flow anchor for Home */}
        <div id="home" className="h-0 w-full pointer-events-none" />
        <Hero onOpenResume={handleOpenResume} />

        {/* Section 1: About */}
        <div id="about" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={1} variant="base">
          <About onOpenResume={handleOpenResume} />
        </StickySection>

        {/* Section 2: Skills */}
        <div id="skills" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={2} variant="tinted">
          <Skills />
        </StickySection>

        {/* Section 3: Projects */}
        <div id="projects" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={3} variant="base">
          <Projects />
        </StickySection>

        {/* Section 4: Education */}
        <div id="education" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={4} variant="tinted">
          <Education />
        </StickySection>

        {/* Section 5: Activities (Static Club Roles) */}
        <div id="activities" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={5} variant="base">
          <Activities />
        </StickySection>

        {/* Section 6: Achievements & Certifications */}
        <div id="achievements" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={6} variant="tinted">
          <Achievements />
        </StickySection>

        {/* Section 7: GitHub Showcase */}
        <div id="github" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={7} variant="base">
          <GithubSection />
        </StickySection>

        {/* Section 8: Contact & Footer */}
        <div id="contact" className="scroll-mt-16 h-0 w-full pointer-events-none" />
        <StickySection index={8} variant="tinted" isLast>
          <Contact />
          <Footer />
        </StickySection>
      </main>

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={handleCloseResume}
      />

      {/* Admin Panel Modal */}
      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={handleCloseAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioDataProvider>
        <PortfolioContent />
      </PortfolioDataProvider>
    </ThemeProvider>
  );
}
