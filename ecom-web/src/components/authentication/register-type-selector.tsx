import Link from 'next/link';
import { Card } from '@/src/components/common';
import {
  ArrowRightIcon,
  ShoppingBagIcon,
  UserIcon,
} from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';
import AuthHeader from './auth-header';

const ACCOUNT_OPTIONS = [
  {
    href: APP_ROUTES.REGISTER_CUSTOMER,
    title: 'Customer Account',
    description:
      'Browse products from verified stores, place orders, track deliveries, and manage addresses.',
    cta: 'Register as customer',
    icon: UserIcon,
  },
  {
    href: APP_ROUTES.REGISTER_SELLER,
    title: 'Seller Account',
    description:
      'Launch your store, manage products and inventory, fulfill orders, and invite store staff.',
    cta: 'Register as seller',
    icon: ShoppingBagIcon,
  },
];

export default function RegisterTypeSelector() {
  return (
    <Card className="w-full max-w-2xl">
      <AuthHeader
        title="Get started"
        subtitle="Choose the type of account you would like to create"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ACCOUNT_OPTIONS.map(function renderOption(option) {
          const IconComponent = option.icon;
          return (
            <Link
              key={option.href}
              href={option.href}
              className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-5 transition-all hover:border-zinc-900 hover:bg-white hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-400 dark:hover:bg-zinc-900"
            >
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                  <IconComponent width={20} height={20} />
                </div>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {option.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {option.description}
                </p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                <span>{option.cta}</span>
                <ArrowRightIcon
                  width={15}
                  height={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          );
        })}
      </div>

      <p className="mt-6 border-t border-zinc-100 pt-4 text-center text-sm text-zinc-500 dark:border-zinc-800">
        Already have an account?{' '}
        <Link
          href={APP_ROUTES.LOGIN}
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Sign in
        </Link>
      </p>
    </Card>
  );
}
