"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  ScrollText,
  Shield,
  ShieldOff,
  Settings,
  RefreshCw,
  FileText,
  UserCheck,
  Clock,
  MapPin,
  Monitor,
  Globe,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AUDIT_EVENTS,
  type AuditEvent,
  type AuditEventType,
} from "@/lib/rbac-data"

const EVENT_ICONS: Record<AuditEventType, React.ElementType> = {
  role_assigned: Shield,
  role_revoked: ShieldOff,
  permission_changed: Settings,
  conflict_resolved: RefreshCw,
  user_synced: UserCheck,
  policy_updated: FileText,
}

const EVENT_COLORS: Record<AuditEventType, string> = {
  role_assigned: "bg-blue-100 text-blue-700",
  role_revoked: "bg-red-100 text-red-700",
  permission_changed: "bg-amber-100 text-amber-700",
  conflict_resolved: "bg-emerald-100 text-emerald-700",
  user_synced: "bg-muted text-muted-foreground",
  policy_updated: "bg-indigo-100 text-indigo-700",
}

const EVENT_LABELS: Record<AuditEventType, string> = {
  role_assigned: "Role Assigned",
  role_revoked: "Role Revoked",
  permission_changed: "Permission Changed",
  conflict_resolved: "Conflict Resolved",
  user_synced: "User Synced",
  policy_updated: "Policy Updated",
}

function RiskBadge({ level }: { level: string }) {
  const config: Record<string, string> = {
    low: "bg-emerald-100 text-emerald-800",
    medium: "bg-amber-100 text-amber-800",
    high: "bg-red-100 text-red-800",
  }
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", config[level] || config.low)}>
      {level.charAt(0).toUpperCase() + level.slice(1)}
    </span>
  )
}

function TimelineEvent({ event, isLast }: { event: AuditEvent; isLast: boolean }) {
  const Icon = EVENT_ICONS[event.eventType]
  const colorClass = EVENT_COLORS[event.eventType]
  const label = EVENT_LABELS[event.eventType]
  const [expanded, setExpanded] = useState(false)

  const timestamp = new Date(event.timestamp)
  const timeStr = timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  const dateStr = timestamp.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })

  return (
    <div className="flex gap-4">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", colorClass)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        {!isLast && <div className="flex-1 w-px bg-border" />}
      </div>

      {/* Content */}
      <div className={cn("flex-1 pb-6", isLast && "pb-0")}>
        <button
          type="button"
          className="w-full cursor-pointer rounded-lg border bg-card p-4 text-left transition-shadow hover:shadow-sm"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{label}</span>
              <RiskBadge level={event.risk} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>{timeStr}</span>
              <span className="text-border">|</span>
              <span>{dateStr}</span>
            </div>
          </div>

          <p className="mb-2 text-sm text-muted-foreground">{event.details}</p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>
              <span className="text-foreground font-medium">{event.actor}</span> {">"} <span className="text-foreground font-medium">{event.target}</span>
            </span>
          </div>

          {expanded && (
            <div className="mt-3 border-t pt-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                  <span className="text-muted-foreground">IP:</span>
                  <span className="font-mono text-foreground">{event.ip}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Monitor className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                  <span className="text-muted-foreground">Agent:</span>
                  <span className="text-foreground">{event.userAgent}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                  <span className="text-muted-foreground">Location:</span>
                  <span className="text-foreground">{event.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ScrollText className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                  <span className="text-muted-foreground">Session:</span>
                  <span className="font-mono text-foreground">{event.sessionId}</span>
                </div>
                {event.reason && (
                  <div className="col-span-2 flex items-start gap-1.5">
                    <FileText className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="text-muted-foreground">Reason:</span>
                    <span className="text-foreground">{event.reason}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  )
}

export function AuditView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all")
  const [riskFilter, setRiskFilter] = useState<string>("all")

  const filteredEvents = useMemo(() => {
    return AUDIT_EVENTS.filter((e) => {
      const matchesSearch =
        e.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.details.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = eventTypeFilter === "all" || e.eventType === eventTypeFilter
      const matchesRisk = riskFilter === "all" || e.risk === riskFilter
      return matchesSearch && matchesType && matchesRisk
    })
  }, [searchQuery, eventTypeFilter, riskFilter])

  const todayEvents = AUDIT_EVENTS.filter(
    (e) => new Date(e.timestamp).toDateString() === new Date("2026-02-06").toDateString()
  ).length
  const highRiskEvents = AUDIT_EVENTS.filter((e) => e.risk === "high").length

  return (
    <div className="flex flex-col">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 border-b p-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <ScrollText className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{AUDIT_EVENTS.length}</div>
              <div className="text-xs text-muted-foreground">Total events</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{todayEvents}</div>
              <div className="text-xs text-muted-foreground">Today</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <Shield className="h-5 w-5 text-red-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{highRiskEvents}</div>
              <div className="text-xs text-muted-foreground">High-risk events</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <UserCheck className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {new Set(AUDIT_EVENTS.map((e) => e.actor)).size}
              </div>
              <div className="text-xs text-muted-foreground">Unique actors</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search audit events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9"
          />
        </div>
        <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
          <SelectTrigger className="h-9 w-[180px]">
            <SelectValue placeholder="Event type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All events</SelectItem>
            <SelectItem value="role_assigned">Role Assigned</SelectItem>
            <SelectItem value="role_revoked">Role Revoked</SelectItem>
            <SelectItem value="permission_changed">Permission Changed</SelectItem>
            <SelectItem value="conflict_resolved">Conflict Resolved</SelectItem>
            <SelectItem value="user_synced">User Synced</SelectItem>
            <SelectItem value="policy_updated">Policy Updated</SelectItem>
          </SelectContent>
        </Select>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="h-9 w-[130px]">
            <SelectValue placeholder="Risk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All risks</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Timeline */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {filteredEvents.map((event, i) => (
            <TimelineEvent key={event.id} event={event} isLast={i === filteredEvents.length - 1} />
          ))}
          {filteredEvents.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No audit events found matching your filters.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
