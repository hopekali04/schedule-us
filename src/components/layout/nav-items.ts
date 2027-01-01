import { CalendarRange, House, ListChecks, Tags, UsersRound, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Overview", href: "/", icon: House },
  { label: "Goals", href: "/goals", icon: ListChecks },
  { label: "Year plan", href: "/plan", icon: CalendarRange },
  { label: "Groups", href: "/groups", icon: UsersRound },
  { label: "Categories", href: "/categories", icon: Tags },
];
