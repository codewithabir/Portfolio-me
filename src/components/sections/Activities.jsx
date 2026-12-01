import React from 'react';
import SectionHeader from '../common/SectionHeader';
import { clubRolesData } from '../../data/portfolioData';
import {
  Users,
  Calendar,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const Activities = () => {
  return (
    <section className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          pill="Leadership & Club Roles"
          title="Campus Organizations &"
          highlightedTitle="Club Leadership"
          subtitle="Static record of active executive roles, campus community leadership, and technical club coordination at NITER."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {clubRolesData.map((roleItem, index) => {
            const isLeadership = index === 0;
            return (
              <div
                key={roleItem.title || index}
                className={`glass-card glass-card-hover rounded-2xl p-6 sm:p-8 border relative flex flex-col justify-between transition-all duration-300 ${
                  isLeadership
                    ? 'border-red-500/40 dark:border-red-500/50 shadow-red-500/5'
                    : 'border-red-200/80 dark:border-red-900/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20">
                      {isLeadership ? (
                        <Users className="w-3.5 h-3.5" />
                      ) : (
                        <Calendar className="w-3.5 h-3.5" />
                      )}
                      <span>{roleItem.badge}</span>
                    </span>

                    <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                      {roleItem.period}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-1">
                    {roleItem.title}
                  </h3>

                  <div className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3 font-mono">
                    {roleItem.role}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed mb-5">
                    {roleItem.description}
                  </p>

                  <div className="space-y-2.5 mb-6">
                    {roleItem.keyResponsibilities.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-zinc-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {roleItem.impact && (
                  <div className="pt-4 mt-2 border-t border-red-100 dark:border-red-900/40">
                    <div className="text-xs font-mono text-red-600 dark:text-red-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{roleItem.impact}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Activities;
