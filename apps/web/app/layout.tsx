import "./globals.css";
import type { ReactNode } from "react";
export const metadata = { title: "Runtime — Daily dev game", description: "Five dev puzzles a day. Prove you're not just vibecoding." };
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
