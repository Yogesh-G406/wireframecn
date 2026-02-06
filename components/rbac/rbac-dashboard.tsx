"use client"

import React, { useState } from "react"
import { AppHeader } from "@/components/rbac/app-header"
import { AppSidebar } from "@/components/rbac/app-sidebar"
import { DashboardView } from "@/components/rbac/dashboard-view"
import { UsersView } from "@/components/rbac/users-view"
import { RolesView } from "@/components/rbac/roles-view"
import { PermissionsView } from "@/components/rbac/permissions-view"
import { ConflictsView } from "@/components/rbac/conflicts-view"
import { AuditView } from "@/components/rbac/audit-view"
import { ALERTS } from "@/lib/rbac-data"
import type { NavItem } from "@/lib/rbac-data"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Info, XCircle, X } from "lucide-react"

function AlertsBanner() {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const visible = ALERTS.filter((a) => !dismissed.has(a.id))

  if (visible.length === 0) return null

  return (
    <div className="flex flex-col gap-2 border-b bg-muted/30 px-4 py-3">
      {visible.map((alert) => {
        const Icon = alert.type === "destructive" ? XCircle : alert.type === "warning" ? AlertTriangle : Info
        return (
          <Alert key={alert.id} variant={alert.type === "destructive" ? "destructive" : "default"} className="relative">
            <Icon className="h-4 w-4" />
            <AlertTitle className="text-sm">{alert.title}</AlertTitle>
            <AlertDescription className="text-xs">{alert.description}</AlertDescription>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 h-6 w-6"
              onClick={() => setDismissed((prev) => new Set([...prev, alert.id]))}
              aria-label={`Dismiss ${alert.title}`}
            >
              <X className="h-3 w-3" />
            </Button>
          </Alert>
        )
      })}
    </div>
  )
}

export function RbacDashboard() {
  const [activeView, setActiveView] = useState<NavItem>("dashboard")

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView />
      case "users":
        return <UsersView />
      case "roles":
        return <RolesView />
      case "permissions":
        return <PermissionsView />
      case "conflicts":
        return <ConflictsView />
      case "audit":
        return <AuditView />
      default:
        return <DashboardView />
    }
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar activeView={activeView} onViewChange={setActiveView} />
        <main className="flex flex-1 flex-col overflow-hidden">
          <AlertsBanner />
          <div className="flex-1 overflow-auto">{renderView()}</div>
        </main>
      </div>
    </div>
  )
}
