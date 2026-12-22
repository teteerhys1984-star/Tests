import type { ReactNode } from "react";
import type { Kind } from "@/lib/kits";

export type Tab = { id: string; title: string; render: () => ReactNode };

export type Section = {
  id: string;
  title: string;
  short: string;
  kind: Kind | "brand";
  icon: ReactNode;
  tagline: string;
  tabs: Tab[];
};
