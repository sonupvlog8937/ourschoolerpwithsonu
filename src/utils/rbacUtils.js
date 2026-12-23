// Reusable frontend RBAC permission & route utilities

const ROUTE_MODULE_MAP = [
  { prefix: "/school/dashboard", moduleKey: "dashboards" },
  { prefix: "/school/teacher-dashboard", moduleKey: "dashboards" },
  { prefix: "/school/accountant-dashboard", moduleKey: "dashboards" },
  { prefix: "/school/master", moduleKey: "master_configuration" },
  { prefix: "/school/academics", moduleKey: "academics" },
  { prefix: "/school/class-details", moduleKey: "academics" },
  { prefix: "/school/class", moduleKey: "academics" },
  { prefix: "/school/subject", moduleKey: "academics" },
  { prefix: "/school/communicate", moduleKey: "communicate" },
  { prefix: "/school/notice", moduleKey: "communicate" },
  { prefix: "/school/homework", moduleKey: "communicate" },
  { prefix: "/school/campus-feed", moduleKey: "campus_feed" },
  { prefix: "/school/student-profile", moduleKey: "student_profile" },
  { prefix: "/school/activity", moduleKey: "school_activity" },
  { prefix: "/school/front-office", moduleKey: "school_activity" },
  { prefix: "/school/student-info", moduleKey: "student_info" },
  { prefix: "/school/students", moduleKey: "student_info" },
  { prefix: "/school/attendance-student", moduleKey: "student_info" },
  { prefix: "/school/attendance", moduleKey: "student_info" },
  { prefix: "/school/teachers", moduleKey: "human_resource" },
  { prefix: "/school/assign-period", moduleKey: "timetable" },
  { prefix: "/school/periods", moduleKey: "timetable" },
  { prefix: "/school/leave/apply-staff", moduleKey: "leave" },
  { prefix: "/school/leave/staff", moduleKey: "leave" },
  { prefix: "/school/leave/type", moduleKey: "leave" },
  { prefix: "/school/leave/define-policy", moduleKey: "leave" },
  { prefix: "/school/leave", moduleKey: "student_info" },
  { prefix: "/school/fees", moduleKey: "student_fee" },
  { prefix: "/school/fee-collection", moduleKey: "student_fee" },
  { prefix: "/school/exam", moduleKey: "exam" },
  { prefix: "/school/examinations", moduleKey: "exam" },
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
  // Teacher portal
  { prefix: "/teacher/periods", moduleKey: "timetable" },
  { prefix: "/teacher/attendance", moduleKey: "student_info" },
  { prefix: "/teacher/examinations", moduleKey: "exam" },
  { prefix: "/teacher/notice", moduleKey: "communicate" },
  // Student portal
  { prefix: "/student/student-details", moduleKey: "student_info" },
  { prefix: "/student/periods", moduleKey: "timetable" },
  { prefix: "/student/attendance", moduleKey: "student_info" },
  { prefix: "/student/examinations", moduleKey: "exam" },
  { prefix: "/student/profile", moduleKey: "student_profile" },
  { prefix: "/student/homework", moduleKey: "communicate" },
  { prefix: "/student/study-materials", moduleKey: "academic_content" },
  { prefix: "/student/notice", moduleKey: "communicate" },
  // Parent portal
  { prefix: "/parent/details", moduleKey: "student_info" },
  { prefix: "/parent/children", moduleKey: "student_info" },
  { prefix: "/parent/attendance", moduleKey: "student_info" },
  { prefix: "/parent/homework", moduleKey: "communicate" },
  { prefix: "/parent/exams", moduleKey: "exam" },
  { prefix: "/parent/fees", moduleKey: "student_fee" },
  { prefix: "/parent/notice", moduleKey: "communicate" },
  // Accountant portal
  { prefix: "/accountant/fees", moduleKey: "student_fee" },
  { prefix: "/accountant/income", moduleKey: "accounts" },
  { prefix: "/accountant/expenses", moduleKey: "accounts" },
  { prefix: "/accountant/notice", moduleKey: "communicate" },
  // Librarian portal
  { prefix: "/librarian/books", moduleKey: "library" },
  { prefix: "/librarian/issue", moduleKey: "library" },
  { prefix: "/librarian/notice", moduleKey: "communicate" },
  // Receptionist portal
  { prefix: "/receptionist/admission-enquiry", moduleKey: "school_activity" },
  { prefix: "/receptionist/visitor-book", moduleKey: "school_activity" },
  { prefix: "/receptionist/complaint", moduleKey: "school_activity" },
  { prefix: "/receptionist/notice", moduleKey: "communicate" },
  // Vice Admin portal
  { prefix: "/vice-admin/students", moduleKey: "student_info" },
  { prefix: "/vice-admin/teachers", moduleKey: "human_resource" },
  { prefix: "/vice-admin/classes", moduleKey: "academics" },
  { prefix: "/vice-admin/subjects", moduleKey: "academics" },
  { prefix: "/vice-admin/attendance", moduleKey: "student_info" },
  { prefix: "/vice-admin/exams", moduleKey: "exam" },
  { prefix: "/vice-admin/notice", moduleKey: "communicate" },
  { prefix: "/vice-admin/reports", moduleKey: "report" },
];

