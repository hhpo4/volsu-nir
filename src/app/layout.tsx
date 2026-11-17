import type { Metadata } from "next";
import { Header } from "@/widgets/Header";
import { Footer } from "@/widgets/Footer";
import "./styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Направления обучения | ВолГУ",
    template: "%s | ВолГУ",
  },
  description:
    "Направления обучения Волгоградского государственного университета.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <a className="skipLink" href="#main">
          К содержимому
        </a>
        <Header />
        <main id="main" className="container">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
