"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function NavbarController() {
  const pathname = usePathname();
  const hideOn = ["/auth/signin", "/auth/signup"];

  if (hideOn.includes(pathname)) return null;

  return <Navbar />;
}
