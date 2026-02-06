"use client"

import React, { useState, useMemo } from "react"
import {
  Search,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Calendar as CalendarIcon,
  Clock,
  Key,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { ROLES, getPermissionsForRole, CONFLICTS, type ADUser, type Role } from "@/lib/rbac-data"
import { format } from "date-fns"

interface AssignRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: ADUser
  onAssign?: (roleIds: string[], temporary: boolean, expiry?: Date, reason?: string) => void
}

export function AssignRoleDialog({ open, onOpenChange, user, onAssign }: AssignRoleDialogProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [roleTypeFilter, setRoleTypeFilter] = useState<"all" | "permanent" | "temporary">("all")
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const [isTemporary, setIsTemporary] = useState(false)
  const [expiryDate, setExpiryDate] = useState<Date>()
  const [reason, setReason] = useState("")

  // Filter roles
  const filteredRoles = useMemo(() => {
    return ROLES.filter((r) => {
      const matchesSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = roleTypeFilter === "all" || r.type === roleTypeFilter
      return matchesSearch && matchesType && r.isActive
    })
  }, [searchQuery, roleTypeFilter])

  const selectedRole = selectedRoleIds.length === 1 ? ROLES.find((r) => r.id === selectedRoleIds[0]) : null

  // Check for conflicts with selected role
  const hasConflict = useMemo(() => {
    if (!selectedRole) return false
    // Simplified conflict check - in real app this would check against user's existing roles
    return CONFLICTS.some((c) => c.userId === user.id && c.roles.includes(selectedRole.name))
  }, [selectedRole, user.id])

  const toggleRoleSelection = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    )
  }

  const handleAssign = () => {
    if (selectedRoleIds.length === 0) return
    onAssign?.(selectedRoleIds, isTemporary, expiryDate, reason)
    onOpenChange(false)
    // Reset form
    setSelectedRoleIds([])
    setIsTemporary(false)
    setExpiryDate(undefined)
    setReason("")
    setSearchQuery("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>Assign Role to {user.name}</DialogTitle>
          <DialogDescription>
            Select one or more roles to assign. Review permissions and potential conflicts before assigning.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 gap-6 px-6 overflow-hidden">
          {/* Left Side - Roles List */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Search and Filters */}
            <div className="flex flex-col gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  placeholder="Search roles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant={roleTypeFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleTypeFilter("all")}
                >
                  All
                </Button>
                <Button
                  variant={roleTypeFilter === "permanent" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleTypeFilter("permanent")}
                >
                  Permanent
                </Button>
                <Button
                  variant={roleTypeFilter === "temporary" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleTypeFilter("temporary")}
                >
                  Temporary
                </Button>
              </div>
            </div>

            {/* Roles List */}
            <ScrollArea className="flex-1 -mr-6 pr-6">
              <div className="flex flex-col gap-2">
                {filteredRoles.map((role) => {
                  const isSelected = selectedRoleIds.includes(role.id)
                  return (
                    <Card
                      key={role.id}
                      className={cn(
                        "cursor-pointer transition-all hover:border-primary",
                        isSelected && "border-primary bg-primary/5"
                      )}
                      onClick={() => toggleRoleSelection(role.id)}
                    >
                      <CardContent className="flex items-start gap-3 p-4">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRoleSelection(role.id)}
                          className="mt-1"
                        />
                        <div className="flex flex-1 flex-col gap-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-sm font-semibold text-foreground">{role.name}</h4>
                              <p className="text-xs text-muted-foreground line-clamp-2">{role.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={role.type === "temporary" ? "outline" : "secondary"} className="text-xs">
                              {role.type === "temporary" ? (
                                <>
                                  <Clock className="mr-1 h-2.5 w-2.5" aria-hidden="true" />
                                  Temporary
                                </>
                              ) : (
                                "Permanent"
                              )}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {role.userCount} users
                            </Badge>
                            <Badge
                              variant={role.risk === "high" ? "destructive" : "outline"}
                              className={cn(
                                "text-xs",
                                role.risk === "medium" && "border-amber-300 text-amber-700",
                                role.risk === "low" && "border-emerald-300 text-emerald-700"
                              )}
                            >
                              {role.risk} risk
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
                {filteredRoles.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">No roles found</div>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right Side - Selected Role Preview */}
          {selectedRole && (
            <div className="w-80 flex flex-col border-l pl-6">
              <h3 className="text-sm font-semibold mb-3">Preview: {selectedRole.name}</h3>
              <ScrollArea className="flex-1 -mr-6 pr-6">
                <Accordion type="multiple" className="w-full" defaultValue={["permissions", "conflicts"]}>
                  {/* Permissions Granted */}
                  <AccordionItem value="permissions">
                    <AccordionTrigger className="text-sm">Permissions Granted</AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-col gap-1">
                        {getPermissionsForRole(selectedRole.id).map((perm) => (
                          <div
                            key={perm.id}
                            className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5 text-xs"
                          >
                            <Key className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                            <span className="flex-1 font-mono">{perm.name}</span>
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
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Conflicts Check */}
                  <AccordionItem value="conflicts">
                    <AccordionTrigger className="text-sm">Conflicts Check</AccordionTrigger>
                    <AccordionContent>
                      {hasConflict ? (
                        <div className="flex items-start gap-2 rounded-md border border-destructive bg-destructive/10 p-3">
                          <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                          <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium text-destructive">Conflict Detected</p>
                            <p className="text-xs text-muted-foreground">
                              This role conflicts with user's existing assignments
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2 rounded-md border border-emerald-300 bg-emerald-50 p-3">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium text-emerald-900">No Conflicts</p>
                            <p className="text-xs text-emerald-700">This role is compatible with user's current access</p>
                          </div>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  {/* Risk Assessment */}
                  <AccordionItem value="risk">
                    <AccordionTrigger className="text-sm">Risk Assessment</AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Risk Level:</span>
                          <Badge
                            variant={selectedRole.risk === "high" ? "destructive" : "outline"}
                            className={cn(
                              selectedRole.risk === "medium" && "border-amber-300 text-amber-700",
                              selectedRole.risk === "low" && "border-emerald-300 text-emerald-700"
                            )}
                          >
                            {selectedRole.risk}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {selectedRole.risk === "high" &&
                            "This role grants high-privilege permissions and requires careful review."}
                          {selectedRole.risk === "medium" &&
                            "This role grants moderate permissions. Review before assigning."}
                          {selectedRole.risk === "low" && "This role has standard permissions with minimal risk."}
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </ScrollArea>
            </div>
          )}
        </div>

        <Separator />

        {/* Assignment Options */}
        <div className="flex flex-col gap-4 px-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="temporary-toggle">Temporary Assignment</Label>
              <p className="text-xs text-muted-foreground">Set an expiry date for this role</p>
            </div>
            <Switch id="temporary-toggle" checked={isTemporary} onCheckedChange={setIsTemporary} />
          </div>

          {isTemporary && (
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !expiryDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                    {expiryDate ? format(expiryDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={expiryDate} onSelect={setExpiryDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="reason">Justification / Reason (Optional)</Label>
            <Textarea
              id="reason"
              placeholder="Provide a reason for this assignment..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="px-6 pb-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={selectedRoleIds.length === 0}>
            {hasConflict && <AlertTriangle className="mr-2 h-4 w-4" aria-hidden="true" />}
            {hasConflict ? "Assign Anyway" : "Assign Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
