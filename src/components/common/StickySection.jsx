import React, { useEffect, useRef } from 'react';

const StickySection = ({
  children,
  index = 1,
  variant = 'base',
  isLast = false,
  className = '',
}) => {
  const sheetRef = useRef(null);

  // Write dynamic sticky top directly to DOM so tall sections scroll to bottom before sticking with zero re-renders
  useEffect(() => {
    if (isLast) return;
    const el = sheetRef.current;
    if (!el) return;

    const updateStickyTop = () => {
      if (!sheetRef.current) return;
      const nextTopVal = Math.min(0, window.innerHeight - sheetRef.current.offsetHeight);
      sheetRef.current.style.top = `${nextTopVal}px`;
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
  }, [isLast]);

  const surfaceClass =
    variant === 'tinted'
      ? 'bg-[#F8F1F2] dark:bg-[#140B0E]'
      : 'bg-[#FCF9F9] dark:bg-[#0D080A]';

  return (
    <div
      ref={sheetRef}
      data-sticky-sheet=""
      style={isLast ? { zIndex: index + 1 } : { top: '0px', zIndex: index + 1 }}
      className={`${
        isLast ? 'relative' : 'sticky min-h-screen flex flex-col justify-center pb-12 sm:pb-16'
      } -mt-8 sm:-mt-12 rounded-t-[32px] sm:rounded-t-[48px] ${surfaceClass} border-t border-red-500/25 dark:border-red-500/35 shadow-[0_-14px_32px_-10px_rgba(20,5,8,0.14)] dark:shadow-[0_-18px_40px_-10px_rgba(0,0,0,0.78)] overflow-x-clip transition-colors duration-300 ${className}`}
    >
      {/* Top glowing crimson rim & handle pill */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-500/80 to-transparent pointer-events-none" />
      <div className="pt-4 pb-1 flex justify-center pointer-events-none">
        <div className="w-14 h-1.5 rounded-full bg-red-300/75 dark:bg-red-500/35" />
      </div>

      {/* Depth recession wrapper driven by centralized RAF loop */}
      <div
        data-sticky-inner=""
        className="w-full flex-1 flex flex-col justify-center will-change-transform origin-top"
      >
        {children}
      </div>

      {/* Progressive Scroll Dim Veil */}
      {!isLast && (
        <div
          data-sticky-shade=""
          style={{ opacity: 0 }}
          className="absolute inset-0 z-20 bg-black pointer-events-none will-change-[opacity]"
        />
      )}
    </div>
  );
};

export default StickySection;
