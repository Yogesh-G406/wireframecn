// ============================================================
// RBAC Types & Mock Data
// ============================================================

export type RiskLevel = "low" | "medium" | "high"
export type ActionType = "read" | "write" | "create" | "delete" | "execute"
export type UserStatus = "active" | "inactive" | "pending"
export type RoleType = "permanent" | "temporary"
export type AssignmentType = "permanent" | "temporary"
export type ConflictType = "role_overlap" | "permission_duplicate" | "policy_violation"
export type Priority = "high" | "medium" | "low"
export type AuditEventType = "role_assigned" | "role_revoked" | "permission_changed" | "conflict_resolved" | "user_synced" | "policy_updated"

export interface ADUser {
  id: string
  name: string
  email: string
  department: string
  location: string
  status: UserStatus
  title: string
  manager: string
  lastSync: string
  avatar?: string
}

export interface Permission {
  id: string
  name: string
  module: string
  action: ActionType
  scope: string
  risk: RiskLevel
  description: string
  usageCount: number
  lastUsed: string
  uniqueUsers: number
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  risk: RiskLevel
  type: RoleType
  userCount: number
  isActive: boolean
  createdAt: string
}

export interface RoleAssignment {
  roleId: string
  roleName: string
  assignedDate: string
  assignedBy: string
  expiry?: string
  type: AssignmentType
  reason: string
}

export interface Conflict {
  id: string
  userId: string
  userName: string
  type: ConflictType
  roles: string[]
  permissions: string[]
  risk: RiskLevel
  priority: Priority
  description: string
  detectedAt: string
}

export interface AuditEvent {
  id: string
  timestamp: string
  eventType: AuditEventType
  actor: string
  target: string
  details: string
  ip: string
  sessionId: string
  userAgent: string
  location: string
  risk: RiskLevel
  reason?: string
  beforeState?: string
  afterState?: string
}

export interface Alert {
  id: string
  type: "destructive" | "warning" | "info"
  title: string
  description: string
  timestamp: string
  actionLabel?: string
}

// ============================================================
// Mock Data
// ============================================================

