import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const sans = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

const title = `${site.brand.name} | Balcony design & makeovers in Gurugram`;
const description =
  "Complete balcony makeovers in Gurugram: personalised design, furniture, plants, lighting and flooring, installed by our team. Free design consultation.";

export const metadata: Metadata = {
  metadataBase: new URL(site.brand.domain),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "en_IN", siteName: site.brand.name, images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  /* Meta Business domain verification for madebyuswithlove.com (portfolio "Made by Us") */
  other: { "facebook-domain-verification": "hddlr9n9z864hm346e3b17u58yirkm" },
};

export const viewport: Viewport = {
  themeColor: "#1f3a2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: enable motion classes, and play the brand entrance once per session
            (landing page only, never for reduced motion). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;d.classList.add('js');try{if(location.pathname==='/'&&!sessionStorage.getItem('nk-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-intro','');sessionStorage.setItem('nk-intro','1')}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <div className="intro" aria-hidden="true">
          <div>
            <span className="intro-mark">{site.brand.name}</span>
            <span className="intro-line" />
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
