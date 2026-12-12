// Re-mounts on every navigation, so the CSS fade in globals.css (.page-fade)
// plays once per page. CSS-only: no client JS, and content is never hidden
// before hydration (animation starts at 0.01 opacity so LCP still registers).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>;
}
