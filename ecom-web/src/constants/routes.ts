import type { NavigationItem } from '@/src/types';

export const ROLE_CODES = {
  CUSTOMER: 'CUSTOMER',
  SELLER: 'SELLER',
  SELLER_STAFF: 'SELLER_STAFF',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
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
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  REGISTER_CUSTOMER: '/register/customer',
  REGISTER_SELLER: '/register/seller',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  CUSTOMER_DASHBOARD: '/customer/dashboard',
  SELLER_DASHBOARD: '/seller/dashboard',
  SELLER_STAFF_DASHBOARD: '/seller-staff/dashboard',
  ADMIN_DASHBOARD: '/admin/dashboard',
  SUPER_ADMIN_DASHBOARD: '/super-admin/dashboard',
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
  [ROLE_CODES.CUSTOMER]: '/customer',
  [ROLE_CODES.SELLER]: '/seller',
  [ROLE_CODES.SELLER_STAFF]: '/seller-staff',
  [ROLE_CODES.ADMIN]: '/admin',
  [ROLE_CODES.SUPER_ADMIN]: '/super-admin',
};

export const LOGIN_REDIRECT_ROUTES: Record<RoleCode, string> = {
  [ROLE_CODES.CUSTOMER]: APP_ROUTES.CUSTOMER_DASHBOARD,
  [ROLE_CODES.SELLER]: APP_ROUTES.SELLER_DASHBOARD,
  [ROLE_CODES.SELLER_STAFF]: APP_ROUTES.SELLER_STAFF_DASHBOARD,
  [ROLE_CODES.ADMIN]: APP_ROUTES.ADMIN_DASHBOARD,
  [ROLE_CODES.SUPER_ADMIN]: APP_ROUTES.SUPER_ADMIN_DASHBOARD,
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
    { label: 'Dashboard', href: '/customer/dashboard', icon: 'dashboard' },
    { label: 'Active Sessions', href: '/customer/sessions', icon: 'sessions' },
    { label: 'My Profile', href: '/customer/profile', icon: 'profile' },
  ],
  [ROLE_CODES.SELLER]: [
    { label: 'Dashboard', href: '/seller/dashboard', icon: 'dashboard' },
    { label: 'Staff', href: '/seller/staff', icon: 'staff' },
    { label: 'Active Sessions', href: '/seller/sessions', icon: 'sessions' },
    { label: 'My Profile', href: '/seller/profile', icon: 'profile' },
  ],
  [ROLE_CODES.SELLER_STAFF]: [
    {
      label: 'Dashboard',
      href: '/seller-staff/dashboard',
      icon: 'dashboard',
    },
    {
      label: 'Active Sessions',
      href: '/seller-staff/sessions',
      icon: 'sessions',
    },
    { label: 'My Profile', href: '/seller-staff/profile', icon: 'profile' },
  ],
  [ROLE_CODES.ADMIN]: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: 'dashboard' },
    { label: 'Users', href: '/admin/users', icon: 'users' },
    { label: 'Roles & Permissions', href: '/admin/rbac', icon: 'rbac' },
    { label: 'Active Sessions', href: '/admin/sessions', icon: 'sessions' },
    { label: 'My Profile', href: '/admin/profile', icon: 'profile' },
  ],
  [ROLE_CODES.SUPER_ADMIN]: [
    {
      label: 'Dashboard',
      href: '/super-admin/dashboard',
      icon: 'dashboard',
    },
    { label: 'Users', href: '/super-admin/users', icon: 'users' },
    { label: 'Roles & Permissions', href: '/super-admin/rbac', icon: 'rbac' },
    {
      label: 'Active Sessions',
      href: '/super-admin/sessions',
      icon: 'sessions',
    },
    { label: 'My Profile', href: '/super-admin/profile', icon: 'profile' },
  ],
};
