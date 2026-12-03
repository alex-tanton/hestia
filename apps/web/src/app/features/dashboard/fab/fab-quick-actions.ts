export interface FabQuickAction {
  id: string;
  label: string;
  icon: string;
  subtitle: string;
  route: string;
}

export const FAB_QUICK_ACTIONS: readonly FabQuickAction[] = [
  {
    id: 'add-item',
    label: 'Add Grocery Item',
    icon: 'shopping_cart',
    subtitle: 'Add to shopping list',
    route: '/lists',
  },
  {
    id: 'log-chore',
    label: 'Log Chore',
    icon: 'task_alt',
    subtitle: 'Record completed chore',
    route: '/chores',
  },
  {
    id: 'plan-meal',
    label: 'Plan a Meal',
    icon: 'restaurant',
    subtitle: 'Add to weekly meal plan',
    route: '/meals',
  },
  {
    id: 'record-bill',
    label: 'Record Bill Payment',
    icon: 'receipt_long',
    subtitle: 'Track household bill',
    route: '/bills',
  },
] as const;
