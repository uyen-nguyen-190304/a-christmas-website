import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";

const ChristmasExperience = lazy(() => import("@/components/christmas/ChristmasExperience"));

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Merry Christmas, My Love" },
    { name: "description", content: "A private Christmas letter, memories, and flowers made just for her." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "Merry Christmas, My Love" },
    { property: "og:description", content: "A private Christmas letter, memories, and flowers made just for her." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <Suspense fallback={<main className="min-h-screen bg-background" />}><ChristmasExperience /></Suspense> : <main className="min-h-screen bg-background" />;
}