export const USERS: ADUser[] = [
  { id: "u1", name: "Sarah Chen", email: "s.chen@fmg.com", department: "Finance", location: "New York", status: "active", title: "Senior Financial Analyst", manager: "David Park", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u2", name: "Marcus Johnson", email: "m.johnson@fmg.com", department: "Engineering", location: "San Francisco", status: "active", title: "Staff Engineer", manager: "Lisa Wong", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u3", name: "Emily Rodriguez", email: "e.rodriguez@fmg.com", department: "HR", location: "Chicago", status: "active", title: "HR Business Partner", manager: "Tom Bradley", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u4", name: "James Wilson", email: "j.wilson@fmg.com", department: "Operations", location: "New York", status: "active", title: "Operations Manager", manager: "Sarah Chen", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u5", name: "Aisha Patel", email: "a.patel@fmg.com", department: "Finance", location: "London", status: "active", title: "Financial Controller", manager: "David Park", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u6", name: "Robert Kim", email: "r.kim@fmg.com", department: "Engineering", location: "San Francisco", status: "inactive", title: "DevOps Engineer", manager: "Lisa Wong", lastSync: "2026-02-05T12:00:00Z" },
  { id: "u7", name: "Diana Torres", email: "d.torres@fmg.com", department: "Legal", location: "New York", status: "active", title: "Compliance Officer", manager: "Michael Scott", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u8", name: "Kevin O'Brien", email: "k.obrien@fmg.com", department: "Finance", location: "Chicago", status: "pending", title: "Junior Analyst", manager: "Sarah Chen", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u9", name: "Mei Lin", email: "m.lin@fmg.com", department: "Engineering", location: "Singapore", status: "active", title: "Security Engineer", manager: "Lisa Wong", lastSync: "2026-02-06T08:30:00Z" },
  { id: "u10", name: "Carlos Mendoza", email: "c.mendoza@fmg.com", department: "Operations", location: "Miami", status: "active", title: "Supply Chain Lead", manager: "James Wilson", lastSync: "2026-02-06T08:30:00Z" },
]

export const PERMISSIONS: Permission[] = [
  { id: "p1", name: "Budget:View", module: "Financial Management", action: "read", scope: "department", risk: "low", description: "View department budget allocations", usageCount: 1247, lastUsed: "2026-02-06", uniqueUsers: 45 },
  { id: "p2", name: "Budget:Approve", module: "Financial Management", action: "execute", scope: "department", risk: "high", description: "Approve budget requests up to department limit", usageCount: 89, lastUsed: "2026-02-05", uniqueUsers: 8 },
  { id: "p3", name: "Budget:Modify", module: "Financial Management", action: "write", scope: "department", risk: "medium", description: "Modify budget line items", usageCount: 234, lastUsed: "2026-02-06", uniqueUsers: 12 },
  { id: "p4", name: "Transaction:View", module: "Financial Management", action: "read", scope: "global", risk: "low", description: "View transaction history", usageCount: 3456, lastUsed: "2026-02-06", uniqueUsers: 89 },
  { id: "p5", name: "Transaction:Create", module: "Financial Management", action: "create", scope: "department", risk: "medium", description: "Create new transactions", usageCount: 567, lastUsed: "2026-02-06", uniqueUsers: 23 },
  { id: "p6", name: "Transaction:Delete", module: "Financial Management", action: "delete", scope: "department", risk: "high", description: "Delete transaction records", usageCount: 12, lastUsed: "2026-01-15", uniqueUsers: 3 },
  { id: "p7", name: "Payroll:View", module: "Payroll", action: "read", scope: "department", risk: "medium", description: "View payroll information", usageCount: 890, lastUsed: "2026-02-06", uniqueUsers: 15 },
  { id: "p8", name: "Payroll:Process", module: "Payroll", action: "execute", scope: "global", risk: "high", description: "Process payroll runs", usageCount: 24, lastUsed: "2026-02-01", uniqueUsers: 4 },
  { id: "p9", name: "Payroll:Modify", module: "Payroll", action: "write", scope: "department", risk: "high", description: "Modify payroll records", usageCount: 56, lastUsed: "2026-02-03", uniqueUsers: 6 },
  { id: "p10", name: "Report:View", module: "Reporting", action: "read", scope: "global", risk: "low", description: "View standard reports", usageCount: 5678, lastUsed: "2026-02-06", uniqueUsers: 120 },
  { id: "p11", name: "Report:Create", module: "Reporting", action: "create", scope: "department", risk: "low", description: "Create custom reports", usageCount: 345, lastUsed: "2026-02-06", uniqueUsers: 34 },
  { id: "p12", name: "Report:Export", module: "Reporting", action: "execute", scope: "department", risk: "medium", description: "Export report data", usageCount: 678, lastUsed: "2026-02-06", uniqueUsers: 56 },
  { id: "p13", name: "User:View", module: "User Management", action: "read", scope: "global", risk: "low", description: "View user profiles", usageCount: 2345, lastUsed: "2026-02-06", uniqueUsers: 78 },
  { id: "p14", name: "User:Modify", module: "User Management", action: "write", scope: "global", risk: "high", description: "Modify user attributes", usageCount: 123, lastUsed: "2026-02-04", uniqueUsers: 5 },
  { id: "p15", name: "Role:Assign", module: "User Management", action: "execute", scope: "global", risk: "high", description: "Assign roles to users", usageCount: 67, lastUsed: "2026-02-06", uniqueUsers: 4 },
  { id: "p16", name: "Audit:View", module: "Compliance", action: "read", scope: "global", risk: "medium", description: "View audit trail", usageCount: 456, lastUsed: "2026-02-06", uniqueUsers: 12 },
  { id: "p17", name: "Audit:Export", module: "Compliance", action: "execute", scope: "global", risk: "medium", description: "Export audit data", usageCount: 34, lastUsed: "2026-02-01", uniqueUsers: 6 },
  { id: "p18", name: "Policy:Manage", module: "Compliance", action: "write", scope: "global", risk: "high", description: "Manage compliance policies", usageCount: 23, lastUsed: "2026-01-28", uniqueUsers: 3 },
  { id: "p19", name: "Vendor:View", module: "Operations", action: "read", scope: "department", risk: "low", description: "View vendor information", usageCount: 1890, lastUsed: "2026-02-06", uniqueUsers: 45 },
  { id: "p20", name: "Vendor:Approve", module: "Operations", action: "execute", scope: "department", risk: "high", description: "Approve vendor contracts", usageCount: 45, lastUsed: "2026-02-03", uniqueUsers: 7 },
]

export const ROLES: Role[] = [
  { id: "r1", name: "Financial Analyst", description: "Standard financial analysis and reporting access", permissions: ["p1", "p3", "p4", "p5", "p10", "p11", "p12"], risk: "medium", type: "permanent", userCount: 34, isActive: true, createdAt: "2024-01-15" },
  { id: "r2", name: "Finance Manager", description: "Full financial management including approvals", permissions: ["p1", "p2", "p3", "p4", "p5", "p6", "p10", "p11", "p12"], risk: "high", type: "permanent", userCount: 8, isActive: true, createdAt: "2024-01-15" },
  { id: "r3", name: "Payroll Administrator", description: "Complete payroll processing and management", permissions: ["p7", "p8", "p9", "p10"], risk: "high", type: "permanent", userCount: 4, isActive: true, createdAt: "2024-01-15" },
  { id: "r4", name: "HR Business Partner", description: "HR operations and user management", permissions: ["p7", "p13", "p14", "p10", "p11"], risk: "medium", type: "permanent", userCount: 12, isActive: true, createdAt: "2024-02-01" },
  { id: "r5", name: "Compliance Officer", description: "Audit and compliance monitoring", permissions: ["p4", "p10", "p16", "p17", "p18"], risk: "high", type: "permanent", userCount: 6, isActive: true, createdAt: "2024-02-01" },
  { id: "r6", name: "System Administrator", description: "Full system access and user role management", permissions: ["p13", "p14", "p15", "p16", "p17", "p18"], risk: "high", type: "permanent", userCount: 3, isActive: true, createdAt: "2024-01-10" },
  { id: "r7", name: "Report Viewer", description: "Read-only access to standard reports", permissions: ["p10", "p11"], risk: "low", type: "permanent", userCount: 89, isActive: true, createdAt: "2024-01-10" },
  { id: "r8", name: "Operations Lead", description: "Operations management and vendor oversight", permissions: ["p10", "p11", "p12", "p19", "p20"], risk: "medium", type: "permanent", userCount: 15, isActive: true, createdAt: "2024-03-01" },
  { id: "r9", name: "Quarterly Auditor", description: "Temporary audit access for quarterly reviews", permissions: ["p4", "p10", "p12", "p16", "p17"], risk: "medium", type: "temporary", userCount: 5, isActive: true, createdAt: "2025-12-01" },
  { id: "r10", name: "Budget Reviewer", description: "Temporary budget review access", permissions: ["p1", "p4", "p10"], risk: "low", type: "temporary", userCount: 12, isActive: true, createdAt: "2026-01-15" },
]

export const USER_ROLE_ASSIGNMENTS: Record<string, RoleAssignment[]> = {
  u1: [
    { roleId: "r1", roleName: "Financial Analyst", assignedDate: "2024-03-15", assignedBy: "David Park", type: "permanent", reason: "Standard role for financial team members" },
    { roleId: "r10", roleName: "Budget Reviewer", assignedDate: "2026-01-15", assignedBy: "David Park", expiry: "2026-03-31", type: "temporary", reason: "Q1 budget review cycle" },
  ],
  u2: [
    { roleId: "r7", roleName: "Report Viewer", assignedDate: "2024-06-01", assignedBy: "Lisa Wong", type: "permanent", reason: "Engineering team standard access" },
  ],
  u3: [
    { roleId: "r4", roleName: "HR Business Partner", assignedDate: "2024-04-01", assignedBy: "Tom Bradley", type: "permanent", reason: "HR team standard role" },
  ],
  u4: [
    { roleId: "r8", roleName: "Operations Lead", assignedDate: "2024-05-15", assignedBy: "Sarah Chen", type: "permanent", reason: "Operations management role" },
    { roleId: "r9", roleName: "Quarterly Auditor", assignedDate: "2025-12-01", assignedBy: "Diana Torres", expiry: "2026-03-01", type: "temporary", reason: "Cross-department quarterly audit" },
  ],
  u5: [
    { roleId: "r2", roleName: "Finance Manager", assignedDate: "2024-02-01", assignedBy: "David Park", type: "permanent", reason: "Financial controller requires full finance access" },
  ],
  u7: [
    { roleId: "r5", roleName: "Compliance Officer", assignedDate: "2024-03-01", assignedBy: "Michael Scott", type: "permanent", reason: "Compliance team standard role" },
  ],
  u9: [
    { roleId: "r6", roleName: "System Administrator", assignedDate: "2024-06-15", assignedBy: "Lisa Wong", type: "permanent", reason: "Security team requires system admin access" },
  ],
  u10: [
    { roleId: "r8", roleName: "Operations Lead", assignedDate: "2024-08-01", assignedBy: "James Wilson", type: "permanent", reason: "Supply chain lead role" },
  ],
}

export const CONFLICTS: Conflict[] = [
  { id: "c1", userId: "u4", userName: "James Wilson", type: "role_overlap", roles: ["Operations Lead", "Quarterly Auditor"], permissions: ["Report:View", "Report:Create", "Report:Export"], risk: "medium", priority: "medium", description: "User has overlapping report permissions from both Operations Lead and Quarterly Auditor roles", detectedAt: "2025-12-01T10:00:00Z" },
  { id: "c2", userId: "u5", userName: "Aisha Patel", type: "policy_violation", roles: ["Finance Manager"], permissions: ["Transaction:Create", "Transaction:Delete"], risk: "high", priority: "high", description: "Segregation of duties violation: same user can create and delete transactions", detectedAt: "2024-02-15T14:30:00Z" },
  { id: "c3", userId: "u1", userName: "Sarah Chen", type: "permission_duplicate", roles: ["Financial Analyst", "Budget Reviewer"], permissions: ["Budget:View", "Transaction:View"], risk: "low", priority: "low", description: "Duplicate view permissions from permanent and temporary roles", detectedAt: "2026-01-15T09:00:00Z" },
  { id: "c4", userId: "u9", userName: "Mei Lin", type: "policy_violation", roles: ["System Administrator"], permissions: ["User:Modify", "Role:Assign"], risk: "high", priority: "high", description: "Single user has both user modification and role assignment capabilities", detectedAt: "2024-07-01T11:00:00Z" },
  { id: "c5", userId: "u3", userName: "Emily Rodriguez", type: "role_overlap", roles: ["HR Business Partner"], permissions: ["Payroll:View", "User:View"], risk: "medium", priority: "medium", description: "HR role grants both payroll visibility and user management which may need separation", detectedAt: "2024-05-01T08:00:00Z" },
]

export const AUDIT_EVENTS: AuditEvent[] = [
  { id: "ae1", timestamp: "2026-02-06T08:45:00Z", eventType: "role_assigned", actor: "David Park", target: "Sarah Chen", details: "Assigned Budget Reviewer (temporary)", ip: "10.0.1.45", sessionId: "sess_abc123", userAgent: "Chrome/120", location: "New York", risk: "low", reason: "Q1 budget review cycle" },
  { id: "ae2", timestamp: "2026-02-05T16:20:00Z", eventType: "conflict_resolved", actor: "Michael Scott", target: "James Wilson", details: "Resolved report permission overlap", ip: "10.0.1.22", sessionId: "sess_def456", userAgent: "Firefox/121", location: "New York", risk: "medium", reason: "Accepted overlap for audit period" },
  { id: "ae3", timestamp: "2026-02-05T14:00:00Z", eventType: "role_revoked", actor: "Lisa Wong", target: "Robert Kim", details: "Revoked System Administrator - account deactivated", ip: "10.0.2.15", sessionId: "sess_ghi789", userAgent: "Chrome/120", location: "San Francisco", risk: "high", reason: "Employee separation" },
  { id: "ae4", timestamp: "2026-02-05T10:30:00Z", eventType: "user_synced", actor: "System", target: "All Users", details: "Active Directory sync completed - 2,847 users processed", ip: "10.0.0.1", sessionId: "sys_sync_001", userAgent: "AD Sync Agent/3.2", location: "System", risk: "low" },
  { id: "ae5", timestamp: "2026-02-04T15:45:00Z", eventType: "permission_changed", actor: "Diana Torres", target: "Compliance Officer Role", details: "Added Audit:Export permission to Compliance Officer role", ip: "10.0.1.33", sessionId: "sess_jkl012", userAgent: "Chrome/120", location: "New York", risk: "medium", reason: "Compliance team needs export capability for quarterly reports" },
  { id: "ae6", timestamp: "2026-02-04T11:00:00Z", eventType: "policy_updated", actor: "Michael Scott", target: "SoD Policy #4", details: "Updated segregation of duties policy for financial transactions", ip: "10.0.1.22", sessionId: "sess_mno345", userAgent: "Firefox/121", location: "New York", risk: "high", reason: "Regulatory requirement update" },
  { id: "ae7", timestamp: "2026-02-03T09:15:00Z", eventType: "role_assigned", actor: "Tom Bradley", target: "Emily Rodriguez", details: "Assigned HR Business Partner (permanent)", ip: "10.0.3.10", sessionId: "sess_pqr678", userAgent: "Safari/17", location: "Chicago", risk: "medium", reason: "New HR team member onboarding" },
  { id: "ae8", timestamp: "2026-02-02T13:30:00Z", eventType: "role_assigned", actor: "James Wilson", target: "Carlos Mendoza", details: "Assigned Operations Lead (permanent)", ip: "10.0.4.5", sessionId: "sess_stu901", userAgent: "Chrome/120", location: "Miami", risk: "medium", reason: "Promotion to Supply Chain Lead" },
]

export const ALERTS: Alert[] = [
  { id: "a1", type: "destructive", title: "SoD Violation Detected", description: "Aisha Patel has conflicting transaction permissions (Create + Delete)", timestamp: "2026-02-06T09:00:00Z", actionLabel: "Review" },
  { id: "a2", type: "warning", title: "Temporary Role Expiring", description: "James Wilson's Quarterly Auditor role expires in 23 days", timestamp: "2026-02-06T08:00:00Z", actionLabel: "Extend" },
  { id: "a3", type: "warning", title: "Over-Privileged Access", description: "Mei Lin has user modification and role assignment capabilities", timestamp: "2026-02-05T14:00:00Z", actionLabel: "Review" },
  { id: "a4", type: "info", title: "AD Sync Completed", description: "2,847 users synced successfully at 08:30 AM", timestamp: "2026-02-06T08:30:00Z" },
]

// ============================================================
// Helpers
// ============================================================

export function getPermissionsForRole(roleId: string): Permission[] {
  const role = ROLES.find(r => r.id === roleId)
  if (!role) return []
  return PERMISSIONS.filter(p => role.permissions.includes(p.id))
}

export function getEffectivePermissions(userId: string): (Permission & { sourceRole: string; isDuplicate?: boolean })[] {
  const assignments = USER_ROLE_ASSIGNMENTS[userId] || []
  const seen = new Map<string, string>()
  const result: (Permission & { sourceRole: string; isDuplicate?: boolean })[] = []

  for (const assignment of assignments) {
    const role = ROLES.find(r => r.id === assignment.roleId)
    if (!role) continue
    for (const permId of role.permissions) {
      const perm = PERMISSIONS.find(p => p.id === permId)
      if (!perm) continue
      const isDuplicate = seen.has(permId)
      if (!isDuplicate) seen.set(permId, assignment.roleName)
      result.push({ ...perm, sourceRole: assignment.roleName, isDuplicate })
    }
  }
  return result
}

export function getUserRiskLevel(userId: string): { level: RiskLevel; conflictingRoles: number; unusedPermissions: number; temporaryRoles: number; privilegedAccess: number } {
  const assignments = USER_ROLE_ASSIGNMENTS[userId] || []
  const userConflicts = CONFLICTS.filter(c => c.userId === userId)
  const effectivePerms = getEffectivePermissions(userId)
  const highRiskPerms = effectivePerms.filter(p => p.risk === "high")
  const tempRoles = assignments.filter(a => a.type === "temporary")

  let level: RiskLevel = "low"
  if (userConflicts.some(c => c.risk === "high") || highRiskPerms.length > 5) level = "high"
  else if (userConflicts.length > 0 || highRiskPerms.length > 2) level = "medium"

  return {
    level,
    conflictingRoles: userConflicts.length,
    unusedPermissions: effectivePerms.filter(p => p.usageCount < 10).length,
    temporaryRoles: tempRoles.length,
    privilegedAccess: highRiskPerms.length,
  }
}

export function getPermissionsByModule(permissions: Permission[]): Record<string, Permission[]> {
  return permissions.reduce((acc, perm) => {
    if (!acc[perm.module]) acc[perm.module] = []
    acc[perm.module].push(perm)
    return acc
  }, {} as Record<string, Permission[]>)
}

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "users", label: "Users", count: 2847 },
  { id: "roles", label: "Roles", count: 24 },
  { id: "permissions", label: "Permissions", count: 156 },
  { id: "conflicts", label: "Conflicts", count: 12, isAlert: true },
  { id: "audit", label: "Audit Log" },
] as const

