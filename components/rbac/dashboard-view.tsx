"use client"

import React, { useState } from "react"
import {
  Users,
  Shield,
  AlertTriangle,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle2,
  UserPlus,
  ShieldPlus,
  FileSearch,
  FileText,
  RefreshCw,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  getDashboardStats,
  getRecentActivity,
  getTopRolesByUsage,
  ALERTS,
} from "@/lib/rbac-data"

function formatTimestamp(timestamp: string): string {
  const now = new Date()
  const then = new Date(timestamp)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
}

export function DashboardView() {
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set())
  const stats = getDashboardStats()
  const recentActivity = getRecentActivity(10)
  const topRoles = getTopRolesByUsage(5)
  const visibleAlerts = ALERTS.filter((a) => !dismissedAlerts.has(a.id))

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts((prev) => new Set([...prev, alertId]))
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Hero Stats Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Access Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-6">
            {/* Total Users */}
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-3xl font-bold text-foreground">{stats.totalUsers.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Total Users</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  <span>{stats.totalUsersChange}</span>
                </div>
              </div>
            </div>

            {/* Active Roles */}
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Shield className="h-6 w-6 text-blue-700" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-3xl font-bold text-foreground">{stats.activeRoles}</div>
                <div className="text-xs text-muted-foreground">Active Roles</div>
                <div className="text-xs text-muted-foreground">In use</div>
              </div>
            </div>

            {/* Pending Conflicts */}
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-700" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-3xl font-bold text-foreground">{stats.pendingConflicts}</div>
                <div className="text-xs text-muted-foreground">Pending Conflicts</div>
                <div className="text-xs text-destructive">Requires attention</div>
              </div>
            </div>

            {/* Changes Today */}
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                <Activity className="h-6 w-6 text-amber-700" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-3xl font-bold text-foreground">{stats.changesToday}</div>
                <div className="text-xs text-muted-foreground">Changes Today</div>
                <div className="text-xs text-muted-foreground">RBAC operations</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-5 gap-6">
        {/* Left Column (60% - 3/5) */}
        <div className="col-span-3 flex flex-col gap-6">
          {/* Active Alerts Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Action Required</CardTitle>
            </CardHeader>
            <CardContent>
              {visibleAlerts.length === 0 ? (
                <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-emerald-900">All clear - no actions required</span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {visibleAlerts.map((alert) => (
                    <Alert
                      key={alert.id}
                      variant={alert.type === "destructive" ? "destructive" : "default"}
                      className="relative"
                    >
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle className="text-sm font-semibold">{alert.title}</AlertTitle>
                      <AlertDescription className="text-xs">{alert.description}</AlertDescription>
                      {alert.actionLabel && (
                        <Button variant="outline" size="sm" className="mt-2 h-7 text-xs">
                          {alert.actionLabel}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 h-6 w-6"
                        onClick={() => dismissAlert(alert.id)}
                        aria-label={`Dismiss ${alert.title}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Alert>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity Timeline */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="h-8 text-xs">
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                {recentActivity.map((activity, index) => {
                  const isLast = index === recentActivity.length - 1
                  const initials = activity.actor
                    .split(" ")
                    .map((n) => n[0])
                    .join("")

                  return (
                    <div key={activity.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        {!isLast && <div className="mt-2 h-full w-px bg-border" />}
                      </div>
                      <div className="flex flex-1 flex-col gap-1 pb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground">
                            <span className="font-medium">{activity.actor}</span> {activity.action}{" "}
                            <span className="font-medium">{activity.target}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {activity.badge}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{formatTimestamp(activity.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column (40% - 2/5) */}
        <div className="col-span-2 flex flex-col gap-6">
          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button className="w-full justify-start" size="lg">
                <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                Assign Role to User
              </Button>
              <Button variant="secondary" className="w-full justify-start" size="lg">
                <ShieldPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                Create New Role
              </Button>
              <Button variant="secondary" className="w-full justify-start" size="lg">
                <FileSearch className="mr-2 h-4 w-4" aria-hidden="true" />
                Review Conflicts
              </Button>
              <Button variant="secondary" className="w-full justify-start" size="lg">
                <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
                View Audit Log
              </Button>
            </CardContent>
          </Card>

          {/* AD Sync Status Card */}
          <Card className="border-l-4 border-l-emerald-500">
            <CardHeader>
              <CardTitle className="text-lg">Active Directory Sync</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <Badge variant="default" className="bg-emerald-600">
                  Healthy
                </Badge>
                <RefreshCw className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last sync:</span>
                  <span className="font-medium text-foreground">2 minutes ago</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Next sync:</span>
                  <span className="font-medium text-foreground">In 8 minutes</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Users synced:</span>
                  <span className="font-medium text-foreground">10,247</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Roles by Usage Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Most Assigned Roles</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {topRoles.map((role) => (
                <div key={role.roleId} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{role.roleName}</span>
                    <span className="text-xs text-muted-foreground">{role.userCount} users</span>
                  </div>
                  <Progress value={role.percentage} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
