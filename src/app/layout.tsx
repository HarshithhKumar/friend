import type { Metadata, Viewport } from "next";
import { Footer, Navbar } from "@/components/navbar";
import { getSessionUser } from "@/lib/auth";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "pullup — Make it out of the group chat.",
    template: "%s | pullup",
  },
  description:
    "Make it out of the group chat. Less yapping. More linking. Find a time, pick a place and bring everyone together.",
  manifest: "/manifest.json",
  applicationName: "pullup",
  icons: {
    icon: "/pullup-mark.svg",
    apple: "/pullup-mark.svg",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F4ED",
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
            __html: `(()=>{let t;try{const s=localStorage.getItem("pullup-theme");t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"#141D17":"#F5F4ED"})()`,
          }}
        />
      </head>
      <body className="min-h-screen">
        <RootContent>{children}</RootContent>
      </body>
    </html>
  );
}

async function RootContent({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <div className={user ? "dashboard-layout" : "min-h-screen"}>
      <Navbar user={user} />
      <div className={user ? "dashboard-main" : "min-h-[calc(100vh-64px)]"}>
        <main className="dashboard-content min-h-[calc(100vh-120px)]">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
