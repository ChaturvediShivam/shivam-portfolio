import Loader from "@/components/dossier/Loader";
import Hud from "@/components/dossier/Hud";
import DossierMotion from "@/components/dossier/DossierMotion";
import Hero from "@/components/dossier/Hero";
import Timeline from "@/components/dossier/Timeline";
import MethodTable from "@/components/dossier/MethodTable";
import CaseGrid from "@/components/dossier/CaseGrid";
import Writing from "@/components/dossier/Writing";
import Services from "@/components/dossier/Services";
import ContactDossier from "@/components/dossier/ContactDossier";
import Wipe from "@/components/dossier/Wipe";

/**
 * Runs before first paint. Always marks html[data-js], which the pinned layouts
 * in app/dossier.css require, so with JavaScript off the page is a plain stack
 * instead of piled-up cards. On a first visit (motion allowed, no #hash target)
 * it also sets html[data-loader], so the CSS shows the loader with no flash for
 * return visitors. Reduced motion never sets it.
 */
const LOADER_GATE = `var d=document.documentElement;d.dataset.js="1";try{if(!location.hash&&!localStorage.getItem("dossier:seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.loader="1"}catch(e){}`;

/**
 * Re-render at most hourly so the career timeline (which depends on today's
 * date: see getRoles in constants/dossier.ts) moves on after a role's last day
 * without a redeploy.
 */
export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: LOADER_GATE }} />
      <Loader />
      <Hud />
      <DossierMotion />
      <Hero />
      <Wipe to={1} />
      <Timeline />
      <Wipe to={2} />
      <MethodTable />
      <Wipe to={3} />
      <CaseGrid />
      <Wipe to={4} />
      <Writing />
      <Wipe to={5} />
      <Services />
      <Wipe to={6} />
      <ContactDossier />
    </>
  );
}
