import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIENEP · UTEC",
  description:
    "Seguimiento Integral de Estudiantes con Necesidades Educativas Personalizadas — Universidad Tecnológica",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-black font-sans selection:bg-utec-cyan-soft selection:text-black">
        {children}
      </body>
    </html>
  );
}
