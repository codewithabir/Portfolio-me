import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { 
  ArrowRight, 
  Download, 
  Mail, 
  Sparkles, 
  Terminal, 
  Code2, 
  ChevronDown, 
  GraduationCap, 
  MapPin, 
  Flame, 
  Laptop, 
  CheckCircle2, 
  Camera 
} from 'lucide-react';
import { Github, Linkedin } from '../common/BrandIcons';

const Hero = ({ onOpenResume }) => {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const { personalData } = usePortfolioData();

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const sectionRef = useRef(null);
  
  const resolveAssetUrl = (src) => {
    if (!src) return src;
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    const clean = src.replace(/^\.?\//, '');
    const appBase = window.location.pathname
      .replace(/\/admin\/?$/i, '')
      .replace(/\/+$/, '');
    return `${appBase}/${clean}`;
  };

  // List of candidate images to try in order
  const candidateImages = [
    personalData.profileImage,
    'profile.png',
    'profile.jpg',
    'profile.jpeg',
    'profile.webp'
  ]
    .filter(Boolean)
    .map(resolveAssetUrl)
    .filter((val, idx, arr) => arr.indexOf(val) === idx);

  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [hasAllFailed, setHasAllFailed] = useState(false);
  const [isEarthquakeGlitch, setIsEarthquakeGlitch] = useState(false);

  useEffect(() => {
    setCurrentImgIndex(0);
    setHasAllFailed(false);
  }, [personalData.profileImage]);

  // Measure hero height directly onto DOM so tall viewports scroll to bottom before sticking with zero re-renders
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const updateStickyTop = () => {
      if (!sectionRef.current) return;
      const nextVal = Math.min(0, window.innerHeight - sectionRef.current.offsetHeight);
      sectionRef.current.style.top = `${nextVal}px`;
    };

    updateStickyTop();
    window.addEventListener('resize', updateStickyTop, { passive: true });

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateStickyTop);
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', updateStickyTop);
      if (observer) observer.disconnect();
    };
  }, []);

  const handleHeroMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    sectionRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    sectionRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  // Dynamic Typewriter Effect for Roles
  const roles = personalData.dynamicRoles || [
    "CSE Student @ NITER",
    "Aspiring Software Developer",
    "Fullstack Web Developer",
    "Problem Solver & Tech Enthusiast",
    "Junior Office Secretary @ NCC"
  ];
  
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  // 3D Tilt state for the photo card
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Typewriter effect logic
  useEffect(() => {
    const currentRole = roles[currentRoleIndex];
    let timer;

    if (!isDeleting && displayText === currentRole) {
      // Pause at full word
      timer = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayText === '') {
      // Switch to next word
      setIsDeleting(false);
      setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
      setTypingSpeed(100);
    } else {
      timer = setTimeout(() => {
        const nextText = isDeleting
          ? currentRole.substring(0, displayText.length - 1)
          : currentRole.substring(0, displayText.length + 1);
        setDisplayText(nextText);
        setTypingSpeed(isDeleting ? 40 : 80);
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentRoleIndex, roles, typingSpeed]);

  // Canvas Old TV Glitch Effect: Greenish Cyber in Dark Mode, Rough B&W in Light Mode (Fires every 4-5 seconds)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    // Offscreen canvas for generating authentic Old TV static noise grains
    const noiseCanvas = document.createElement('canvas');
    noiseCanvas.width = 180;
    noiseCanvas.height = 180;
    const noiseCtx = noiseCanvas.getContext('2d');

    const updateTvGrains = (isLight) => {
      const imgData = noiseCtx.createImageData(180, 180);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const val = Math.random() * 255;
        if (isLight) {
          // Authentic Black & White rough static noise with grain speckles & roughness
          const roughMono = Math.random() < 0.3 ? 12 : (Math.random() > 0.7 ? 245 : val);
          data[i] = roughMono;     // R
          data[i + 1] = roughMono; // G
          data[i + 2] = roughMono; // B
          // High grain density and roughness
          data[i + 3] = Math.random() < 0.6 ? Math.floor(Math.random() * 150 + 55) : 0;
        } else {
          // Crimson Red phosphor Old TV Static Grain (Dark Mode)
          data[i] = val;                                 // R (bright crimson phosphor)
          data[i + 1] = val * 0.14;                      // G
          data[i + 2] = val * 0.2;                       // B
          data[i + 3] = Math.random() < 0.45 ? Math.floor(Math.random() * 110 + 40) : 0; // Alpha
        }
      }
      noiseCtx.putImageData(imgData, 0, 0);
    };

    // Timing parameters: every 4 to 5 seconds (4000ms - 5000ms)
    let lastGlitchTime = Date.now();
    let nextGlitchDelay = 4200; // Between 4000ms and 5000ms
    let isGlitching = false;
    let glitchStartTime = 0;
    const glitchDuration = 320; // 320ms duration of active glitch burst
    let glitchSlices = [];

    // Generate random horizontal slice bands for sync tear
    const generateGlitchBurst = (isLight) => {
      glitchSlices = [];
      const numSlices = Math.floor(Math.random() * 7 + 6); // 6 to 12 slices
      for (let i = 0; i < numSlices; i++) {
        let sliceColor;
        if (isLight) {
          // Black and white monochrome palette with varying deep grays and stark whites
          const bwChoices = [
            'rgba(0, 0, 0, ',
            'rgba(15, 23, 42, ',
            'rgba(51, 65, 85, ',
            'rgba(241, 245, 249, ',
            'rgba(100, 116, 139, '
          ];
          sliceColor = bwChoices[Math.floor(Math.random() * bwChoices.length)];
        } else {
          sliceColor = Math.random() > 0.4 ? 'rgba(220, 38, 38, ' : (Math.random() > 0.5 ? 'rgba(239, 68, 68, ' : 'rgba(244, 63, 94, ');
        }

        glitchSlices.push({
          y: Math.random() * height,
          height: Math.random() * 28 + 6,
          offsetX: (Math.random() - 0.5) * 75, // Horizontal sync tear
          width: Math.random() > 0.3 ? width : width * (Math.random() * 0.5 + 0.5),
          startX: Math.random() > 0.5 ? Math.random() * (width * 0.3) : 0,
          color: sliceColor,
          alpha: isLight ? Math.random() * 0.36 + 0.2 : Math.random() * 0.28 + 0.15,
          hasBorder: Math.random() > 0.35
        });
      }
    };

    const triggerGlitch = () => {
      isGlitching = true;
      setIsEarthquakeGlitch(true);
      glitchStartTime = Date.now();
      const isLight = themeRef.current === 'light';
      generateGlitchBurst(isLight);
    };

    // Canvas click to trigger glitch interactively
    const handleCanvasClick = () => {
      triggerGlitch();
    };
    canvas.addEventListener('click', handleCanvasClick);

    const render = () => {
      const now = Date.now();
      const isLight = themeRef.current === 'light';

      const heroOffscreen = window.scrollY > ((sectionRef.current?.offsetHeight || window.innerHeight) + 40);

      // Check if it's time for the scheduled 4-5 second glitch burst (pause while Hero is offscreen)
      if (!isGlitching && now - lastGlitchTime >= nextGlitchDelay) {
        if (heroOffscreen) {
          lastGlitchTime = now;
        } else {
          triggerGlitch();
        }
      }

      // Check if current glitch burst should end
      if (isGlitching && now - glitchStartTime >= glitchDuration) {
        isGlitching = false;
        setIsEarthquakeGlitch(false);
        lastGlitchTime = now;
        // Schedule next glitch around 4-5 seconds from now
        nextGlitchDelay = 4000 + Math.random() * 1000;
        ctx.clearRect(0, 0, width, height);
      }

      ctx.clearRect(0, 0, width, height);

      // Render Old TV Glitch only during active glitch burst
      if (isGlitching) {
        const elapsed = now - glitchStartTime;
        const progress = elapsed / glitchDuration;
        const glitchFade = Math.sin(progress * Math.PI); // Smooth peak & fade

        // Every frame during glitch, generate fresh animated TV grains
        updateTvGrains(isLight);
        const grainPattern = ctx.createPattern(noiseCanvas, 'repeat');
        if (grainPattern) {
          ctx.fillStyle = grainPattern;
          ctx.globalAlpha = (isLight ? 0.78 : 0.65) * glitchFade;
          ctx.fillRect(0, 0, width, height);
          ctx.globalAlpha = 1.0;
        }

        // 1. Dense Old TV CRT Scanlines (Dark charcoal in light mode, bright crimson red in dark mode)
        ctx.fillStyle = isLight
          ? `rgba(15, 23, 42, ${0.16 * glitchFade})`
          : `rgba(239, 68, 68, ${0.13 * glitchFade})`;
        for (let y = 0; y < height; y += 4) {
          ctx.fillRect(0, y, width, isLight ? 1.5 : 1.2);
        }

        // 2. Rolling V-Hold / VHS Tracking Distortion Bar
        const trackingY = ((progress * 1.6) * height) % height;
        const barHeight = Math.random() * 35 + 45;
        ctx.fillStyle = isLight
          ? `rgba(15, 23, 42, ${0.24 * glitchFade})`
          : `rgba(220, 38, 38, ${0.26 * glitchFade})`;
        ctx.fillRect(0, trackingY, width, barHeight);

        ctx.strokeStyle = isLight
          ? `rgba(0, 0, 0, ${0.85 * glitchFade})`
          : `rgba(248, 113, 113, ${0.78 * glitchFade})`;
        ctx.lineWidth = isLight ? 2 : 1.5;
        ctx.strokeRect(0, trackingY, width, barHeight);

        // 3. Horizontal Sync Tear Slices
        if (Math.random() > 0.35) {
          generateGlitchBurst(isLight);
        }

        for (let i = 0; i < glitchSlices.length; i++) {
          const slice = glitchSlices[i];
          const currentAlpha = slice.alpha * glitchFade;

          ctx.fillStyle = `${slice.color}${currentAlpha})`;
          ctx.fillRect(slice.startX + slice.offsetX, slice.y, slice.width, slice.height);

          if (slice.hasBorder) {
            ctx.strokeStyle = isLight
              ? `rgba(0, 0, 0, ${currentAlpha * 2.2})`
              : `rgba(248, 113, 113, ${currentAlpha * 1.5})`;
            ctx.lineWidth = isLight ? 1.5 : 1;
            ctx.strokeRect(slice.startX + slice.offsetX, slice.y, slice.width, slice.height);
          }
        }

        // 4. Extra Analog Grain & Scratch Roughness in Light Mode
        if (isLight) {
          // Sharp charcoal scratch tear cuts
          ctx.fillStyle = `rgba(0, 0, 0, ${0.3 * glitchFade})`;
          for (let s = 0; s < 7; s++) {
            const sy = Math.random() * height;
            const sh = Math.random() * 2.5 + 1;
            const sw = Math.random() * (width * 0.7) + (width * 0.3);
            const sx = Math.random() * (width - sw);
            ctx.fillRect(sx, sy, sw, sh);
          }
          // Stark white rough salt flecks
          ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * glitchFade})`;
          for (let f = 0; f < 12; f++) {
            const fx = Math.random() * width;
            const fy = Math.random() * height;
            const fw = Math.random() * 8 + 3;
            const fh = Math.random() * 2 + 1;
            ctx.fillRect(fx, fy, fw, fh);
          }
        }

        // 5. Old TV On-Screen Display (OSD)
        ctx.font = 'bold 12px "Fira Code", monospace';
        if (isLight) {
          ctx.fillStyle = `rgba(15, 23, 42, ${0.9 * glitchFade})`;
          ctx.shadowColor = '#000000';
          ctx.shadowBlur = 4;
          ctx.fillText('▶ PLAY  00:04:26 [B&W ROUGH]', 24, 40);
          ctx.fillText('CH 03 · NO SIGNAL', width - 180, 40);
        } else {
          ctx.fillStyle = `rgba(248, 113, 113, ${0.85 * glitchFade})`;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8;
          ctx.fillText('▶ PLAY  00:04:26 [V-HOLD]', 24, 40);
          ctx.fillText('CH 03 · NO SIGNAL', width - 180, 40);
        }
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, []);

  // Handle 3D tilt on card hover
  const handleCardMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Gracefully fallback to next image in candidate list if one fails
  const handleImageError = () => {
    if (currentImgIndex < candidateImages.length - 1) {
      setCurrentImgIndex(prev => prev + 1);
    } else {
      setHasAllFailed(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      data-sticky-sheet=""
      onMouseMove={handleHeroMouseMove}
      style={{
        top: '0px',
        zIndex: 1,
        '--spot-x': '50%',
        '--spot-y': '40%',
      }}
      className="sticky min-h-screen flex items-center justify-center pt-28 pb-24 sm:pb-28 overflow-hidden bg-[#FCF9F9] dark:bg-[#0A0608] transition-colors duration-300"
    >
      {/* Background Layer with Earthquake Tremor */}
      <div className={`absolute inset-0 z-0 pointer-events-none transition-transform duration-75 ${isEarthquakeGlitch ? 'glitch-earthquake' : ''}`}>
        {/* Interactive Canvas Background */}
        <canvas ref={canvasRef} className="w-full h-full opacity-85 dark:opacity-95" />

        {/* Cursor-Following Spotlight */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: 'radial-gradient(600px circle at var(--spot-x) var(--spot-y), rgba(239, 68, 68, 0.12), transparent 70%)',
          }}
        />

        {/* Ambient background glows (Crimson, Rose & Warm Amber) */}
        <div className="absolute top-1/4 left-1/4 w-[460px] h-[460px] bg-red-500/12 dark:bg-red-600/20 rounded-full blur-3xl animate-pulse-subtle"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[420px] h-[420px] bg-rose-500/12 dark:bg-rose-600/15 rounded-full blur-3xl"></div>
        <div className="hidden dark:block absolute top-1/2 right-1/3 w-[300px] h-[300px] bg-orange-500/8 rounded-full blur-3xl"></div>
      </div>

      {/* Stacked Slice Ghost Overlay (Active during glitch tremor) */}
      {isEarthquakeGlitch && (
        <div className="absolute inset-0 z-0 pointer-events-none glitch-stack-ghost overflow-hidden mix-blend-multiply dark:mix-blend-screen">
          <div className="w-full h-full bg-gradient-to-b from-slate-900/5 dark:from-red-500/10 via-transparent to-slate-900/5 dark:to-rose-500/10"></div>
          {/* Stacked horizontal slice cuts */}
          <div className="absolute top-1/4 left-0 right-0 h-10 bg-slate-900/10 dark:bg-red-500/20 -translate-x-8 border-y border-slate-900/30 dark:border-red-400/50 shadow-md dark:shadow-red-500/30"></div>
          <div className="absolute top-2/3 left-0 right-0 h-14 bg-slate-800/10 dark:bg-rose-500/15 translate-x-10 border-y border-slate-900/30 dark:border-rose-400/40 shadow-md dark:shadow-rose-500/30"></div>
        </div>
      )}

      <div
        data-sticky-inner=""
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full will-change-transform origin-top"
      >
        {/* TWO-PART GRID CONTAINER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* ======================================================== */}
          {/* PART 1: LEFT CONTENT & DYNAMIC INTRODUCTION */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 text-left space-y-6">
            
            {/* Availability Pill & Badges */}
            <div className="flex flex-wrap items-center gap-3 hero-enter hero-delay-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300 backdrop-blur-sm shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span>{personalData.status}</span>
              </div>

              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium border border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>NITER CSE · 2023–2024</span>
              </div>
            </div>

            {/* Main Heading */}
            <div className="space-y-2 hero-enter hero-delay-2">
              <p className="text-base sm:text-lg font-mono font-medium text-red-600 dark:text-red-400 tracking-wide flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                <span>Hello world, I'm</span>
              </p>

              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Md. Abir{' '}
                <span className="bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 dark:from-red-500 dark:via-rose-400 dark:to-amber-400 bg-clip-text text-transparent animate-gradient-flow">
                  Hossan
                </span>
              </h1>
            </div>

            {/* Dynamic Typewriter Role */}
            <div className="h-10 sm:h-12 flex items-center hero-enter hero-delay-3">
              <div className="inline-flex items-center text-lg sm:text-2xl font-bold font-mono text-slate-800 dark:text-zinc-200">
                <span className="text-slate-400 dark:text-zinc-500 mr-2 font-normal">&gt;</span>
                <span className="text-red-600 dark:text-red-400">{displayText}</span>
                <span className="w-2.5 h-6 ml-1 bg-red-600 dark:bg-red-500 animate-pulse inline-block"></span>
              </div>
            </div>

            {/* Short Introduction Paragraph */}
            <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed font-normal hero-enter hero-delay-4">
              {personalData.heroIntro}
            </p>

            {/* 3 CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2 hero-enter hero-delay-5">
              {/* Button 1: View My Projects */}
              <button
                onClick={() => scrollToSection('projects')}
                className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-red-600 via-rose-600 to-red-500 text-white shadow-lg shadow-red-600/25 hover:shadow-red-600/45 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span>View My Projects</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
              </button>

              {/* Button 2: Download Resume */}
              <button
                onClick={onOpenResume}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm border border-red-200 dark:border-red-900/60 bg-white/90 dark:bg-[#180C10]/90 text-slate-800 dark:text-zinc-100 hover:border-red-500 dark:hover:border-red-400 hover:text-red-600 dark:hover:text-red-400 hover:scale-[1.02] active:scale-[0.98] shadow-xs backdrop-blur-sm transition-all duration-200 cursor-pointer"
              >
                <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                <span>Download Resume</span>
              </button>

              {/* Button 3: Contact Me */}
              <button
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm border border-transparent bg-red-100/70 dark:bg-[#221016] text-slate-700 dark:text-zinc-200 hover:bg-red-200/70 dark:hover:bg-[#2E161E] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span>Contact Me</span>
              </button>
            </div>

            {/* Social Media Links & Quick Info */}
            <div className="pt-3 flex flex-wrap items-center gap-6 hero-enter hero-delay-6">
              <div className="flex items-center gap-2.5">
                <a
                  href={personalData.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl border border-red-200/80 dark:border-red-900/50 bg-white/90 dark:bg-[#180C10]/90 text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/50 hover:scale-105 shadow-xs transition-all duration-200 flex items-center justify-center group"
                  aria-label="GitHub Profile"
                  title="GitHub: codewithabir"
                >
                  <Github className="w-4 h-4 group-hover:rotate-6 transition-transform" />
                </a>

                <a
                  href={personalData.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl border border-red-200/80 dark:border-red-900/50 bg-white/90 dark:bg-[#180C10]/90 text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/50 hover:scale-105 shadow-xs transition-all duration-200 flex items-center justify-center group"
                  aria-label="LinkedIn Profile"
                  title="Connect on LinkedIn"
                >
                  <Linkedin className="w-4 h-4 group-hover:rotate-6 transition-transform" />
                </a>

                <a
                  href={`mailto:${personalData.email}`}
                  className="w-10 h-10 rounded-xl border border-red-200/80 dark:border-red-900/50 bg-white/90 dark:bg-[#180C10]/90 text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/50 hover:scale-105 shadow-xs transition-all duration-200 flex items-center justify-center group"
                  aria-label="Send an Email"
                  title={`Email: ${personalData.email}`}
                >
                  <Mail className="w-4 h-4 group-hover:rotate-6 transition-transform" />
                </a>
              </div>

              <div className="h-6 w-px bg-red-200 dark:bg-red-900/60 hidden sm:block"></div>

              {/* Quick Tech Snapshot Pills */}
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-zinc-400">
                <span className="px-2.5 py-1 rounded-md bg-red-100/70 dark:bg-[#1E0F14] border border-red-200/80 dark:border-red-900/50">
                  C++ / Java
                </span>
                <span className="px-2.5 py-1 rounded-md bg-red-100/70 dark:bg-[#1E0F14] border border-red-200/80 dark:border-red-900/50">
                  React / JS
                </span>
                <span className="px-2.5 py-1 rounded-md bg-red-100/70 dark:bg-[#1E0F14] border border-red-200/80 dark:border-red-900/50">
                  DSA
                </span>
              </div>
            </div>

          </div>

          {/* ======================================================== */}
          {/* PART 2: RIGHT SIDE - DYNAMIC PHOTO SHOWCASE */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end relative hero-enter hero-delay-3">
            
            {/* Outer Rotating Glowing Ambient Ring */}
            <div className="absolute w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-gradient-to-tr from-red-600/30 via-rose-500/20 to-orange-500/30 blur-2xl animate-pulse-subtle pointer-events-none -z-10"></div>
            
            {/* Interactive 3D Tilt Card Frame */}
            <div
              ref={cardRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.15s ease-out'
              }}
              className="relative w-full max-w-[340px] sm:max-w-[400px] group"
            >
              {/* Dual Counter-Rotating Orbital Tech Rings */}
              <div className="absolute -inset-5 sm:-inset-7 rounded-full border border-dashed border-red-500/30 dark:border-red-400/25 animate-spin-slow pointer-events-none" />
              <div className="absolute -inset-9 sm:-inset-12 rounded-full border border-dotted border-rose-500/25 dark:border-rose-400/20 animate-spin-reverse-slow pointer-events-none" />

              {/* Outer Neon Gradient Border */}
              <div className="relative p-1.5 rounded-[32px] bg-gradient-to-b from-red-600 via-rose-500 to-orange-500 shadow-2xl shadow-red-600/20 group-hover:shadow-red-600/40 transition-all duration-300">
                
                {/* Inner Card Container */}
                <div className="relative rounded-[26px] bg-[#0B0608] overflow-hidden border border-white/10">
                  
                  {/* Photo Top Mini Bar */}
                  <div className="bg-[#160B0E]/95 px-4 py-2.5 border-b border-red-900/50 flex items-center justify-between text-xs font-mono text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                    </div>
                    <span className="text-[11px] text-red-400 font-semibold flex items-center gap-1">
                      <Terminal className="w-3 h-3" />
                      abir_portrait.dev
                    </span>
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
                  </div>

                  {/* The Image Element */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-br from-[#160B0E] via-[#0B0608] to-red-950">
                    {!hasAllFailed ? (
                      <img
                        key={candidateImages[currentImgIndex]}
                        src={candidateImages[currentImgIndex]}
                        alt="Md. Abir Hossan"
                        onError={handleImageError}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#160B0E]">
                        <div className="w-20 h-20 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/30 mb-3">
                          <Terminal className="w-10 h-10" />
                        </div>
                        <div className="font-heading font-bold text-lg text-white">Md. Abir Hossan</div>
                        <div className="text-xs font-mono text-red-400 mt-1">@codewithabir</div>
                      </div>
                    )}

                    {/* Vertical Laser Scanline Sweep */}
                    <div className="absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-red-400/20 to-transparent animate-scanline-vertical pointer-events-none" />

                    {/* Subtle gradient vignette overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0608] via-transparent to-transparent opacity-60"></div>

                    {/* Bottom overlay badge */}
                    <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-[#160B0E]/85 backdrop-blur-md border border-white/10 flex items-center justify-between">
                      <div>
                        <div className="font-heading font-bold text-sm text-white">
                          Md. Abir Hossan
                        </div>
                        <div className="text-[11px] font-mono text-red-400">
                          @codewithabir
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-mono font-medium">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ======================================================== */}
              {/* DYNAMIC FLOATING BADGES ANCHORED TO PHOTO */}
              {/* ======================================================== */}

              {/* Badge 1: Top-Right (NITER CSE) */}
              <div className="absolute -top-4 -right-4 sm:-right-6 bg-white/95 dark:bg-[#180C10]/90 backdrop-blur-md border border-red-200 dark:border-red-900/60 p-3 rounded-2xl shadow-xl flex items-center gap-3 animate-float pointer-events-none">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    NITER CSE
                  </div>
                  <div className="text-[10px] font-mono text-red-600 dark:text-red-400">
                    Session 2023–2024
                  </div>
                </div>
              </div>

              {/* Badge 2: Bottom-Left (GitHub Activity) */}
              <div className="absolute -bottom-4 -left-4 sm:-left-6 bg-white/95 dark:bg-[#180C10]/90 backdrop-blur-md border border-red-200 dark:border-red-900/60 p-3 rounded-2xl shadow-xl flex items-center gap-3 animate-float-reverse pointer-events-none">
                <div className="w-9 h-9 rounded-xl bg-[#160B0E] text-white flex items-center justify-center shrink-0 border border-red-900/60 shadow-sm">
                  <Github className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    codewithabir
                  </div>
                  <div className="text-[10px] font-mono text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    450+ Commits
                  </div>
                </div>
              </div>

              {/* Badge 3: Top-Left (Leadership) */}
              <div className="hidden sm:flex absolute top-1/2 -left-8 -translate-y-1/2 bg-white/95 dark:bg-[#180C10]/90 backdrop-blur-md border border-red-200 dark:border-red-900/60 py-2 px-3 rounded-xl shadow-lg items-center gap-2 animate-float-delayed pointer-events-none">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-mono font-medium text-slate-700 dark:text-zinc-300">
                  NCC Secretary
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Scroll Indicator */}
        <div className="pt-12 sm:pt-16 flex justify-center hero-enter hero-delay-6">
          <button
            onClick={() => scrollToSection('about')}
            className="flex flex-col items-center gap-2.5 text-slate-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-red-400 transition-colors group focus:outline-none cursor-pointer"
            aria-label="Scroll to About section"
          >
            <span className="w-6 h-10 rounded-full border-2 border-red-400/50 dark:border-red-400/40 flex justify-center p-1.5 group-hover:border-red-500 transition-colors">
              <span className="w-1.5 h-2 rounded-full bg-red-600 dark:bg-red-400 animate-scroll-wheel" />
            </span>
            <span className="text-[11px] font-mono uppercase tracking-widest">Scroll to Reveal</span>
          </button>
        </div>

      </div>

      {/* Progressive Scroll Dim Veil */}
      <div
        data-sticky-shade=""
        style={{ opacity: 0 }}
        className="absolute inset-0 z-20 bg-black pointer-events-none will-change-[opacity]"
      />
    </section>
  );
};

export default Hero;
