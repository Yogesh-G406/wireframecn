"use client"

import React, { useState } from "react"
import { Search, Key, Package, DollarSign, Shield, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PERMISSIONS, APPLICATIONS, getApplicationHierarchy, type Application } from "@/lib/rbac-data"
import { ApplicationDetailSheet } from "./application-detail-sheet"

export function PermissionsView() {
  const [viewMode, setViewMode] = useState<"hierarchy" | "flat">("hierarchy")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const applications = getApplicationHierarchy()

  const openAppDetail = (app: Application) => {
    setSelectedApp(app)
    setSheetOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Permissions Catalog</h2>
          <Badge variant="secondary" className="text-xs">Reference Only</Badge>
        </div>
      </div>

      {/* Info Banner */}
      <Alert className="m-4 mb-0 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
        <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertTitle className="text-sm font-semibold text-blue-900 dark:text-blue-100">
          Reference Library
        </AlertTitle>
        <AlertDescription className="text-xs text-blue-800 dark:text-blue-200">
          Permissions cannot be assigned directly to users. Create or edit roles to configure permissions.
        </AlertDescription>
      </Alert>

      {/* View Toggle */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "hierarchy" | "flat")}>
          <TabsList>
            <TabsTrigger value="hierarchy">Hierarchy View</TabsTrigger>
            <TabsTrigger value="flat">Flat List View</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="flex-1">
        {viewMode === "hierarchy" ? (
          /* Hierarchy View - Application Cards */
          <div className="grid grid-cols-3 gap-4 p-4">
            {applications.map((app) => (
              <Card
                key={app.id}
                className="cursor-pointer transition-all hover:border-primary hover:shadow-md"
                onClick={() => openAppDetail(app)}
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    {app.icon === "DollarSign" && <DollarSign className="h-6 w-6 text-primary" />}
                    {app.icon === "Users" && <Shield className="h-6 w-6 text-primary" />}
                    {app.icon === "Shield" && <Shield className="h-6 w-6 text-primary" />}
                    {app.icon === "Package" && <Package className="h-6 w-6 text-primary" />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{app.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{app.description}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{app.moduleCount} modules</span>
                    <span>•</span>
                    <span>{app.permissionCount} permissions</span>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Flat List View - All Permissions Table */
          <div className="p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search all permissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Badge variant="secondary">{PERMISSIONS.length} permissions</Badge>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Permission Name</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Scope</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PERMISSIONS.filter(
                  (p) =>
                    !searchQuery ||
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.module.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((perm) => (
                  <TableRow key={perm.id}>
                    <TableCell className="font-mono text-sm font-medium">{perm.name}</TableCell>
                    <TableCell className="text-sm">{perm.module}</TableCell>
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
                    <TableCell className="text-xs text-muted-foreground">{perm.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </ScrollArea>

      <ApplicationDetailSheet application={selectedApp} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
