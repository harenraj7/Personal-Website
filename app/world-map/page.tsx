import type { Metadata } from "next";
import WorldMapApp from "../components/WorldMapApp";

export const metadata: Metadata = {
  title: "World Map",
  description: "Private map.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      noarchive: true,
      nosnippet: true,
    },
  },
};

export default function WorldMapPage() {
  return <WorldMapApp />;
}
