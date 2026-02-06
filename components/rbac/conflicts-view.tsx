"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  AlertTriangle,
  ShieldAlert,
  GitMerge,
  Copy,
  FileWarning,
  User,
  Clock,
  ArrowUpRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CONFLICTS, type Conflict, type ConflictType } from "@/lib/rbac-data"

const CONFLICT_ICONS: Record<ConflictType, React.ElementType> = {
  role_overlap: GitMerge,
  permission_duplicate: Copy,
  policy_violation: FileWarning,
}

const CONFLICT_LABELS: Record<ConflictType, string> = {
  role_overlap: "Role Overlap",
  permission_duplicate: "Permission Duplicate",
  policy_violation: "Policy Violation",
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

function PriorityBadge({ priority }: { priority: string }) {
  const config: Record<string, { bg: string; text: string }> = {
    high: { bg: "bg-red-100", text: "text-red-800" },
    medium: { bg: "bg-amber-100", text: "text-amber-800" },
    low: { bg: "bg-muted", text: "text-muted-foreground" },
  }
  const c = config[priority] || config.low
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", c.bg, c.text)}>
      P{priority === "high" ? "1" : priority === "medium" ? "2" : "3"}
    </span>
  )
}

function ConflictCard({ conflict }: { conflict: Conflict }) {
  const Icon = CONFLICT_ICONS[conflict.type]
  const label = CONFLICT_LABELS[conflict.type]

  return (
    <Card className={cn(
      "transition-shadow hover:shadow-md",
      conflict.risk === "high" && "border-red-200",
      conflict.risk === "medium" && "border-amber-200"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            conflict.risk === "high" ? "bg-red-100" : conflict.risk === "medium" ? "bg-amber-100" : "bg-muted"
          )}>
            <Icon className={cn(
              "h-5 w-5",
              conflict.risk === "high" ? "text-red-700" : conflict.risk === "medium" ? "text-amber-700" : "text-muted-foreground"
            )} aria-hidden="true" />
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{label}</span>
                <RiskBadge level={conflict.risk} />
                <PriorityBadge priority={conflict.priority} />
              </div>
              <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                Review
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Button>
            </div>

            <p className="mb-3 text-sm text-muted-foreground leading-relaxed">{conflict.description}</p>

            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <User className="h-3 w-3" aria-hidden="true" />
                <span className="font-medium text-foreground">{conflict.userName}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{new Date(conflict.detectedAt).toLocaleDateString()}</span>
              </div>
            </div>

            <Separator className="mb-3" />

            <div className="flex flex-wrap gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Roles</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {conflict.roles.map((r) => (
                    <Badge key={r} variant="outline" className="bg-transparent text-xs">{r}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Permissions</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {conflict.permissions.map((p) => (
                    <Badge key={p} variant="secondary" className="font-mono text-xs">{p}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ConflictsView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  const filteredConflicts = useMemo(() => {
    return CONFLICTS.filter((c) => {
      const matchesSearch =
        c.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRisk = riskFilter === "all" || c.risk === riskFilter
      const matchesType = typeFilter === "all" || c.type === typeFilter
      return matchesSearch && matchesRisk && matchesType
    })
  }, [searchQuery, riskFilter, typeFilter])

  const highPriority = CONFLICTS.filter((c) => c.priority === "high").length
  const policyViolations = CONFLICTS.filter((c) => c.type === "policy_violation").length

  return (
    <div className="flex flex-col">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 border-b p-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{CONFLICTS.length}</div>
              <div className="text-xs text-muted-foreground">Total conflicts</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <ShieldAlert className="h-5 w-5 text-red-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{highPriority}</div>
              <div className="text-xs text-muted-foreground">High priority</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <FileWarning className="h-5 w-5 text-amber-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{policyViolations}</div>
              <div className="text-xs text-muted-foreground">Policy violations</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <GitMerge className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{CONFLICTS.filter((c) => c.type === "role_overlap").length}</div>
              <div className="text-xs text-muted-foreground">Role overlaps</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search conflicts by user or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9"
          />
        </div>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="h-9 w-[130px]">
            <SelectValue placeholder="Risk level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All risks</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-9 w-[180px]">
            <SelectValue placeholder="Conflict type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="role_overlap">Role Overlap</SelectItem>
            <SelectItem value="permission_duplicate">Permission Duplicate</SelectItem>
            <SelectItem value="policy_violation">Policy Violation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Conflict list */}
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-3 p-4">
          {filteredConflicts.map((conflict) => (
            <ConflictCard key={conflict.id} conflict={conflict} />
          ))}
          {filteredConflicts.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No conflicts found matching your filters.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