export type NavItem = (typeof NAV_ITEMS)[number]["id"]

// ============================================================
// Additional Types for Enhanced Features
// ============================================================

export interface Application {
  id: string
  name: string
  description: string
  icon: string
  moduleCount: number
  permissionCount: number
  modules: ApplicationModule[]
}

export interface ApplicationModule {
  id: string
  name: string
  permissions: string[] // Permission IDs
}

export interface RoleHistoryEvent {
  id: string
  roleId: string
  roleName: string
  action: "assigned" | "removed" | "expired"
  timestamp: string
  performedBy: string
  reason?: string
}

export interface DashboardStats {
  totalUsers: number
  totalUsersChange: string
  activeRoles: number
  pendingConflicts: number
  changesToday: number
}

export interface RecentActivityItem {
  id: string
  type: AuditEventType
  actor: string
  action: string
  target: string
  timestamp: string
  badge: string
}

// ============================================================
// Additional Mock Data
// ============================================================

export const APPLICATIONS: Application[] = [
  {
    id: "app1",
    name: "Finance System",
    description: "Complete financial management and reporting",
    icon: "DollarSign",
    moduleCount: 3,
    permissionCount: 6,
    modules: [
      { id: "m1", name: "Budget Management", permissions: ["p1", "p2", "p3"] },
      { id: "m2", name: "Transactions", permissions: ["p4", "p5", "p6"] },
      { id: "m3", name: "Reporting", permissions: ["p10", "p11", "p12"] },
    ],
  },
  {
    id: "app2",
    name: "HR System",
    description: "Human resources and payroll management",
    icon: "Users",
    moduleCount: 2,
    permissionCount: 5,
    modules: [
      { id: "m4", name: "Payroll", permissions: ["p7", "p8", "p9"] },
      { id: "m5", name: "User Management", permissions: ["p13", "p14"] },
    ],
  },
  {
    id: "app3",
    name: "Compliance Platform",
    description: "Audit trails and compliance monitoring",
    icon: "Shield",
    moduleCount: 2,
    permissionCount: 4,
    modules: [
      { id: "m6", name: "Audit", permissions: ["p16", "p17"] },
      { id: "m7", name: "Policy Management", permissions: ["p18", "p15"] },
    ],
  },
  {
    id: "app4",
    name: "Operations Portal",
    description: "Supply chain and vendor management",
    icon: "Package",
    moduleCount: 1,
    permissionCount: 2,
    modules: [
      { id: "m8", name: "Vendor Management", permissions: ["p19", "p20"] },
    ],
  },
]

