"use client"

import React from "react"

import { Home, Users, ShieldCheck, Key, AlertTriangle, ScrollText } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type { NavItem } from "@/lib/rbac-data"

const NAV_CONFIG: { id: NavItem; label: string; icon: React.ElementType; count?: number; isAlert?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "users", label: "Users", icon: Users, count: 2847 },
  { id: "roles", label: "Roles", icon: ShieldCheck, count: 24 },
  { id: "permissions", label: "Permissions", icon: Key, count: 156 },
  { id: "conflicts", label: "Conflicts", icon: AlertTriangle, count: 12, isAlert: true },
  { id: "audit", label: "Audit Log", icon: ScrollText },
]

interface AppSidebarProps {
  activeView: NavItem
  onViewChange: (view: NavItem) => void
  collapsed?: boolean
}

export function AppSidebar({ activeView, onViewChange, collapsed = false }: AppSidebarProps) {
  return (
    <TooltipProvider delayDuration={0}>
      <nav
        className={cn(
          "flex flex-col gap-1 border-r bg-card p-2",
          collapsed ? "w-14" : "w-[200px]"
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {NAV_CONFIG.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          const button = (
            <Button
              key={item.id}
              variant={isActive ? "secondary" : "ghost"}
              className={cn(
                "justify-start gap-3",
                collapsed && "justify-center px-0",
                isActive && "bg-secondary font-medium text-secondary-foreground"
              )}
              onClick={() => onViewChange(item.id)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className={cn("h-4 w-4 shrink-0", item.isAlert && "text-destructive")} aria-hidden="true" />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left text-sm">{item.label}</span>
                  {item.count !== undefined && (
                    <Badge
                      variant={item.isAlert ? "destructive" : "secondary"}
                      className="ml-auto h-5 min-w-[20px] justify-center px-1.5 text-[10px]"
                    >
                      {item.count.toLocaleString()}
                    </Badge>
                  )}
                </>
              )}
            </Button>
          )

          if (collapsed) {
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>{button}</TooltipTrigger>
                <TooltipContent side="right">
                  <p>{item.label}{item.count !== undefined ? ` (${item.count.toLocaleString()})` : ""}</p>
                </TooltipContent>
              </Tooltip>
            )
          }

          return button
        })}
      </nav>
    </TooltipProvider>
  )
}
