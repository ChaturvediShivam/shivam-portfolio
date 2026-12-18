"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** "ESC · back to files": a real link, plus the Esc key (ignored while typing). */
export default function EscBack() {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      router.push("/#files");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <Link href="/#files" className="dsr-esc dsr-lbl dsr-lbl-muted">
      <kbd>ESC</kbd> · back to files
    </Link>
  );
}