export const USER_ROLE_HISTORY: Record<string, RoleHistoryEvent[]> = {
  u1: [
    { id: "rh1", roleId: "r10", roleName: "Budget Reviewer", action: "assigned", timestamp: "2026-01-15T10:00:00Z", performedBy: "David Park", reason: "Q1 budget review cycle" },
    { id: "rh2", roleId: "r1", roleName: "Financial Analyst", action: "assigned", timestamp: "2024-03-15T09:00:00Z", performedBy: "David Park", reason: "Standard role for financial team members" },
  ],
  u2: [
    { id: "rh3", roleId: "r7", roleName: "Report Viewer", action: "assigned", timestamp: "2024-06-01T14:00:00Z", performedBy: "Lisa Wong", reason: "Engineering team standard access" },
  ],
  u3: [
    { id: "rh4", roleId: "r4", roleName: "HR Business Partner", action: "assigned", timestamp: "2024-04-01T11:00:00Z", performedBy: "Tom Bradley", reason: "HR team standard role" },
  ],
  u4: [
    { id: "rh5", roleId: "r9", roleName: "Quarterly Auditor", action: "assigned", timestamp: "2025-12-01T08:00:00Z", performedBy: "Diana Torres", reason: "Cross-department quarterly audit" },
    { id: "rh6", roleId: "r8", roleName: "Operations Lead", action: "assigned", timestamp: "2024-05-15T10:00:00Z", performedBy: "Sarah Chen", reason: "Operations management role" },
  ],
  u5: [
    { id: "rh7", roleId: "r2", roleName: "Finance Manager", action: "assigned", timestamp: "2024-02-01T09:00:00Z", performedBy: "David Park", reason: "Financial controller requires full finance access" },
  ],
  u6: [
    { id: "rh8", roleId: "r6", roleName: "System Administrator", action: "removed", timestamp: "2026-02-05T16:00:00Z", performedBy: "Lisa Wong", reason: "Employee separation" },
    { id: "rh9", roleId: "r6", roleName: "System Administrator", action: "assigned", timestamp: "2024-03-10T09:00:00Z", performedBy: "Lisa Wong", reason: "DevOps team lead" },
  ],
  u7: [
    { id: "rh10", roleId: "r5", roleName: "Compliance Officer", action: "assigned", timestamp: "2024-03-01T10:00:00Z", performedBy: "Michael Scott", reason: "Compliance team standard role" },
  ],
  u9: [
    { id: "rh11", roleId: "r6", roleName: "System Administrator", action: "assigned", timestamp: "2024-06-15T11:00:00Z", performedBy: "Lisa Wong", reason: "Security team requires system admin access" },
  ],
  u10: [
    { id: "rh12", roleId: "r8", roleName: "Operations Lead", action: "assigned", timestamp: "2024-08-01T09:00:00Z", performedBy: "James Wilson", reason: "Supply chain lead role" },
  ],
}

