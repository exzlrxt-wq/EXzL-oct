import "./globals.css";
import Script from "next/script";
import SmoothScrolling from "@/components/SmoothScrolling";
import GrainOverlay from "@/components/GrainOverlay";
import GlobalTransition from "@/components/GlobalTransition";
import { SEO, SITE } from "@/content/site";
import {
  Cormorant_Garamond,
  Syne,
  JetBrains_Mono,
  Space_Grotesk,
  Inter,
} from "next/font/google";

// Self-hosted via Vercel CDN — zero external DNS, zero render block
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});
const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-syne",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-mono",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-grotesk",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

const SITE_URL = SITE.domain; // https://www.exzlr.com (matches live 200 OK origin — zero redirect mismatch)
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || "";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO.title,
    template: "%s | EXZLR",
  },
  description: SEO.description,
  keywords: SEO.keywords,
  authors: [{ name: "Ojas", url: SITE_URL }],
  creator: "Ojas / EXZLR",
  publisher: "EXZLR",
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/`,
    siteName: "EXZLR",
    title: SEO.ogTitle,
    description: SEO.ogDescription,
    images: [{ url: "/exzlr-og.png", width: 1200, height: 630, alt: "EXZLR — Business, unmanned." }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@exzlr",
    creator: "@exzlr",
    title: SEO.ogTitle,
    description: SEO.ogDescription,
    images: ["/exzlr-og.png"],
  },
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  ...(GSC_VERIFICATION ? { verification: { google: GSC_VERIFICATION } } : {}),
};

// themeColor must live in viewport export in Next.js 15+
export const viewport = {
  themeColor: "#030405",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#ojas`,
      name: "Ojas",
      url: `${SITE_URL}/`,
      jobTitle: SEO.jobTitle,
      worksFor: { "@id": `${SITE_URL}/#organization` },
      sameAs: [SITE.instagram],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "EXZLR",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/exzlr-logo.png`,
      email: SITE.email,
      telephone: SITE.phone,
      foundingDate: "2023",
      founder: { "@id": `${SITE_URL}/#ojas` },
      areaServed: [
        { "@type": "City", name: "Vadodara" },
        { "@type": "State", name: "Gujarat" },
        { "@type": "Country", name: "India" },
      ],
      sameAs: [SITE.instagram],
      description: SEO.orgDescription,
      contactPoint: {
        "@type": "ContactPoint",
        email: SITE.email,
        telephone: SITE.phone,
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Gujarati"],
      },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: "EXZLR",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/exzlr-og.png`,
      description: SEO.description,
      email: SITE.email,
      telephone: SITE.phone,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Vadodara",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      areaServed: "India",
      provider: { "@id": `${SITE_URL}/#organization` },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "EXZLR Autonomous Business Engines",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Inbound & Dead-Lead Revival" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Outbound Signal Hunter" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Content & Ad Waste Watchdog" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Billing, Reviews & Referrals" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Market Watch" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Owner Brief & Safety Switch" } },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "EXZLR",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-IN",
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What does EXZLR set up for a business?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "EXZLR builds a dedicated business engine on your own server with three layers: Reflection (memory and daily guidance), six modular Engines (Inbound & Revival, Outbound Hunter, Content & Ads, Money & Retention, Market Watch, Owner Brief), and modular Automations you approve with Yes or No.",
          },
        },
        {
          "@type": "Question",
          name: "Who owns the server, data, and AI API keys?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The client owns the server, accounts, API keys, and business data directly in their own name. Run cost — tracked weekly inside the Elixir synopsis — is completely open-book.",
          },
        },
        {
          "@type": "Question",
          name: "Can EXZLR post, message, or spend money without approval?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Outbound posts, campaigns, and key actions pause at a human Yes/No approval gate, and an automatic Safety Switch pauses failing workflows immediately.",
          },
        },
        {
          "@type": "Question",
          name: "How long does setup take?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Typical delivery runs 2–3 weeks across three meetings: kickoff, midway review, and full handover with monitoring active.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${syne.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} ${inter.variable}`}
    >
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
        <GlobalTransition />
        <GrainOverlay />
        <div id="progress-bar" />
        <SmoothScrolling>{children}</SmoothScrolling>
      </body>
    </html>
  );
}
