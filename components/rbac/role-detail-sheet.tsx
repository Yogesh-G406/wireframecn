"use client"

import React, { useState, useMemo } from "react"
import {
  X,
  Shield,
  Users,
  Key,
  AlertTriangle,
  CheckCircle2,
  Edit,
  Trash2,
  Copy,
  MoreHorizontal,
  Clock,
  Search,
  Download,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  getPermissionsForRole,
  USERS,
  USER_ROLE_ASSIGNMENTS,
  CONFLICTS,
  type Role,
} from "@/lib/rbac-data"

interface RoleDetailSheetProps {
  role: Role | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RoleDetailSheet({ role, open, onOpenChange }: RoleDetailSheetProps) {
  const [activeTab, setActiveTab] = useState("permissions")
  const [userSearch, setUserSearch] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // All hooks must be called before any conditional returns
  const permissions = role ? getPermissionsForRole(role.id) : []

  // Get users who have this role
  const usersWithRole = useMemo(() => {
    if (!role) return []
    const users: Array<{ user: typeof USERS[0]; assignment: typeof USER_ROLE_ASSIGNMENTS[string][0] }> = []
    USERS.forEach((user) => {
      const assignments = USER_ROLE_ASSIGNMENTS[user.id] || []
      const assignment = assignments.find((a) => a.roleId === role.id)
      if (assignment) {
        users.push({ user, assignment })
      }
    })
    return users
  }, [role])

  const filteredUsers = useMemo(() => {
    return usersWithRole.filter((item) =>
      item.user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      item.user.email.toLowerCase().includes(userSearch.toLowerCase())
    )
  }, [usersWithRole, userSearch])

  // Group permissions by module
  const permissionsByModule = useMemo(() => {
    const grouped: Record<string, typeof permissions> = {}
    permissions.forEach((perm) => {
      if (!grouped[perm.module]) grouped[perm.module] = []
      grouped[perm.module].push(perm)
    })
    return grouped
  }, [permissions])

  // Mock conflict rules for this role
  const conflictRules = [
    { id: 1, conflictsWith: ["Finance Approver", "Audit Manager"], reason: "Prevents same person from creating and approving invoices" },
  ]

  // Check for active conflicts
  const activeConflicts = role ? CONFLICTS.filter((c) => c.roles.includes(role.name)) : []

  // Early return after all hooks
  if (!role) return null

  const handleDelete = () => {
    console.log("Deleting role:", role.id)
    setDeleteDialogOpen(false)
    onOpenChange(false)
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-[900px] p-0 flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>Role Details - {role.name}</SheetTitle>
          </SheetHeader>
          {/* Header Section */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                Roles
              </Button>
              <span className="text-muted-foreground">/</span>
              <span className="font-semibold">{role.name}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Close">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Role Info Header */}
          <div className="flex flex-col gap-4 border-b bg-muted/30 px-6 py-4">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-foreground">{role.name}</h2>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">{role.description}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={role.type === "temporary" ? "outline" : "secondary"}>
                    {role.type === "temporary" ? (
                      <>
                        <Clock className="mr-1 h-3 w-3" />
                        Temporary
                      </>
                    ) : (
                      "Permanent"
                    )}
                  </Badge>
                  <Badge
                    variant={role.risk === "high" ? "destructive" : "outline"}
                    className={cn(
                      role.risk === "medium" && "border-amber-300 bg-amber-50 text-amber-700",
                      role.risk === "low" && "border-emerald-300 bg-emerald-50 text-emerald-700"
                    )}
                  >
                    {role.risk} risk
                  </Badge>
                  <Badge variant="outline">{role.isActive ? "Active" : "Inactive"}</Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{role.userCount} users have this role</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Key className="h-4 w-4" />
                <span>{permissions.length} permissions</span>
              </div>
              <div className="text-muted-foreground">
                Last modified: {new Date(role.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between border-b bg-background px-6 py-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Shield className="mr-2 h-4 w-4" />
                Assign to User
              </Button>
              <Button variant="outline" size="sm">
                <Copy className="mr-2 h-4 w-4" />
                Duplicate Role
              </Button>
              <Button variant="outline" size="sm" className="text-destructive" onClick={() => setDeleteDialogOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Role
              </Button>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Export User List
                </DropdownMenuItem>
                <DropdownMenuItem>View Audit History</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Edit Role Details</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Tabs Section */}
          <ScrollArea className="flex-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full px-6 py-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="permissions">Permissions</TabsTrigger>
                <TabsTrigger value="users">Assigned Users</TabsTrigger>
                <TabsTrigger value="conflicts">Conflicts & Rules</TabsTrigger>
              </TabsList>

              {/* Tab 1: Permissions */}
              <TabsContent value="permissions" className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Permissions define what this role can access</p>
                  <Button size="sm">
                    <Key className="mr-2 h-4 w-4" />
                    Add Permission
                  </Button>
                </div>

                {permissions.length === 0 ? (
                  <div className="py-12 text-center">
                    <Key className="mx-auto h-12 w-12 text-muted-foreground/50" />
                    <p className="mt-2 text-sm text-muted-foreground">No permissions assigned</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Application / Module</TableHead>
                        <TableHead>Permission</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Scope</TableHead>
                        <TableHead>Risk</TableHead>
                        <TableHead className="w-20">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(permissionsByModule).map(([module, perms]) => (
                        <React.Fragment key={module}>
                          <TableRow className="bg-muted/50">
                            <TableCell colSpan={6} className="font-semibold">
                              {module}
                            </TableCell>
                          </TableRow>
                          {perms.map((perm) => (
                            <TableRow key={perm.id}>
                              <TableCell className="pl-8">{perm.module}</TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="font-mono text-sm font-medium">{perm.name}</span>
                                  <span className="text-xs text-muted-foreground">{perm.description}</span>
                                </div>
                              </TableCell>
                              <TableCell>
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
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">{perm.scope}</TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-xs",
                                    perm.risk === "high" && "border-red-300 text-red-700",
                                    perm.risk === "medium" && "border-amber-300 text-amber-700",
                                    perm.risk === "low" && "border-emerald-300 text-emerald-700"
                                  )}
                                >
                                  {perm.risk}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm" className="h-7 text-destructive">
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </React.Fragment>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>

              {/* Tab 2: Assigned Users */}
              <TabsContent value="users" className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Badge variant="secondary">{usersWithRole.length} users</Badge>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export List
                  </Button>
                </div>

                {filteredUsers.length === 0 ? (
                  <div className="py-12 text-center">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      {userSearch ? "No users found" : "No users have this role"}
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Assigned Date</TableHead>
                        <TableHead>Assigned By</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead className="w-20">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map(({ user, assignment }) => {
                        const initials = user.name.split(" ").map((n) => n[0]).join("")
                        return (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-muted text-xs font-medium">
                                    {initials}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{user.name}</span>
                                  <span className="text-xs text-muted-foreground">{user.email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{user.department}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(assignment.assignedDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">{assignment.assignedBy}</TableCell>
                            <TableCell>
                              {assignment.expiry ? (
                                <span className="text-xs text-amber-600">
                                  {new Date(assignment.expiry).toLocaleDateString()}
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" className="h-7 text-destructive">
                                Remove
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>

              {/* Tab 3: Conflicts & Rules */}
              <TabsContent value="conflicts" className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold">Role Compatibility Rules</h3>
                    <Button size="sm">Add Conflict Rule</Button>
                  </div>

                  {conflictRules.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No conflict rules defined</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {conflictRules.map((rule) => (
                        <Alert key={rule.id} className="border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <AlertDescription>
                            <div className="flex flex-col gap-2">
                              <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                                Segregation of Duty Conflict
                              </p>
                              <p className="text-xs text-amber-800 dark:text-amber-200">
                                This role CANNOT be assigned with: {rule.conflictsWith.join(", ")}
                              </p>
                              <p className="text-xs text-muted-foreground">Reason: {rule.reason}</p>
                              <div className="flex gap-2 mt-1">
                                <Button variant="outline" size="sm" className="h-7 text-xs">
                                  Edit Rule
                                </Button>
                                <Button variant="outline" size="sm" className="h-7 text-xs text-destructive">
                                  Remove Rule
                                </Button>
                              </div>
                            </div>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-semibold mb-3">Current Conflict Status</h3>
                  <Card>
                    {activeConflicts.length === 0 ? (
                      <div className="flex items-center gap-3 p-4">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        <div className="flex flex-col">
                          <p className="text-sm font-medium">No conflicts detected</p>
                          <p className="text-xs text-muted-foreground">All users with this role have compatible access</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4">
                        <Alert variant="destructive" className="mb-3">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            {activeConflicts.length} user{activeConflicts.length > 1 ? "s have" : " has"} conflicts with this role
                          </AlertDescription>
                        </Alert>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>User</TableHead>
                              <TableHead>Conflicting Role</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {activeConflicts.map((conflict) => (
                              <TableRow key={conflict.id}>
                                <TableCell className="text-sm">{conflict.userName}</TableCell>
                                <TableCell className="text-sm">{conflict.roles.filter(r => r !== role.name).join(", ")}</TableCell>
                                <TableCell>
                                  <Button variant="outline" size="sm" className="h-7">
                                    Resolve
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Delete Role Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Role</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{role.name}"? This will remove the role from {role.userCount} user{role.userCount !== 1 ? "s" : ""} and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete Role
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