export const DASHBOARD_STATS: DashboardStats = {
  totalUsers: 10247,
  totalUsersChange: "+12 this week",
  activeRoles: 24,
  pendingConflicts: 5,
  changesToday: 8,
}

export const RECENT_ACTIVITY: RecentActivityItem[] = [
  { id: "ra1", type: "role_assigned", actor: "David Park", action: "assigned Budget Reviewer to", target: "Sarah Chen", timestamp: "2026-02-06T08:45:00Z", badge: "Role Assigned" },
  { id: "ra2", type: "conflict_resolved", actor: "Michael Scott", action: "resolved conflict for", target: "James Wilson", timestamp: "2026-02-05T16:20:00Z", badge: "Conflict Resolved" },
  { id: "ra3", type: "role_revoked", actor: "Lisa Wong", action: "revoked System Administrator from", target: "Robert Kim", timestamp: "2026-02-05T14:00:00Z", badge: "Role Removed" },
  { id: "ra4", type: "user_synced", actor: "System", action: "completed AD sync:", target: "2,847 users", timestamp: "2026-02-05T10:30:00Z", badge: "System Event" },
  { id: "ra5", type: "permission_changed", actor: "Diana Torres", action: "updated permissions for", target: "Compliance Officer role", timestamp: "2026-02-04T15:45:00Z", badge: "Permission Changed" },
  { id: "ra6", type: "policy_updated", actor: "Michael Scott", action: "updated", target: "SoD Policy #4", timestamp: "2026-02-04T11:00:00Z", badge: "Policy Updated" },
  { id: "ra7", type: "role_assigned", actor: "Tom Bradley", action: "assigned HR Business Partner to", target: "Emily Rodriguez", timestamp: "2026-02-03T09:15:00Z", badge: "Role Assigned" },
  { id: "ra8", type: "role_assigned", actor: "James Wilson", action: "assigned Operations Lead to", target: "Carlos Mendoza", timestamp: "2026-02-02T13:30:00Z", badge: "Role Assigned" },
  { id: "ra9", type: "role_assigned", actor: "Sarah Chen", action: "assigned Financial Analyst to", target: "Kevin O'Brien", timestamp: "2026-02-01T10:00:00Z", badge: "Role Assigned" },
  { id: "ra10", type: "conflict_resolved", actor: "Diana Torres", action: "resolved SoD violation for", target: "Aisha Patel", timestamp: "2026-01-31T14:00:00Z", badge: "Conflict Resolved" },
]

