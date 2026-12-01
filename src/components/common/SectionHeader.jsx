import React from 'react';

const SectionHeader = ({ pill, title, highlightedTitle, subtitle, align = "center" }) => {
  const isCenter = align === "center";
  
  return (
    <div className={`mb-12 md:mb-16 ${isCenter ? 'text-center max-w-3xl mx-auto' : 'text-left max-w-2xl'}`}>
      {pill && (
        <div className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-3.5 border border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300 ${isCenter ? 'mx-auto' : ''}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          {pill}
        </div>
      )}
      
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-4 leading-tight">
        {title}{' '}
        {highlightedTitle && (
          <span className="bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 dark:from-red-500 dark:via-rose-400 dark:to-amber-400 bg-clip-text text-transparent">
            {highlightedTitle}
          </span>
        )}
      </h2>
      
      {subtitle && (
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
