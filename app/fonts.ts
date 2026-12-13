import localFont from "next/font/local";

/**
 * Self-hosted: the build used to fetch these from Google Fonts, and one CI build
 * failed on that network call. Latin subset only, as before. Both files are the
 * variable woff2 that fonts.googleapis.com serves (Inter v21, Fraunces v40);
 * re-download them from there to update.
 */
export const inter = localFont({
  src: "./fonts/Inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-body",
  display: "swap",
});

export const fraunces = localFont({
  src: "./fonts/Fraunces-latin-variable.woff2",
  weight: "400 500",
  variable: "--font-display",
  display: "swap",
});
