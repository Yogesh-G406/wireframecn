"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  Filter,
  ChevronRight,
  Shield,
  Clock,
  AlertTriangle,
  MapPin,
  Building2,
  Mail,
  Calendar,
  X,
  Info,
  UserPlus,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
  USERS,
  USER_ROLE_ASSIGNMENTS,
  CONFLICTS,
  getEffectivePermissions,
  getUserRiskLevel,
  type ADUser,
} from "@/lib/rbac-data"
import { UserProfileSheet } from "./user-profile-sheet"

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
    active: { variant: "default", label: "Active" },
    inactive: { variant: "secondary", label: "Inactive" },
    pending: { variant: "outline", label: "Pending" },
  }
  const c = config[status] || config.active
  return <Badge variant={c.variant} className="text-xs">{c.label}</Badge>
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


export function UsersView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [departmentFilter, setDepartmentFilter] = useState<string>("all")
  const [selectedUser, setSelectedUser] = useState<ADUser | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const departments = useMemo(() => [...new Set(USERS.map((u) => u.department))], [])

  const filteredUsers = useMemo(() => {
    return USERS.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === "all" || u.status === statusFilter
      const matchesDept = departmentFilter === "all" || u.department === departmentFilter
      return matchesSearch && matchesStatus && matchesDept
    })
  }, [searchQuery, statusFilter, departmentFilter])

  const openUserProfile = (user: ADUser) => {
    setSelectedUser(user)
    setSheetOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
      {/* AD Info Banner */}
      <Alert className="m-4 mb-0 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertTitle className="text-sm font-semibold text-blue-900 dark:text-blue-100">Active Directory</AlertTitle>
        <AlertDescription className="text-xs text-blue-800 dark:text-blue-200">
          Users are synced from Active Directory. Use this interface to view user details and configure RBAC assignments.
        </AlertDescription>
      </Alert>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 border-b p-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{USERS.filter((u) => u.status === "active").length}</div>
                <div className="text-xs text-muted-foreground">Active users</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                <Clock className="h-5 w-5 text-amber-700" aria-hidden="true" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{USERS.filter((u) => u.status === "pending").length}</div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Filter className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{USERS.filter((u) => u.status === "inactive").length}</div>
                <div className="text-xs text-muted-foreground">Inactive</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-700" aria-hidden="true" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{CONFLICTS.length}</div>
                <div className="text-xs text-muted-foreground">Conflicts</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Button onClick={() => alert("Assign role to user")}>
            <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
            Assign Role to User
          </Button>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search users by name, email, or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="h-9 w-[160px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All departments</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <ScrollArea className="flex-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[260px]">User</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => {
                const assignments = USER_ROLE_ASSIGNMENTS[user.id] || []
                const riskInfo = getUserRiskLevel(user.id)
                const initials = user.name.split(" ").map((n) => n[0]).join("")
                const isSelected = selectedUser?.id === user.id

                return (
                  <TableRow
                    key={user.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => openUserProfile(user)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium text-foreground">{user.name}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.department}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.location}</TableCell>
                    <TableCell><StatusBadge status={user.status} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {assignments.length > 0 ? (
                          assignments.map((a) => (
                            <Badge key={a.roleId} variant="outline" className="text-[10px]">
                              {a.roleName.length > 12 ? a.roleName.substring(0, 12) + "..." : a.roleName}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">None</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell><RiskBadge level={riskInfo.level} /></TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-sm text-muted-foreground">
                    No users found matching your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>

      {/* User Profile Sheet */}
      <UserProfileSheet user={selectedUser} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
