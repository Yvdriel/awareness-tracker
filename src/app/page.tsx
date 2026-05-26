"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import TabBar, { TabId } from "@/components/TabBar";
import LogTab from "@/components/tabs/LogTab";
import DailyTab from "@/components/tabs/DailyTab";
import WeeklyTab from "@/components/tabs/WeeklyTab";
import TrendsTab from "@/components/tabs/TrendsTab";

const ExportDialog = dynamic(
  () => import("@/components/export/ExportDialog"),
  { ssr: false },
);

const tabComponents: Record<TabId, React.ComponentType> = {
  log: LogTab,
  daily: DailyTab,
  weekly: WeeklyTab,
  trends: TrendsTab,
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("log");
  const [exportOpen, setExportOpen] = useState(false);

  const ActiveComponent = tabComponents[activeTab];

  return (
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-40 bg-cream/80 backdrop-blur-md border-b border-rose-light px-4 py-3">
        <div className="relative flex items-center justify-center">
          <h1 className="text-lg font-extrabold text-lavender-dark text-center tracking-tight">
            Awareness Tracker
          </h1>
          <button
            onClick={() => setExportOpen(true)}
            aria-label="Export usage report"
            className="absolute right-0 px-3 py-1.5 rounded-xl bg-lavender-light text-lavender-dark text-xs font-bold active:scale-95 transition-transform"
          >
            Export
          </button>
        </div>
      </header>
      <main className="max-w-lg mx-auto">
        <ActiveComponent />
      </main>
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      {exportOpen && (
        <ExportDialog open onClose={() => setExportOpen(false)} />
      )}
    </div>
  );
}
