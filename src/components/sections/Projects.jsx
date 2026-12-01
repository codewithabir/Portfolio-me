import React, { useState } from 'react';
import SectionHeader from '../common/SectionHeader';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { 
  ExternalLink, 
  Sparkles, 
  Code2, 
  Eye, 
  Layers, 
  CheckCircle2, 
  Terminal, 
  FolderGit2, 
  Star, 
  GitFork 
} from 'lucide-react';
import { Github } from '../common/BrandIcons';

const Projects = ({ onSelectProject }) => {
  const { projectsData } = usePortfolioData();
  const [filter, setFilter] = useState('All');

  const featuredProject = projectsData.find(p => p.featured);
  const otherProjects = projectsData.filter(p => !p.featured);

  const categories = ['All', 'Web Development', 'Software & C++'];

  const filteredProjects = filter === 'All'
    ? otherProjects
    : otherProjects.filter(p => p.category === filter);

  return (
    <section className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          pill="Portfolio Showcase"
          title="Featured Creations &"
          highlightedTitle="Software Projects"
          subtitle="A selection of web applications, systems programs, and problem-solving tools engineered with performance, clean code, and intuitive UX in mind."
        />

        {/* Featured Project Spotlight */}
        {featuredProject && (
          <div className="mb-16">
            <div className="relative rounded-3xl p-1 bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 shadow-2xl shadow-red-600/15">
              <div className="rounded-[22px] bg-white dark:bg-[#0D080A] p-6 sm:p-8 lg:p-10 transition-colors">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Left Column: Visual Mockup Showcase */}
                  <div className="lg:col-span-6">
                    <div className="terminal-window rounded-2xl overflow-hidden border border-red-200 dark:border-red-900/60 shadow-xl bg-[#0B0608]">
                      {/* Browser Mockup Top Bar */}
                      <div className="bg-[#160B0E] px-4 py-3 border-b border-red-900/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-red-500"></span>
                          <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                          <span className="w-3 h-3 rounded-full bg-rose-400"></span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 bg-[#0B0608] px-3 py-1 rounded-md border border-red-900/50">
                          https://codewithabir.github.io/algorithm-visualizer
                        </div>
                        <Sparkles className="w-3.5 h-3.5 text-red-400" />
                      </div>

                      {/* Visual UI Simulation Container */}
                      <div className="p-6 bg-gradient-to-br from-[#0D080A] via-[#180C10] to-[#12070A] min-h-[260px] flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs font-mono text-zinc-400 border-b border-red-900/50 pb-3">
                          <span className="text-red-400 font-semibold flex items-center gap-1.5">
                            <Terminal className="w-3.5 h-3.5" />
                            Algorithm Sandbox: Dijkstra & A*
                          </span>
                          <span className="text-rose-400">FPS: 60 | Status: Solved</span>
                        </div>

                        {/* Interactive-looking Pathfinding Grid Simulation */}
                        <div className="grid grid-cols-10 gap-1.5 my-4 p-2 bg-[#0A0507]/85 rounded-xl border border-red-900/40">
                          {Array.from({ length: 40 }).map((_, i) => {
                            const isStart = i === 2;
                            const isEnd = i === 37;
                            const isPath = [12, 13, 14, 24, 25, 26, 36].includes(i);
                            const isWall = [3, 4, 15, 23, 33].includes(i);

                            return (
                              <div
                                key={i}
                                className={`h-4 sm:h-5 rounded-sm transition-all duration-300 ${
                                  isStart
                                    ? 'bg-red-500 ring-2 ring-red-400 animate-pulse'
                                    : isEnd
                                    ? 'bg-amber-400 ring-2 ring-amber-300'
                                    : isPath
                                    ? 'bg-rose-400 shadow-sm shadow-rose-400/50'
                                    : isWall
                                    ? 'bg-red-950/90'
                                    : 'bg-red-900/25 hover:bg-red-800/40'
                                }`}
                              />
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                          <span className="text-red-300">● Start: (0, 2)</span>
                          <span className="text-rose-300">■ Optimal Path: 7 steps</span>
                          <span className="text-amber-300">◆ Target: (3, 7)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Project Meta & CTAs */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20">
                      <Sparkles className="w-3.5 h-3.5 text-red-500" />
                      <span>{featuredProject.badge}</span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                      {featuredProject.title}
                    </h3>

                    <p className="text-slate-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed">
                      {featuredProject.shortDescription}
                    </p>

                    {/* Key Highlights list */}
                    <div className="space-y-2 pt-1">
                      {featuredProject.highlights.map((h, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
                          <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {featuredProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-lg text-xs font-mono font-medium bg-red-100/70 dark:bg-[#1E0F14] text-slate-700 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Action Buttons: GitHub & Live Demo */}
                    <div className="flex flex-wrap items-center gap-3 pt-4">
                      <a
                        href={featuredProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-red-600 via-rose-600 to-red-500 text-white shadow-md shadow-red-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Live Demo</span>
                      </a>

                      <a
                        href={featuredProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#180C10] text-slate-800 dark:text-zinc-200 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <Github className="w-4 h-4" />
                        <span>View Source Code</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Filters for Project Grid */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              More Projects & Code Repositories
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
              Select a category to filter through student projects, software systems, and web tools.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  filter === cat
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#1A0E12] text-slate-600 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50 hover:border-red-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 lg:gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="glass-card glass-card-hover group rounded-2xl border border-red-200/80 dark:border-red-900/45 overflow-hidden flex flex-col justify-between transition-all duration-300"
            >
              {/* Card Header Preview Window */}
              <div className="p-5 border-b border-red-100 dark:border-red-900/40 bg-red-50/60 dark:bg-[#170C10]/70">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-300 dark:bg-red-900"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-red-300 dark:bg-red-900"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-red-300 dark:bg-red-900"></span>
                  </div>

                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20 font-medium">
                    {project.badge}
                  </span>
                </div>

                <h4 className="font-heading font-bold text-xl text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                  {project.title}
                </h4>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-2 line-clamp-3 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* Highlights & Tech Stack */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  {project.highlights && project.highlights.slice(0, 2).map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                {/* Tech Badges */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-red-100/70 dark:bg-[#1E0F14] text-slate-700 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Action Buttons: GitHub and Live Demo */}
                <div className="pt-4 border-t border-red-100 dark:border-red-900/40 flex items-center justify-between gap-3">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#180C10] text-slate-700 dark:text-zinc-300 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub Code</span>
                  </a>

                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm hover:opacity-95 transition-opacity"
                  >
                    <span>Live Preview</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
