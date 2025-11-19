import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/Authcontext";
import NavbarController from "@/components/NavbarController";

export const metadata: Metadata = {
  title: 'Kyroxi — Premium T-Shirts',
  description: 'Kyroxi — Soft, premium cotton T-shirts with unique designs. Shop men & women collections.',
  keywords: ['kyroxi','tshirts','premium t-shirts','streetwear','cotton shirts'],
  metadataBase: new URL('https://kyroxi.com'), 
  openGraph: {
    title: 'Kyroxi — Premium T-Shirts',
    description: 'Soft, premium cotton T-shirts with unique designs.',
    url: 'https://kyroxi.com',
    siteName: 'Kyroxi',
    images: ['/og-image.jpg'],
    type: 'website',
  },
  icons: {
    icon: '/favicon-for-public',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <NavbarController />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
