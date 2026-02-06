"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  ChevronDown,
  ChevronRight,
  Clock,
  Key,
  LayoutGrid,
  LayoutList,
  Plus,
  Edit,
  Copy,
  Trash2,
  MoreHorizontal,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ROLES, getPermissionsForRole, type Role } from "@/lib/rbac-data"
import { RoleDetailSheet } from "./role-detail-sheet"

function RiskIndicator({ level }: { level: string }) {
  const config: Record<string, { color: string; label: string }> = {
    low: { color: "bg-emerald-500", label: "Low" },
    medium: { color: "bg-amber-500", label: "Medium" },
    high: { color: "bg-red-500", label: "High" },
  }
  const c = config[level] || config.low
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn("h-2 w-2 rounded-full", c.color)} />
      <span className="text-xs text-muted-foreground">{c.label} risk</span>
    </div>
  )
}

function RoleCard({ role }: { role: Role }) {
  const [isOpen, setIsOpen] = useState(false)
  const permissions = getPermissionsForRole(role.id)

  const RiskIcon = role.risk === "high" ? ShieldAlert : role.risk === "medium" ? Shield : ShieldCheck

  return (
    <Card className={cn("transition-shadow", isOpen && "ring-1 ring-ring")}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full text-left">
          <CardContent className="flex items-center gap-4 p-4">
            <div className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
              role.risk === "high" ? "bg-red-100" : role.risk === "medium" ? "bg-amber-100" : "bg-emerald-100"
            )}>
              <RiskIcon className={cn(
                "h-5 w-5",
                role.risk === "high" ? "text-red-700" : role.risk === "medium" ? "text-amber-700" : "text-emerald-700"
              )} aria-hidden="true" />
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{role.name}</span>
                {role.type === "temporary" && (
                  <Badge variant="outline" className="bg-transparent text-[10px]">
                    <Clock className="mr-1 h-2.5 w-2.5" aria-hidden="true" />
                    Temporary
                  </Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground">{role.description}</span>
            </div>

            <div className="flex items-center gap-6 text-center">
              <div>
                <div className="text-sm font-bold text-foreground">{role.userCount}</div>
                <div className="text-[10px] text-muted-foreground">Users</div>
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{role.permissions.length}</div>
                <div className="text-[10px] text-muted-foreground">Perms</div>
              </div>
              <RiskIndicator level={role.risk} />
            </div>

            {isOpen ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
          </CardContent>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t px-4 py-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Permissions ({permissions.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {permissions.map((p) => (
                <Badge
                  key={p.id}
                  variant="outline"
                  className={cn(
                    "bg-transparent text-xs font-mono",
                    p.risk === "high" && "border-red-300 text-red-700",
                    p.risk === "medium" && "border-amber-300 text-amber-700",
                    p.risk === "low" && "border-emerald-300 text-emerald-700"
                  )}
                >
                  <Key className="mr-1 h-2.5 w-2.5" aria-hidden="true" />
                  {p.name}
                </Badge>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span>Created: {new Date(role.createdAt).toLocaleDateString()}</span>
              <span>Status: {role.isActive ? "Active" : "Inactive"}</span>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export function RolesView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards")
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const filteredRoles = useMemo(() => {
    return ROLES.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRisk = riskFilter === "all" || r.risk === riskFilter
      const matchesType = typeFilter === "all" || r.type === typeFilter
      return matchesSearch && matchesRisk && matchesType
    })
  }, [searchQuery, riskFilter, typeFilter])

  const totalUsers = ROLES.reduce((sum, r) => sum + r.userCount, 0)
  const highRiskRoles = ROLES.filter((r) => r.risk === "high").length
  const tempRoles = ROLES.filter((r) => r.type === "temporary").length

  const openRoleDetail = (role: Role) => {
    setSelectedRole(role)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 border-b p-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{ROLES.length}</div>
              <div className="text-xs text-muted-foreground">Total roles</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{totalUsers}</div>
              <div className="text-xs text-muted-foreground">Total assignments</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <ShieldAlert className="h-5 w-5 text-red-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{highRiskRoles}</div>
              <div className="text-xs text-muted-foreground">High-risk roles</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <Clock className="h-5 w-5 text-amber-700" aria-hidden="true" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">{tempRoles}</div>
              <div className="text-xs text-muted-foreground">Temporary roles</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Header with Create Button */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-lg font-semibold">Roles Management</h2>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create New Role
        </Button>
      </div>

      {/* View Toggle & Filters */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "cards" | "table")} className="mr-2">
          <TabsList className="grid w-[180px] grid-cols-2">
            <TabsTrigger value="cards" className="flex items-center gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="text-xs">Cards</span>
            </TabsTrigger>
            <TabsTrigger value="table" className="flex items-center gap-1.5">
              <LayoutList className="h-3.5 w-3.5" />
              <span className="text-xs">Table</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search roles..."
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
          <SelectTrigger className="h-9 w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="permanent">Permanent</SelectItem>
            <SelectItem value="temporary">Temporary</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Role list - Cards or Table View */}
      <ScrollArea className="flex-1">
        {viewMode === "cards" ? (
          <div className="flex flex-col gap-3 p-4">
            {filteredRoles.map((role) => (
              <div key={role.id} onClick={() => openRoleDetail(role)}>
                <RoleCard role={role} />
              </div>
            ))}
            {filteredRoles.length === 0 && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No roles found matching your filters.
              </div>
            )}
          </div>
        ) : (
          <div className="p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Last Modified</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoles.map((role) => {
                  const RiskIcon = role.risk === "high" ? ShieldAlert : role.risk === "medium" ? Shield : ShieldCheck
                  return (
                    <TableRow
                      key={role.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => openRoleDetail(role)}
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{role.name}</span>
                          <span className="text-xs text-muted-foreground line-clamp-1">{role.description}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={role.type === "temporary" ? "outline" : "secondary"} className="text-xs">
                          {role.type === "temporary" ? (
                            <>
                              <Clock className="mr-1 h-2.5 w-2.5" />
                              Temp
                            </>
                          ) : (
                            "Permanent"
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={role.risk === "high" ? "destructive" : "outline"}
                          className={cn(
                            "text-xs",
                            role.risk === "medium" && "border-amber-300 text-amber-700",
                            role.risk === "low" && "border-emerald-300 text-emerald-700"
                          )}
                        >
                          {role.risk}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{role.permissions.length}</TableCell>
                      <TableCell className="text-sm font-medium">{role.userCount}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(role.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Shield className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Role
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filteredRoles.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-sm text-muted-foreground">
                      No roles found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </ScrollArea>

      {/* Role Detail Sheet */}
      <RoleDetailSheet role={selectedRole} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
