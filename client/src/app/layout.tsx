import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/Authcontext";
import NavbarController from "@/components/NavbarController";

export const metadata: Metadata = {
  title: "Kyroxi",
  description: "- Defining new fashions standards",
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
