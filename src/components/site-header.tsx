"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";

const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-10 flex h-[var(--header-height)] shrink-0 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-lg sm:px-6">
      <SidebarTrigger />
      <h1 className="text-xl font-semibold">Subber Dashboard</h1>
    </header>
  );
};

export default SiteHeader;