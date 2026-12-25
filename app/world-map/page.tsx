import type { Metadata } from "next";
import WorldMapApp from "../components/WorldMapApp";

export const metadata: Metadata = {
  title: "World Map",
  description: "Personal globe of places lived, studied, and visited.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WorldMapPage() {
  return <WorldMapApp />;
}
