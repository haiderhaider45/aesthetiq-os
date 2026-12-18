import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "AesthetIQ OS — Med Spa AI Front Desk, CRM & Revenue Platform",
  description:
    "All-in-one AI receptionist, website scraper, GoHighLevel-style pipeline CRM, ad ROI attribution, and 90-day rebooking OS for medical spas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased text-stone-900 bg-[#faf7f2]">
        {children}
      </body>
    </html>
  );
}
