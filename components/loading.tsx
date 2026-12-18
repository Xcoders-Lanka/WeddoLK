// src/app/loading.tsx
"use client";

export default function AppLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm">
      <div className="flex flex-col items-center">
        <div className="relative w-16 h-16 flex items-center justify-center mb-3">
          <div className="absolute inset-0 rounded-full border-2 border-orange-500/20 border-t-orange-500 animate-spin" />
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30 animate-pulse">
            <span className="text-base font-black text-white">W</span>
          </div>
        </div>
        <p className="text-xs font-semibold tracking-widest uppercase text-orange-300">
          Loading Weddo.LK...
        </p>
      </div>
    </div>
  );
}