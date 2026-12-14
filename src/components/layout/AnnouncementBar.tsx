import { Truck } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface AnnouncementBarProps {
  dict: Dictionary["announcement"];
}

export function AnnouncementBar({ dict }: AnnouncementBarProps) {
  return (
    <div className="bg-charcoal text-white border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-xs font-medium sm:text-sm">
        <Truck className="h-4 w-4 text-lime shrink-0" />
        <p className="truncate text-center">
          <span>{dict.freeShipping}</span>
          <span className="mx-2 hidden text-white/40 sm:inline">•</span>
          <span className="hidden text-lime sm:inline">
            {dict.codAvailable}
          </span>
        </p>
      </div>
    </div>
  );
}