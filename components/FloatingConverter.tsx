
"use client";

import { useState } from "react";
import UnitConverter from "./UnitConverter";

export default function FloatingConverter() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside
      className="fixed right-0 top-1/2 z-[9999] flex w-max max-w-full items-center transition-transform duration-300 ease-in-out"
      style={{
        transform: isOpen
          ? "translate(0, -50%)"
          : "translate(calc(100% - 40px), -50%)",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setIsOpen(false);
      }}
    >
      {/* Open and Close Button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={
          isOpen ? "Close converter" : "Open converter"
        }
        aria-expanded={isOpen}
        aria-controls="floating-converter-panel"
        title={isOpen ? "Close Converter" : "Open Converter"}
        className="flex h-24 w-10 shrink-0 cursor-pointer items-center justify-center rounded-l-full bg-[#d9d9d9] text-black shadow-md transition-colors hover:bg-gray-300"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isOpen ? (
            <path d="m9 18 6-6-6-6" />
          ) : (
            <path d="m15 18-6-6 6-6" />
          )}
        </svg>
      </button>

      {/* Floating Converter Panel */}
      <div
        id="floating-converter-panel"
        aria-hidden={!isOpen}
        className={`max-h-[85vh] w-[360px] max-w-[calc(100vw-40px)] overflow-y-auto rounded-l-2xl border border-gray-200 bg-white shadow-2xl transition-[visibility] ${
          isOpen ? "visible" : "invisible"
        }`}
        style={{
          transitionDelay: isOpen ? "0ms" : "300ms",
        }}
      >
        <UnitConverter />
      </div>
    </aside>
  );
}
