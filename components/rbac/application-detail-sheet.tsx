"use client"

import React, { useState } from "react"
import { X, Search, Key } from "lucide-react"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getPermissionsForRole, ROLES, type Application } from "@/lib/rbac-data"

interface ApplicationDetailSheetProps {
  application: Application | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApplicationDetailSheet({ application, open, onOpenChange }: ApplicationDetailSheetProps) {
  const [searchQuery, setSearchQuery] = useState("")

  if (!application) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[900px] p-0 flex flex-col">
        <SheetHeader className="sr-only">
          <SheetTitle>{application.name} Permissions</SheetTitle>
        </SheetHeader>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Key className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{application.name}</h2>
              <p className="text-xs text-muted-foreground">{application.description}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Bar */}
        <div className="border-b px-6 py-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={`Search permissions within ${application.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Modules Accordion */}
        <ScrollArea className="flex-1">
          <div className="px-6 py-4">
            <Accordion type="multiple" defaultValue={application.modules.map((m) => m.id)}>
              {application.modules.map((module) => {
                // Get actual permission objects
                const permissions = module.permissions.map((pid) => {
                  const allPerms = ROLES.flatMap((r) => getPermissionsForRole(r.id))
                  return allPerms.find((p) => p.id === pid)
                }).filter(Boolean)

                // Get roles using these permissions
                const rolesUsingModule = ROLES.filter((role) =>
                  module.permissions.some((pid) => role.permissions.includes(pid))
                )

                return (
                  <AccordionItem key={module.id} value={module.id}>
                    <AccordionTrigger className="text-sm font-semibold">
                      <div className="flex items-center gap-2">
                        <span>{module.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {permissions.length} permissions
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Permission Name</TableHead>
                            <TableHead>Level</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Used in Roles</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {permissions.map((perm) => {
                            if (!perm) return null
                            const rolesUsing = ROLES.filter((r) => r.permissions.includes(perm.id))
                            return (
                              <TableRow key={perm.id}>
                                <TableCell className="font-mono text-sm">{perm.name}</TableCell>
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
                                <TableCell className="text-xs text-muted-foreground">{perm.description}</TableCell>
                                <TableCell>
                                  <Badge variant="secondary" className="text-xs">
                                    {rolesUsing.length} {rolesUsing.length === 1 ? "role" : "roles"}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
