import React, { useState } from 'react';
import SectionHeader from '../common/SectionHeader';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { 
  Code2, 
  Cpu, 
  Coffee, 
  FileCode, 
  FileCode2, 
  Layout, 
  Palette, 
  Atom, 
  Sparkles, 
  Network, 
  Layers, 
  Terminal, 
  Workflow, 
  GitBranch, 
  Code, 
  TerminalSquare,
  CheckCircle2
} from 'lucide-react';
import { Github } from '../common/BrandIcons';

// Icon mapper helper
const getSkillIcon = (iconName) => {
  const iconProps = { className: "w-5 h-5 transition-transform duration-300 group-hover:scale-110" };
  switch (iconName) {
    case 'Code2': return <Code2 {...iconProps} />;
    case 'Cpu': return <Cpu {...iconProps} />;
    case 'Coffee': return <Coffee {...iconProps} />;
    case 'FileCode2': return <FileCode2 {...iconProps} />;
    case 'FileCode': return <FileCode {...iconProps} />;
    case 'Layout': return <Layout {...iconProps} />;
    case 'Palette': return <Palette {...iconProps} />;
    case 'Atom': return <Atom {...iconProps} />;
    case 'Sparkles': return <Sparkles {...iconProps} />;
    case 'Network': return <Network {...iconProps} />;
    case 'Layers': return <Layers {...iconProps} />;
    case 'Terminal': return <Terminal {...iconProps} />;
    case 'Workflow': return <Workflow {...iconProps} />;
    case 'GitBranch': return <GitBranch {...iconProps} />;
    case 'Github': return <Github {...iconProps} />;
    case 'Code': return <Code {...iconProps} />;
    case 'TerminalSquare': return <TerminalSquare {...iconProps} />;
    default: return <Code2 {...iconProps} />;
  }
};

const Skills = () => {
  const { skillsData } = usePortfolioData();
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = skillsData.categories || [];
  const filteredCategories = activeCategory === 'all'
    ? categories
    : categories.filter(c => c.id === activeCategory);

  return (
    <section className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          pill="Technical Stack"
          title="Skills, Frameworks &"
          highlightedTitle="Tooling Ecosystem"
          subtitle="A comprehensive inventory of programming languages, web technologies, CS fundamentals, and development tools I work with daily."
        />

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25'
                : 'bg-white dark:bg-[#1A0E12] text-slate-600 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50 hover:border-red-400'
            }`}
          >
            All Disciplines
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25'
                  : 'bg-white dark:bg-[#1A0E12] text-slate-600 dark:text-zinc-300 border border-red-200/80 dark:border-red-900/50 hover:border-red-400'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Categorized Skills Grid */}
        <div className="space-y-12">
          {filteredCategories.map((category) => (
            <div key={category.id} className="space-y-5">
              <div className="flex items-center justify-between border-b border-red-200/70 dark:border-red-900/50 pb-3">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {category.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
                    {category.description}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-red-100/80 dark:bg-[#1E0F14] text-red-700 dark:text-red-300">
                  {category.skills.length} Items
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {category.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="glass-card glass-card-hover group p-5 rounded-2xl border border-red-200/80 dark:border-red-900/45 relative overflow-hidden transition-all duration-300"
                  >
                    {/* Top gradient accent line */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${skill.color} opacity-80 group-hover:opacity-100 transition-opacity`}></div>

                    <div className="flex items-start justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-red-100/70 dark:bg-[#221016] border border-red-200/80 dark:border-red-900/50 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:border-red-500/50 transition-colors shadow-sm">
                        {getSkillIcon(skill.icon)}
                      </div>

                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border border-red-200/80 dark:border-red-900/60 bg-red-50 dark:bg-[#221016]/80 text-slate-600 dark:text-zinc-300 font-medium">
                        {skill.level}
                      </span>
                    </div>

                    <h4 className="font-heading font-bold text-lg text-slate-900 dark:text-white mb-1 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                      {skill.name}
                    </h4>

                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                      {skill.tag}
                    </p>

                    <div className="mt-4 pt-3 border-t border-red-100 dark:border-red-900/40 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
                      <CheckCircle2 className="w-3.5 h-3.5 text-red-500" />
                      <span>Actively Practiced</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
