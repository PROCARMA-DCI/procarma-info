import { Barlow, Lexend, Nunito_Sans } from "next/font/google";

export const lexend = Lexend({
  subsets: ["latin"],
  weight: ["200", "400", "500", "600", "700"],
  variable: "--font-lexend",
  display: "swap",
});

export const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
  display: "swap",
});

/** Used by the dashboard-tour mock UI (font stack 'Avenir Next', 'Avenir', 'Nunito Sans'). */
export const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-nunito-sans",
  display: "swap",
});
