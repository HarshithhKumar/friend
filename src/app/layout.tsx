import type { Metadata, Viewport } from "next";
import { PwaProvider } from "@/components/pwa-install";
import { PullupRouteMotion } from "@/components/pullup-route-motion";
import { Footer, Navbar } from "@/components/navbar";
import { getSessionUser } from "@/lib/auth";
import "./globals.css";
import "./pullup-v3.css";
export const metadata: Metadata = {
  title: {
    default: "pullup — Make it out of the group chat.",
    template: "%s | pullup",
  },
  description:
    "Make it out of the group chat. Less yapping. More linking. Find a time, pick a place and bring everyone together.",
  manifest: "/manifest.json",
  applicationName: "pullup",
  appleWebApp: { capable: true, title: "pullup", statusBarStyle: "default" },
  icons: {
    icon: "/pullup-mark.svg",
    apple: "/icons/icon-192.png",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F5EF",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(()=>{let t;try{const s=localStorage.getItem("pullup-theme");t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;let m;try{m=localStorage.getItem("pullup-motion")}catch{}document.documentElement.dataset.motion=m==="reduce"?"reduce":"standard";const c=document.querySelector('meta[name="theme-color"]');if(c)c.content=t==="dark"?"#121810":"#F7F5EF"})()`,
          }}
        />
      </head>
      <body className="min-h-screen">
        <PwaProvider><RootContent>{children}</RootContent></PwaProvider>
      </body>
    </html>
  );
}

async function RootContent({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <div className={user ? "dashboard-layout" : "min-h-screen"}>
      <a className="v34-skip-link" href="#main-content">Skip to content</a>
      <Navbar user={user} />
      <div className={user ? "dashboard-main max-md:ml-0 max-md:w-full" : "min-h-[calc(100vh-64px)]"}>
        <main id="main-content" tabIndex={-1} className="dashboard-content min-h-[calc(100vh-120px)]">
          <PullupRouteMotion>{children}</PullupRouteMotion>
        </main>
        {!user && <Footer />}
      </div>
    </div>
  );
}
