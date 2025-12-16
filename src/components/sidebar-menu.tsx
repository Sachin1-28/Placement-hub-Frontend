"use client";

import { Blinds, Box, Home, LandPlot, MoreHorizontal } from "lucide-react";
import { SidebarItems } from "@/types";
import { SidebarButtons } from "./sidebar-buttons";
import { Sidebar } from "./sidebar";

export function SidebarComponent({ children }: { children: React.ReactNode }) {
    return <Sidebar>{children}</Sidebar>;
  }