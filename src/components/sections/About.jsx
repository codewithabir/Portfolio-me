import React, { useState } from 'react';
import SectionHeader from '../common/SectionHeader';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { 
  Terminal, 
  GraduationCap, 
  Code, 
  Lightbulb, 
  Target, 
  Sparkles, 
  Copy, 
  Check, 
  MapPin, 
  Calendar, 
  BookOpen, 
  Users 
} from 'lucide-react';

const About = ({ onOpenResume }) => {
  const { personalData } = usePortfolioData();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('bio.json');

  const jsonSnippet = JSON.stringify(
    {
      name: personalData.name,
      education: {
        degree: "B.Sc in Computer Science & Engineering",
        institution: "NITER",
        session: "2023–2024",
        duration: "4 Years"
      },
      status: "Active Student & Aspiring Software Developer",
      currentFocus: [
        "Data Structures & Algorithms",
        "Fullstack Web Development",
        "Java & C++ OOP",
        "System Design Fundamentals"
      ],
      leadership: "Junior Office Secretary @ NITER Computer Club",
      mission: "To engineer robust, user-centric software solutions."
    },
    null,
    2
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          pill="About Me"
          title="Engineering My Future,"
          highlightedTitle="One Line at a Time"
          subtitle="Discover my academic roots at NITER, my technical passions, and my drive to build digital solutions that matter."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Developer Terminal Profile Card */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="terminal-window shadow-2xl transition-all duration-300 hover:border-red-500/35">
              {/* Terminal Titlebar */}
              <div className="bg-[#160B0E]/95 border-b border-red-900/50 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/85"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400/80"></div>
                  <div className="w-3 h-3 rounded-full bg-rose-400/80"></div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 bg-[#0A0507]/85 px-2 py-0.5 rounded-lg border border-red-900/60 text-xs font-mono text-zinc-400">
                  <Terminal className="w-3 h-3 text-red-400" />
                  <span>abir_developer_profile.json</span>
                </div>

                {/* Copy Button */}
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-md hover:bg-red-950/60 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                  title="Copy JSON representation"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-red-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Terminal Code Body */}
              <div className="p-5 font-mono text-xs sm:text-sm text-zinc-300 leading-relaxed overflow-x-auto bg-[#0B0608]">
                <pre className="text-zinc-300">
                  <code>
                    <span className="text-red-400">&#123;</span>
                    {'\n'}  <span className="text-rose-400">"developer"</span>: <span className="text-amber-300">"{personalData.name}"</span>,
                    {'\n'}  <span className="text-rose-400">"role"</span>: <span className="text-orange-300">"Aspiring Software Developer"</span>,
                    {'\n'}  <span className="text-rose-400">"university"</span>: &#123;
                    {'\n'}    <span className="text-red-400">"name"</span>: <span className="text-amber-300">"NITER"</span>,
                    {'\n'}    <span className="text-red-400">"department"</span>: <span className="text-amber-300">"Computer Science & Engineering"</span>,
                    {'\n'}    <span className="text-red-400">"session"</span>: <span className="text-rose-300">"2023–2024"</span>,
                    {'\n'}    <span className="text-red-400">"duration"</span>: <span className="text-rose-300">"4 Years"</span>
                    {'\n'}  &#125;,
                    {'\n'}  <span className="text-rose-400">"currentlyLearning"</span>: [
                    {'\n'}    <span className="text-orange-300">"Data Structures & Algorithms"</span>,
                    {'\n'}    <span className="text-orange-300">"Web Development (React / Tailwind)"</span>,
                    {'\n'}    <span className="text-orange-300">"Java & C++ Object-Oriented Programming"</span>,
                    {'\n'}    <span className="text-orange-300">"Software Architecture Concepts"</span>
                    {'\n'}  ],
                    {'\n'}  <span className="text-rose-400">"leadership"</span>: <span className="text-amber-300">"Junior Office Secretary, NITER Computer Club"</span>,
                    {'\n'}  <span className="text-rose-400">"github"</span>: <span className="text-red-300">"github.com/{personalData.githubUsername}"</span>,
                    {'\n'}  <span className="text-rose-400">"openForWork"</span>: <span className="text-amber-300">true</span>
                    {'\n'}<span className="text-red-400">&#125;</span>
                  </code>
                </pre>
              </div>

              {/* Terminal Footer status */}
              <div className="bg-[#160B0E]/95 border-t border-red-900/40 px-4 py-2 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  Active Process: Continuous Learning
                </span>
                <span>UTF-8 · JSON · node v24</span>
              </div>
            </div>
          </div>

          {/* Right Column: Bio narrative and quick stats */}
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
            <div className="space-y-4">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Who I Am & What Drives Me
              </h3>
              
              <p className="text-slate-600 dark:text-zinc-300 leading-relaxed text-base">
                I am <strong className="text-slate-900 dark:text-white">Md. Abir Hossan</strong>, a Computer Science and Engineering (CSE) student at the 
                <strong className="text-red-600 dark:text-red-400"> National Institute of Textile Engineering and Research (NITER)</strong> (Session 2023–2024).
              </p>

              <p className="text-slate-600 dark:text-zinc-300 leading-relaxed text-base">
                My passion lies at the intersection of programming, web development, software engineering, and technology. I am continuously exploring how clean code and logical algorithms solve real-world complexities.
              </p>

              <p className="text-slate-600 dark:text-zinc-300 leading-relaxed text-base">
                Every day, I invest dedicated hours into mastering <span className="text-red-600 dark:text-red-400 font-medium">Data Structures and Algorithms (DSA)</span>, 
                <span className="text-red-600 dark:text-red-400 font-medium"> Object-Oriented Programming (Java / C++)</span>, and <span className="text-red-600 dark:text-red-400 font-medium">Modern Web Development</span>.
              </p>

              <p className="text-slate-600 dark:text-zinc-300 leading-relaxed text-base">
                My ultimate goal is to become an accomplished, innovative Software Engineer who crafts high-impact, reliable digital solutions that enrich lives and empower communities.
              </p>
            </div>

            {/* Quick Stat Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 pt-2">
              <div className="glass-card p-4 rounded-xl border border-red-200/80 dark:border-red-900/45">
                <div className="flex items-center gap-2.5 mb-1 text-red-600 dark:text-red-400">
                  <GraduationCap className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase font-semibold">Undergrad</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-base">NITER CSE</div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">Session 2023–2024 (4 Yrs)</div>
              </div>

              <div className="glass-card p-4 rounded-xl border border-red-200/80 dark:border-red-900/45">
                <div className="flex items-center gap-2.5 mb-1 text-red-600 dark:text-red-400">
                  <Users className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase font-semibold">Leadership</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-base">NCC Secretary</div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">Junior Office Secretary</div>
              </div>

              <div className="glass-card p-4 rounded-xl border border-red-200/80 dark:border-red-900/45">
                <div className="flex items-center gap-2.5 mb-1 text-red-600 dark:text-red-400">
                  <Code className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase font-semibold">Core Focus</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-base">Software Dev</div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">DSA & Web Technologies</div>
              </div>

              <div className="glass-card p-4 rounded-xl border border-red-200/80 dark:border-red-900/45">
                <div className="flex items-center gap-2.5 mb-1 text-red-600 dark:text-red-400">
                  <MapPin className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase font-semibold">Location</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-base">Dhaka</div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">Bangladesh</div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider bg-gradient-to-r from-red-600 via-rose-600 to-red-500 text-white hover:opacity-95 transition-all shadow-md shadow-red-600/20 cursor-pointer"
              >
                <span>Download My Full Resume</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
