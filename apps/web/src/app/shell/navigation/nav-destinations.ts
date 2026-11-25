import { type IconName } from '../../core/icons/icons';

export interface NavDestination {
  readonly route: string;
  readonly label: string;
  readonly icon: IconName;
  readonly iconFilled: IconName;
  readonly badgeKey?: 'lists' | 'hub';
}

export const NAV_DESTINATIONS: readonly NavDestination[] = [
  {
    route: '/dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    iconFilled: 'dashboard_filled',
  },
  {
    route: '/lists',
    label: 'Lists',
    icon: 'checklist',
    iconFilled: 'checklist_filled',
    badgeKey: 'lists',
  },
  {
    route: '/deals',
    label: 'Deals',
    icon: 'receipt_long',
    iconFilled: 'receipt_long_filled',
  },
  {
    route: '/meals',
    label: 'Meals',
    icon: 'restaurant',
    iconFilled: 'restaurant_filled',
  },
  {
    route: '/hub',
    label: 'Hub',
    icon: 'cleaning_services',
    iconFilled: 'cleaning_services_filled',
    badgeKey: 'hub',
  },
] as const;

export const SETTINGS_DESTINATION: NavDestination = {
  route: '/settings',
  label: 'Settings',
  icon: 'settings',
  iconFilled: 'settings_filled',
};
