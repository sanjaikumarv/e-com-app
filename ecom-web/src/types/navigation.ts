export type NavIconKey =
  | 'dashboard'
  | 'users'
  | 'staff'
  | 'sessions'
  | 'profile'
  | 'rbac';

export interface NavigationItem {
  label: string;
  href: string;
  icon: NavIconKey;
}
