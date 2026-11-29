import type { Metadata } from "next";
import { Golos_Text, Unbounded } from "next/font/google";
import { AdmissionsTicker } from "@/widgets/AdmissionsTicker";
import { Footer } from "@/widgets/Footer";
import { Header } from "@/widgets/Header";
import styles from "./layout.module.css";
import "./styles/globals.css";

const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-golos",
});

const unbounded = Unbounded({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-unbounded",
});

export const metadata: Metadata = {
  title: {
    default: "Поступление в ВолГУ",
    template: "%s | ВолГУ",
  },
  description:
    "Направления обучения Волгоградского государственного университета.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${golos.variable} ${unbounded.variable}`}>
      <body className={styles.body}>
        <a className={styles.skipLink} href="#main">
          К содержимому
        </a>
        <Header />
        <AdmissionsTicker />
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
