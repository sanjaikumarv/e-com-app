export type NavIconKey =
  | 'dashboard'
  | 'staff'
  | 'sessions'
  | 'profile'
  | 'rbac';

export interface NavigationItem {
  label: string;
  href: string;
  icon: NavIconKey;
}
