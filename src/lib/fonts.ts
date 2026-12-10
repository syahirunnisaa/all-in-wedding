import { Cinzel, Cormorant_Garamond, Great_Vibes } from "next/font/google";

// Extra display fonts used by the monogram and wedding card designers.
export const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script" });
export const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" });
export const cormorant = Cormorant_Garamond({ weight: ["400", "500"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-cormorant" });

export const designFontVars = `${greatVibes.variable} ${cinzel.variable} ${cormorant.variable}`;
