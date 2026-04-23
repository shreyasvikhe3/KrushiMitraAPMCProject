import React from 'react';

const SplashScreen = () => {
  return (
    <div className="splash-screen fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.26),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.2),_transparent_28%),linear-gradient(180deg,_#f7fff4_0%,_#eef7f1_45%,_#f8fafc_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.2),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.16),_transparent_26%),linear-gradient(180deg,_#020617_0%,_#0f172a_48%,_#111827_100%)]">
      <div className="absolute left-[16%] top-[22%] h-40 w-40 rounded-full bg-emerald-200/55 blur-3xl dark:bg-emerald-500/20" />
      <div className="absolute bottom-[18%] right-[14%] h-44 w-44 rounded-full bg-amber-200/45 blur-3xl dark:bg-amber-500/18" />

      <div className="relative flex flex-col items-center">
        <div className="splash-ring-wrap relative flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40">
          <span className="splash-ring splash-ring-1" />
          <span className="splash-ring splash-ring-2" />
          <span className="splash-core">
            <span className="splash-km">KM</span>
          </span>
        </div>

        <h1 className="mt-8 font-display text-4xl font-bold tracking-wide text-slate-900 dark:text-white sm:text-5xl">
          KrushiMitra
        </h1>
        <p className="mt-2 text-sm font-semibold uppercase tracking-[0.28em] text-emerald-800 dark:text-emerald-300">
          APMC Nandgaon
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
