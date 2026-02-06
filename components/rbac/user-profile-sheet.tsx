"use client"

import React, { useState } from "react"
import {
  X,
  Mail,
  Building2,
  MapPin,
  Calendar,
  RefreshCw,
  Shield,
  Clock,
  AlertTriangle,
  Key,
  FileText,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  USER_ROLE_ASSIGNMENTS,
  CONFLICTS,
  getEffectivePermissions,
  getUserRiskLevel,
  getRoleHistory,
  getPermissionsByModule,
  type ADUser,
} from "@/lib/rbac-data"
import { AssignRoleDialog } from "./assign-role-dialog"

interface UserProfileSheetProps {
  user: ADUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
    active: { variant: "default", label: "Active" },
    inactive: { variant: "secondary", label: "Inactive" },
    pending: { variant: "outline", label: "Pending" },
  }
  const c = config[status] || config.active
  return (
    <Badge variant={c.variant} className="text-xs">
      {c.label}
    </Badge>
  )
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

export function UserProfileSheet({ user, open, onOpenChange }: UserProfileSheetProps) {
  const [assignRoleOpen, setAssignRoleOpen] = useState(false)
  const [removeRoleDialogOpen, setRemoveRoleDialogOpen] = useState(false)
  const [roleToRemove, setRoleToRemove] = useState<string | null>(null)
  const [permissionSearch, setPermissionSearch] = useState("")

  if (!user) return null

  const assignments = USER_ROLE_ASSIGNMENTS[user.id] || []
  const effectivePerms = getEffectivePermissions(user.id)
  const riskInfo = getUserRiskLevel(user.id)
  const userConflicts = CONFLICTS.filter((c) => c.userId === user.id)
  const roleHistory = getRoleHistory(user.id)
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")

  // Filter permissions by search
  const filteredPerms = effectivePerms.filter(
    (p) =>
      p.name.toLowerCase().includes(permissionSearch.toLowerCase()) ||
      p.module.toLowerCase().includes(permissionSearch.toLowerCase())
  )
  const permissionsByModule = getPermissionsByModule(filteredPerms)

  const handleRemoveRole = (roleId: string) => {
    setRoleToRemove(roleId)
    setRemoveRoleDialogOpen(true)
  }

  const confirmRemoveRole = () => {
    // In real app, this would call an API
    console.log("Removing role:", roleToRemove)
    setRemoveRoleDialogOpen(false)
    setRoleToRemove(null)
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-[800px] p-0 flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>User Profile</SheetTitle>
          </SheetHeader>
          {/* Header Section */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-lg font-semibold">User Profile</h2>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Close">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* User Info Card */}
          <div className="flex flex-col gap-4 border-b bg-muted/30 px-6 py-4">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-lg font-medium text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col gap-2">
                <div>
                  <h3 className="text-xl font-bold text-foreground">{user.name}</h3>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-sm text-muted-foreground">{user.title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={user.status} />
                  <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                    <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                    Synced from Active Directory
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{user.department}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{user.location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Last sync: {new Date(user.lastSync).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Primary Action Bar */}
          <div className="flex items-center justify-between border-b bg-background px-6 py-3">
            <div className="flex items-center gap-2">
              <Button onClick={() => setAssignRoleOpen(true)}>
                <Shield className="mr-2 h-4 w-4" aria-hidden="true" />
                Assign Role
              </Button>
              <Button variant="outline" size="sm">
                <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
                View Full Audit History
              </Button>
            </div>
            <RiskBadge level={riskInfo.level} />
          </div>

          {/* Tabs Section */}
          <ScrollArea className="flex-1">
            <Tabs defaultValue="roles" className="w-full px-6 py-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="roles">Assigned Roles</TabsTrigger>
                <TabsTrigger value="permissions">Effective Permissions</TabsTrigger>
                <TabsTrigger value="history">Role History</TabsTrigger>
              </TabsList>

              {/* Tab 1: Assigned Roles */}
              <TabsContent value="roles" className="space-y-4">
                {userConflicts.length > 0 && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      This user has {userConflicts.length} conflicting role{userConflicts.length > 1 ? "s" : ""}. Review
                      and resolve.
                    </AlertDescription>
                  </Alert>
                )}

                {assignments.length === 0 ? (
                  <div className="py-12 text-center">
                    <Shield className="mx-auto h-12 w-12 text-muted-foreground/50" aria-hidden="true" />
                    <p className="mt-2 text-sm text-muted-foreground">No roles assigned</p>
                    <Button className="mt-4" size="sm" onClick={() => setAssignRoleOpen(true)}>
                      Assign First Role
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Assigned By</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignments.map((assignment) => (
                        <TableRow key={assignment.roleId}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium">{assignment.roleName}</span>
                              <span className="text-xs text-muted-foreground">{assignment.reason}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={assignment.type === "temporary" ? "outline" : "secondary"} className="text-xs">
                              {assignment.type === "temporary" ? (
                                <>
                                  <Clock className="mr-1 h-2.5 w-2.5" aria-hidden="true" />
                                  Temporary
                                </>
                              ) : (
                                "Permanent"
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col text-xs">
                              <span>{assignment.assignedBy}</span>
                              <span className="text-muted-foreground">
                                {new Date(assignment.assignedDate).toLocaleDateString()}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {assignment.expiry ? (
                              <span className="text-xs text-amber-600">{new Date(assignment.expiry).toLocaleDateString()}</span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-destructive hover:text-destructive"
                              onClick={() => handleRemoveRole(assignment.roleId)}
                            >
                              <Trash2 className="mr-1 h-3 w-3" aria-hidden="true" />
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>

              {/* Tab 2: Effective Permissions */}
              <TabsContent value="permissions" className="space-y-4">
                <Alert>
                  <Key className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    Permissions are calculated from assigned roles and cannot be modified directly.
                  </AlertDescription>
                </Alert>

                <div className="flex items-center justify-between">
                  <Input
                    placeholder="Filter permissions..."
                    value={permissionSearch}
                    onChange={(e) => setPermissionSearch(e.target.value)}
                    className="max-w-sm"
                  />
                  <Badge variant="secondary">{effectivePerms.length} permissions</Badge>
                </div>

                {effectivePerms.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">No permissions assigned</div>
                ) : (
                  <Accordion type="multiple" className="w-full">
                    {Object.entries(permissionsByModule).map(([moduleName, perms]) => (
                      <AccordionItem key={moduleName} value={moduleName}>
                        <AccordionTrigger className="text-sm font-semibold">
                          <div className="flex items-center gap-2">
                            <span>{moduleName}</span>
                            <Badge variant="outline" className="text-xs">
                              {perms.length}
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="flex flex-col gap-1">
                            {perms.map((perm, i) => (
                              <div
                                key={`${perm.id}-${i}`}
                                className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm"
                              >
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-mono font-medium">{perm.name}</span>
                                  <span className="text-xs text-muted-foreground">Via {perm.sourceRole}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  {perm.isDuplicate && (
                                    <Badge variant="outline" className="border-amber-300 text-xs text-amber-700">
                                      Duplicate
                                    </Badge>
                                  )}
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-xs",
                                      perm.action === "read" && "border-blue-300 text-blue-700",
                                      perm.action === "write" && "border-purple-300 text-purple-700",
                                      perm.action === "execute" && "border-orange-300 text-orange-700",
                                      perm.action === "delete" && "border-red-300 text-red-700"
                                    )}
                                  >
                                    {perm.action}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </TabsContent>

              {/* Tab 3: Role History */}
              <TabsContent value="history" className="space-y-4">
                {roleHistory.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">No role history available</div>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

                    <div className="flex flex-col gap-4">
                      {roleHistory.map((event) => (
                        <Card key={event.id} className="relative ml-10">
                          {/* Timeline dot */}
                          <div
                            className={cn(
                              "absolute -left-[30px] top-4 h-3 w-3 rounded-full border-2 border-background",
                              event.action === "assigned" && "bg-blue-500",
                              event.action === "removed" && "bg-red-500",
                              event.action === "expired" && "bg-amber-500"
                            )}
                          />

                          <div className="flex flex-col gap-2 p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={event.action === "removed" ? "destructive" : "default"}
                                  className="text-xs"
                                >
                                  {event.action === "assigned" && "Role Assigned"}
                                  {event.action === "removed" && "Role Removed"}
                                  {event.action === "expired" && "Role Expired"}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(event.timestamp).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm">
                              Role <span className="font-medium">{event.roleName}</span> {event.action} by{" "}
                              <span className="font-medium">{event.performedBy}</span>
                            </p>
                            {event.reason && <p className="text-xs text-muted-foreground">{event.reason}</p>}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Assign Role Dialog */}
      <AssignRoleDialog user={user} open={assignRoleOpen} onOpenChange={setAssignRoleOpen} />

      {/* Remove Role Confirmation Dialog */}
      <AlertDialog open={removeRoleDialogOpen} onOpenChange={setRemoveRoleDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Role</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this role from {user.name}? This action cannot be undone and will immediately
              revoke all associated permissions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveRole} className="bg-destructive text-destructive-foreground">
              Remove Role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
