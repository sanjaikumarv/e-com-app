import type { NavigationItem } from "@/src/types";

export const ROLE_CODES = {
  CUSTOMER: "CUSTOMER",
  SELLER: "SELLER",
  SELLER_STAFF: "SELLER_STAFF",
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type RoleCode = (typeof ROLE_CODES)[keyof typeof ROLE_CODES];

export const ROLE_PRIORITY: readonly RoleCode[] = [
  ROLE_CODES.SUPER_ADMIN,
  ROLE_CODES.ADMIN,
  ROLE_CODES.SELLER,
  ROLE_CODES.SELLER_STAFF,
  ROLE_CODES.CUSTOMER,
];

export const APP_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  REGISTER_CUSTOMER: "/register/customer",
  REGISTER_SELLER: "/register/seller",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
} as const;

export const BASE_ROUTES = {
  ROOT: APP_ROUTES.HOME,
  LOGIN: APP_ROUTES.LOGIN,
  REGISTER: APP_ROUTES.REGISTER,
  REGISTER_CUSTOMER: APP_ROUTES.REGISTER_CUSTOMER,
  REGISTER_SELLER: APP_ROUTES.REGISTER_SELLER,
  FORGOT_PASSWORD: APP_ROUTES.FORGOT_PASSWORD,
  RESET_PASSWORD: APP_ROUTES.RESET_PASSWORD,
} as const;

export const USER_ROLE_REDIRECT: Record<RoleCode, string> = {
  [ROLE_CODES.CUSTOMER]: "/customer",
  [ROLE_CODES.SELLER]: "/seller",
  [ROLE_CODES.SELLER_STAFF]: "/seller-staff",
  [ROLE_CODES.ADMIN]: "/admin",
  [ROLE_CODES.SUPER_ADMIN]: "/super-admin",
};

const CUSTOMER_ROUTES = {
  DASHBOARD: "/customer/dashboard",
  ACTIVE_SESSIONS: "/customer/sessions",
  MY_PROFILE: "/customer/profile",
};

const SELLER_ROUTES = {
  DASHBOARD: "/seller/dashboard",
  PRODUCTS: "/seller/products",
  STAFF: "/seller/staff",
  ACTIVE_SESSIONS: "/seller/sessions",
  MY_PROFILE: "/seller/profile",
};

const SELLER_STAFF_ROUTES = {
  DASHBOARD: "/seller-staff/dashboard",
  ACTIVE_SESSIONS: "/seller-staff/sessions",
  MY_PROFILE: "/seller-staff/profile",
};

const ADMIN_ROUTES = {
  DASHBOARD: "/admin/dashboard",
  PRODUCTS: "/admin/products",
  USERS: "/admin/users",
  RBAC: "/admin/rbac",
  SESSIONS: "/admin/sessions",
  PROFILE: "/admin/profile",
};

const SUPER_ADMIN_ROUTES = {
  DASHBOARD: "/super-admin/dashboard",
  USERS: "/super-admin/users",
  RBAC: "/super-admin/rbac",
  SESSIONS: "/super-admin/sessions",
  PROFILE: "/super-admin/profile",
};

export const LOGIN_REDIRECT_ROUTES: Record<RoleCode, string> = {
  [ROLE_CODES.CUSTOMER]: CUSTOMER_ROUTES.DASHBOARD,
  [ROLE_CODES.SELLER]: SELLER_ROUTES.DASHBOARD,
  [ROLE_CODES.SELLER_STAFF]: SELLER_STAFF_ROUTES.DASHBOARD,
  [ROLE_CODES.ADMIN]: ADMIN_ROUTES.DASHBOARD,
  [ROLE_CODES.SUPER_ADMIN]: SUPER_ADMIN_ROUTES.DASHBOARD,
};

export const DEFAULT_ROUTES: readonly string[] = [
  BASE_ROUTES.ROOT,
  BASE_ROUTES.LOGIN,
  BASE_ROUTES.REGISTER,
  BASE_ROUTES.REGISTER_CUSTOMER,
  BASE_ROUTES.REGISTER_SELLER,
  BASE_ROUTES.FORGOT_PASSWORD,
  BASE_ROUTES.RESET_PASSWORD,
];

export const NAVIGATION_OPTIONS: Record<RoleCode, NavigationItem[]> = {
  [ROLE_CODES.CUSTOMER]: [
    { label: "Dashboard", href: CUSTOMER_ROUTES.DASHBOARD, icon: "dashboard" },
    {
      label: "Active Sessions",
      href: CUSTOMER_ROUTES.ACTIVE_SESSIONS,
      icon: "sessions",
    },
    { label: "My Profile", href: CUSTOMER_ROUTES.MY_PROFILE, icon: "profile" },
  ],
  [ROLE_CODES.SELLER]: [
    { label: "Dashboard", href: SELLER_ROUTES.DASHBOARD, icon: "dashboard" },
    { label: "Products", href: SELLER_ROUTES.PRODUCTS, icon: "dashboard" },
    { label: "Staff", href: SELLER_ROUTES.STAFF, icon: "staff" },
    {
      label: "Active Sessions",
      href: SELLER_ROUTES.ACTIVE_SESSIONS,
      icon: "sessions",
    },
    { label: "My Profile", href: SELLER_ROUTES.MY_PROFILE, icon: "profile" },
  ],
  [ROLE_CODES.SELLER_STAFF]: [
    {
      label: "Dashboard",
      href: SELLER_STAFF_ROUTES.DASHBOARD,
      icon: "dashboard",
    },
    {
      label: "Active Sessions",
      href: SELLER_STAFF_ROUTES.ACTIVE_SESSIONS,
      icon: "sessions",
    },
    {
      label: "My Profile",
      href: SELLER_STAFF_ROUTES.MY_PROFILE,
      icon: "profile",
    },
  ],
  [ROLE_CODES.ADMIN]: [
    { label: "Dashboard", href: ADMIN_ROUTES.DASHBOARD, icon: "dashboard" },
    { label: "Products", href: ADMIN_ROUTES.PRODUCTS, icon: "dashboard" },
    { label: "Users", href: ADMIN_ROUTES.USERS, icon: "users" },
    { label: "Roles & Permissions", href: ADMIN_ROUTES.RBAC, icon: "rbac" },
    { label: "Active Sessions", href: ADMIN_ROUTES.SESSIONS, icon: "sessions" },
    { label: "My Profile", href: "/admin/profile", icon: "profile" },
  ],
  [ROLE_CODES.SUPER_ADMIN]: [
    {
      label: "Dashboard",
      href: SUPER_ADMIN_ROUTES.DASHBOARD,
      icon: "dashboard",
    },
    { label: "Users", href: SUPER_ADMIN_ROUTES.USERS, icon: "users" },
    {
      label: "Roles & Permissions",
      href: SUPER_ADMIN_ROUTES.RBAC,
      icon: "rbac",
    },
    {
      label: "Active Sessions",
      href: SUPER_ADMIN_ROUTES.SESSIONS,
      icon: "sessions",
    },
    {
      label: "My Profile",
      href: SUPER_ADMIN_ROUTES.PROFILE,
      icon: "profile",
    },
  ],
};
