"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "promo-badge-dismissed-mongol-hel";
const LINK_URL = "https://tsahimsurgalt.mn/ai-event.php";

export default function PromoBadge() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      setDismissed(stored === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  function handleDismiss(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }

  if (dismissed) return null;

  return (
    <>
      <div className="fixed z-40 bottom-4 right-4 md:bottom-6 md:right-6 print:hidden">
        <a
          href={LINK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex items-center gap-2 pl-3 pr-4 py-3 bg-gradient-to-br from-clay-400 to-steppe-500 text-white font-semibold rounded-pill shadow-pop transition-all duration-300 hover:scale-105 hover:shadow-lg promo-attention"
          aria-label="Ийм систем хийж сурах"
        >
          <span className="text-2xl promo-rocket inline-block">🚀</span>
          <span className="hidden sm:inline text-sm whitespace-nowrap">
            Ийм систем хийж сурах уу?
          </span>
          <span className="sm:hidden text-sm">Сурах уу?</span>

          <button
            onClick={handleDismiss}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white text-ink-800 text-xs shadow border border-parchment-200 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-parchment-100"
            aria-label="Хаах"
          >
            ×
          </button>
        </a>
      </div>

      <style jsx>{`
        @keyframes promo-attention {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .promo-attention {
          animation: promo-attention 2.5s ease-in-out infinite;
        }
        @keyframes promo-wiggle {
          0%, 100% { transform: rotate(-8deg); }
          50% { transform: rotate(8deg); }
        }
        .promo-rocket {
          animation: promo-wiggle 1.2s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}
