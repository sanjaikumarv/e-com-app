import Link from 'next/link';
import { ShoppingBagIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';

export default function LandingNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={APP_ROUTES.HOME}
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <ShoppingBagIcon width={18} height={18} />
          </span>
          <span>ShopSphere</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-400">
          <a
            href="#features"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Features
          </a>
          <a
            href="#categories"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Categories
          </a>
          <a
            href="#sellers"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Sell With Us
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href={APP_ROUTES.LOGIN}
            className="inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            Sign in
          </Link>
          <Link
            href={APP_ROUTES.REGISTER}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
