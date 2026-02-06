"use client"

import { Bell, Shield, Search, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function AppHeader() {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4" role="banner">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Shield className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-foreground">FMG RBAC</h1>
            <Badge variant="outline" className="hidden text-xs sm:inline-flex">v2.4</Badge>
          </div>
        </div>

        {/* AD Sync Status Badge */}
        <div className="flex items-center gap-2 rounded-md bg-emerald-50 px-2.5 py-1 dark:bg-emerald-950">
          <div className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" aria-hidden="true" />
          <RefreshCw className="h-3 w-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span className="text-xs font-medium text-emerald-900 dark:text-emerald-100">Last AD Sync: 2m ago</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Global Search Trigger */}
        <Button
          variant="outline"
          className="hidden h-9 w-64 justify-start text-sm text-muted-foreground md:flex"
          aria-label="Search (Cmd+K)"
        >
          <Search className="mr-2 h-4 w-4" aria-hidden="true" />
          <span>Search users, roles...</span>
          <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>

        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search">
          <Search className="h-4 w-4" />
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Badge variant="destructive" className="h-5 text-xs">3 New</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start gap-2 p-3">
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-semibold text-foreground">SoD Violation Detected</span>
                <Badge variant="destructive" className="text-xs">High</Badge>
              </div>
              <span className="text-xs text-muted-foreground">Aisha Patel has conflicting transaction permissions (Create + Delete)</span>
              <span className="text-xs text-muted-foreground">5 minutes ago</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start gap-2 p-3">
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Temp Role Expiring</span>
                <Badge variant="outline" className="border-amber-300 text-xs text-amber-700">Warning</Badge>
              </div>
              <span className="text-xs text-muted-foreground">James Wilson's Quarterly Auditor role expires in 23 days</span>
              <span className="text-xs text-muted-foreground">1 hour ago</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start gap-2 p-3">
              <div className="flex w-full items-center justify-between">
                <span className="text-sm font-semibold text-foreground">AD Sync Complete</span>
                <Badge variant="outline" className="border-emerald-300 text-xs text-emerald-700">Success</Badge>
              </div>
              <span className="text-xs text-muted-foreground">2,847 users synced successfully at 08:30 AM</span>
              <span className="text-xs text-muted-foreground">2 minutes ago</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-xs font-medium text-primary">
              View All Notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2" aria-label="User menu">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-primary text-xs font-medium text-primary-foreground">AD</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium text-foreground md:inline">Admin</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>Admin User</span>
                <span className="text-xs font-normal text-muted-foreground">admin@fmg.com</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile Settings</DropdownMenuItem>
            <DropdownMenuItem>System Settings</DropdownMenuItem>
            <DropdownMenuItem>Help & Documentation</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Sign Out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
