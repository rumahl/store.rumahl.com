import type {Metadata, Viewport} from "next";
import "./rwds-tokens.css";
import "./rwds.css";
import "./store.css";
import {SiteFooter} from "@/components/SiteFooter";
import {SiteHeader} from "@/components/SiteHeader";

const site = "https://store.rumahl.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "rumahl store — apps and themes for rumahl OS",
    template: "%s — rumahl store",
  },
  description: "The public store for signed apps and themes for rumahl OS. Browse the catalog, inspect permissions and install through the OS Store.",
  applicationName: "rumahl store",
  openGraph: {
    type: "website",
    url: site,
    siteName: "rumahl store",
    title: "rumahl store",
    description: "Signed apps and themes for rumahl OS.",
  },
  twitter: {
    card: "summary",
    title: "rumahl store",
    description: "Signed apps and themes for rumahl OS.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    {media: "(prefers-color-scheme: light)", color: "#f0f1f5"},
    {media: "(prefers-color-scheme: dark)", color: "#14151b"},
  ],
};

const themeScript = `try{var p=new URLSearchParams(location.search).get("theme");var t=p==="light"||p==="dark"?p:localStorage.getItem("rumahl.store.theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html: themeScript}} /></head>
    <body>
      <a className="store-skip" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </body>
  </html>;
}
