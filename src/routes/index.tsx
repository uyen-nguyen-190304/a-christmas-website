import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";

const ChristmasExperience = lazy(() => import("@/components/christmas/ChristmasExperience"));

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "A Christmas Love Letter" },
    { name: "description", content: "For my tipsy típpy típ." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "A Christmas Love Letter" },
    { property: "og:description", content: "For my tipsy típpy típ." },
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