export function hasPermission(myPermissions, targetKey, action = "view") {
  if (!myPermissions) return false;
  if (myPermissions.isSuperAdmin) return true;
  if (myPermissions.permissions?.[targetKey]?.[action]) return true;
  if (myPermissions.moduleActions?.[targetKey]?.[action]) return true;
  return false;
}

const hasSubmoduleViewPermission = (myPermissions, submoduleKey) => {
  const submodulePermissions = myPermissions.permissions?.[submoduleKey];
  return Boolean(submodulePermissions?.view);
};

const ALWAYS_ALLOWED_ROUTES = new Set([
  "/school/myprofile",
  "/school/profile",
  "/teacher/details",
  "/student/myprofile",
  "/student/student-details",
  "/student/profile",
  "/parent/details",
  "/accountant/details",
  "/librarian/details",
  "/receptionist/details",
  "/vice-admin/profile",
]);

const PORTAL_HOME_ROUTES = new Set([
  "/school",
  "/teacher",
  "/student",
  "/student/dashboard",
  "/parent",
  "/parent/dashboard",
  "/accountant",
  "/librarian",
  "/receptionist",
  "/vice-admin",
  "/vice-admin/dashboard",
]);

export function canAccessRoute(myPermissions, pathname = "", catalog = []) {
  const normalizedPath = String(pathname || "").replace(/\/+$/, "") || "/";
  if (!myPermissions) return false;
  if (myPermissions.isSuperAdmin) return true;
  if (
    normalizedPath === "/school/students/online-admission" ||
    normalizedPath.startsWith("/school/students/online-admission/")
  ) {
    return false;
  }
  if (PORTAL_HOME_ROUTES.has(normalizedPath)) {
    const hasViewPermission =
      Object.values(myPermissions.permissions || {}).some((actions) => Boolean(actions?.view)) ||
      Object.values(myPermissions.moduleActions || {}).some((actions) => Boolean(actions?.view));
    return hasViewPermission;
  }
  if (!normalizedPath || ALWAYS_ALLOWED_ROUTES.has(normalizedPath)) {
    return true;
  }

  // Exact submodule route match first, then longest matching route prefix
  let bestPrefixMatch = null;
  for (const mod of catalog) {
    for (const sub of mod.submodules || []) {
      const subRoute = String(sub.route || "").replace(/\/+$/, "");
      if (!subRoute) continue;
      if (normalizedPath === subRoute) {
        return hasSubmoduleViewPermission(myPermissions, sub.key);
      }
      if (normalizedPath.startsWith(`${subRoute}/`)) {
        if (!bestPrefixMatch || subRoute.length > bestPrefixMatch.routeLen) {
          bestPrefixMatch = { key: sub.key, routeLen: subRoute.length };
        }
      }
    }
  }
  if (bestPrefixMatch) {
    return hasSubmoduleViewPermission(myPermissions, bestPrefixMatch.key);
  }

  // Prefix-based module fallback
  for (const rule of ROUTE_MODULE_MAP) {
    if (normalizedPath === rule.prefix || normalizedPath.startsWith(`${rule.prefix}/`)) {
      return Boolean(myPermissions.moduleActions?.[rule.moduleKey]?.view);
    }
  }

  return false;
}

export function filterNavItemsByPermissions(navItems, myPermissions, catalog = []) {
  if (myPermissions?.isSuperAdmin) {
    return navItems;
  }
  if (!myPermissions) {
    return navItems.filter((item) => item.link === "/logout");
  }

  // Build route -> submoduleKey lookup
  const routeToSubmodule = new Map();
  for (const mod of catalog) {
    for (const sub of mod.submodules || []) {
      routeToSubmodule.set(sub.route, { key: sub.key, moduleKey: mod.moduleKey });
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
        const submodule = routeToSubmodule.get(child.link);
        if (submodule) {
          return hasSubmoduleViewPermission(myPermissions, submodule.key);
        }
        return canAccessRoute(myPermissions, child.link, catalog);
      });

      if (visibleChildren.length === 0) return null;
      return { ...item, children: visibleChildren };
    })
    .filter(Boolean);
}

/**
 * Returns additional RBAC modules granted to the current user's role
 * that are not already covered by `excludeModuleKeys` (for standalone portals).
 */
export function getDynamicPortalModules(myPermissions, catalog = [], excludeModuleKeys = []) {
  if (!myPermissions || !Array.isArray(catalog) || catalog.length === 0) return [];
  const excluded = new Set(excludeModuleKeys);
  const result = [];

  for (const mod of catalog) {
    if (excluded.has(mod.moduleKey)) continue;
    const subs = (mod.submodules || []).filter((sub) =>
      myPermissions.isSuperAdmin ? true : Boolean(myPermissions.permissions?.[sub.key]?.view)
    );
    const moduleAllowed = myPermissions.isSuperAdmin || Boolean(myPermissions.moduleActions?.[mod.moduleKey]?.view);
    if (subs.length > 0) {
      result.push({
        moduleKey: mod.moduleKey,
        label: mod.moduleName,
        link: subs[0].route,
      });
    } else if (moduleAllowed && mod.submodules?.[0]?.route) {
      result.push({
        moduleKey: mod.moduleKey,
        label: mod.moduleName,
        link: mod.submodules[0].route,
      });
    }
  }

  return result;
}