export const TOP_ROLES_BY_USAGE = [
  { roleId: "r7", roleName: "Report Viewer", userCount: 89, percentage: 87 },
  { roleId: "r1", roleName: "Financial Analyst", userCount: 34, percentage: 33 },
  { roleId: "r8", roleName: "Operations Lead", userCount: 15, percentage: 15 },
  { roleId: "r4", roleName: "HR Business Partner", userCount: 12, percentage: 12 },
  { roleId: "r10", roleName: "Budget Reviewer", userCount: 12, percentage: 12 },
]

export const EXPIRING_ROLES = [
  { userId: "u4", userName: "James Wilson", roleId: "r9", roleName: "Quarterly Auditor", assignedDate: "2025-12-01", expiryDate: "2026-03-01", daysRemaining: 23, assignedBy: "Diana Torres" },
  { userId: "u1", userName: "Sarah Chen", roleId: "r10", roleName: "Budget Reviewer", assignedDate: "2026-01-15", expiryDate: "2026-03-31", daysRemaining: 53, assignedBy: "David Park" },
]

export const OVER_PRIVILEGED_USERS = [
  { userId: "u5", userName: "Aisha Patel", department: "Finance", rolesCount: 1, riskScore: 85, excessPermissions: 3 },
  { userId: "u9", userName: "Mei Lin", department: "Engineering", rolesCount: 1, riskScore: 82, excessPermissions: 2 },
]

// ============================================================
// Additional Helper Functions
// ============================================================

export function getDashboardStats(): DashboardStats {
  return DASHBOARD_STATS
}

export function getRecentActivity(limit: number = 10): RecentActivityItem[] {
  return RECENT_ACTIVITY.slice(0, limit)
}

export function getRoleHistory(userId: string): RoleHistoryEvent[] {
  return USER_ROLE_HISTORY[userId] || []
}

export function getApplicationHierarchy(): Application[] {
  return APPLICATIONS
}

export function getExpiringRoles(daysAhead: number = 30) {
  const now = new Date()
  const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000)
  return EXPIRING_ROLES.filter(er => {
    const expiryDate = new Date(er.expiryDate)
    return expiryDate <= futureDate && expiryDate >= now
  })
}

export function getOverPrivilegedUsers() {
  return OVER_PRIVILEGED_USERS
}

export function getTopRolesByUsage(limit: number = 5) {
  return TOP_ROLES_BY_USAGE.slice(0, limit)
}
