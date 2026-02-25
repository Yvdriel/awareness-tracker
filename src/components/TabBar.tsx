"use client";

const tabs = [
  { id: "log", label: "Log", icon: "+" },
  { id: "daily", label: "Daily", icon: "D" },
  { id: "weekly", label: "Weekly", icon: "W" },
  { id: "trends", label: "Trends", icon: "T" },
] as const;

export type TabId = (typeof tabs)[number]["id"];

interface TabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-rose-light z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center w-16 h-full transition-all duration-200 ${
                isActive ? "text-lavender-dark scale-110" : "text-text-muted"
              }`}
            >
              <span
                className={`text-xl font-bold w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive ? "bg-lavender-light text-lavender-dark" : ""
                }`}
              >
                {tab.icon}
              </span>
              <span className="text-xs mt-0.5 font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>
      {/* Safe area padding for phones with home indicator */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
