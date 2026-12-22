import Link from 'next/link';
import { ShoppingBagIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';

export default function LandingFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-200">
          <ShoppingBagIcon width={16} height={16} />
          <span>ShopSphere</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link
            href={APP_ROUTES.LOGIN}
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Sign in
          </Link>
          <Link
            href={APP_ROUTES.REGISTER_CUSTOMER}
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Customer signup
          </Link>
          <Link
            href={APP_ROUTES.REGISTER_SELLER}
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Seller signup
          </Link>
        </div>

        <p className="text-xs text-zinc-400">
          © 2026 ShopSphere. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
