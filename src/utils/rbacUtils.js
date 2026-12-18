// Reusable frontend RBAC permission & route utilities

const ROUTE_MODULE_MAP = [
  { prefix: "/school/dashboard", moduleKey: "dashboards" },
  { prefix: "/school/master", moduleKey: "master_configuration" },
  { prefix: "/school/academics", moduleKey: "academics" },
  { prefix: "/school/communicate", moduleKey: "communicate" },
  { prefix: "/school/campus-feed", moduleKey: "campus_feed" },
  { prefix: "/school/student-profile", moduleKey: "student_profile" },
  { prefix: "/school/activity", moduleKey: "school_activity" },
  { prefix: "/school/students", moduleKey: "student_info" },
  { prefix: "/school/attendance", moduleKey: "student_info" },
  { prefix: "/school/leave/apply-staff", moduleKey: "leave" },
  { prefix: "/school/leave/staff", moduleKey: "leave" },
  { prefix: "/school/leave/type", moduleKey: "leave" },
  { prefix: "/school/leave/define-policy", moduleKey: "leave" },
  { prefix: "/school/leave", moduleKey: "student_info" },
  { prefix: "/school/fees", moduleKey: "student_fee" },
  { prefix: "/school/fee-collection", moduleKey: "student_fee" },
  { prefix: "/school/exam", moduleKey: "exam" },
  { prefix: "/school/student-bank", moduleKey: "student_bank" },
  { prefix: "/school/accounts", moduleKey: "accounts" },
  { prefix: "/school/income", moduleKey: "accounts" },
  { prefix: "/school/expenses", moduleKey: "accounts" },
  { prefix: "/school/store", moduleKey: "store_room" },
  { prefix: "/school/hr", moduleKey: "human_resource" },
  { prefix: "/school/inventory", moduleKey: "inventory" },
  { prefix: "/school/curriculum", moduleKey: "curriculum_planning" },
  { prefix: "/school/reports", moduleKey: "report" },
  { prefix: "/school/timetable", moduleKey: "timetable" },
  { prefix: "/school/transport", moduleKey: "transport" },
  { prefix: "/school/hostel", moduleKey: "hostel" },
  { prefix: "/school/library", moduleKey: "library" },
  { prefix: "/school/online-classes", moduleKey: "online_classes" },
  { prefix: "/school/content", moduleKey: "academic_content" },
  { prefix: "/school/study-material", moduleKey: "academic_content" },
  { prefix: "/school/import", moduleKey: "import_export" },
  { prefix: "/school/access", moduleKey: "access_control" },
  { prefix: "/school/parent-accounts", moduleKey: "parent_accounts" },
  { prefix: "/school/website", moduleKey: "website_configuration" },
  { prefix: "/school/behaviour", moduleKey: "behaviour" },
];

export function hasPermission(myPermissions, targetKey, action = "view") {
  if (!myPermissions) return true; // Fallback before permissions finish loading
  if (myPermissions.isSuperAdmin) return true;
  if (myPermissions.permissions?.[targetKey]?.[action]) return true;
  if (myPermissions.moduleActions?.[targetKey]?.[action]) return true;
  return false;
}

export function canAccessRoute(myPermissions, pathname = "", catalog = []) {
  if (!myPermissions) return true;
  if (myPermissions.isSuperAdmin) return true;
  if (
    pathname === "/school/students/online-admission" ||
    pathname.startsWith("/school/students/online-admission/")
  ) {
    return false;
  }
  if (!pathname || pathname === "/school" || pathname === "/school/myprofile" || pathname === "/school/profile") {
    return true;
  }

  // Exact submodule route match first
  for (const mod of catalog) {
    for (const sub of mod.submodules || []) {
      if (pathname === sub.route || pathname.startsWith(`${sub.route}/`)) {
        return Boolean(myPermissions.permissions?.[sub.key]?.view);
      }
    }
  }

  // Prefix-based module fallback
  for (const rule of ROUTE_MODULE_MAP) {
    if (pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)) {
      return Boolean(myPermissions.moduleActions?.[rule.moduleKey]?.view);
    }
  }

  return true;
}

export function filterNavItemsByPermissions(navItems, myPermissions, catalog = []) {
  if (!myPermissions || myPermissions.isSuperAdmin) {
    return navItems;
  }

  // Build route -> submoduleKey lookup
  const routeToKey = new Map();
  for (const mod of catalog) {
    for (const sub of mod.submodules || []) {
      routeToKey.set(sub.route, sub.key);
    }
  }

  return navItems
    .map((item) => {
      if (item.link === "/logout") return item;
      if (!item.children || item.children.length === 0) {
        return canAccessRoute(myPermissions, item.link, catalog) ? item : null;
      }

      const visibleChildren = item.children.filter((child) => {
        if (child.superAdminOnly && !myPermissions?.isSuperAdmin) return false;
        const subKey = routeToKey.get(child.link);
        if (subKey) {
          return Boolean(myPermissions.permissions?.[subKey]?.view);
        }
        return canAccessRoute(myPermissions, child.link, catalog);
      });

      if (visibleChildren.length === 0) return null;
      return { ...item, children: visibleChildren };
    })
    .filter(Boolean);
}
