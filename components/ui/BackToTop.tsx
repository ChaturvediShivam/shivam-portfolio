"use client";

import { getEngine, scrollToY } from "@/lib/motion-engine";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    // Through Lenis (with the site curve) when it is running, native smooth otherwise.
    if (getEngine()) scrollToY(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50 flex items-center justify-center w-11 h-11 rounded-full bg-ink text-paper shadow-lg transition-all duration-300 ease-calm hover:bg-ink/90 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-gold-line ${
 visible
 ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <ArrowUp size={20} />
    </button>
  );
}
