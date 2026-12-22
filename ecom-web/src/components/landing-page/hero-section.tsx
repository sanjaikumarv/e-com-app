import Link from 'next/link';
import {
  ArrowRightIcon,
  CheckIcon,
  ShieldIcon,
} from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';

const HIGHLIGHTS = [
  'Verified sellers & genuine products',
  'Fast doorstep delivery tracking',
  'Secure session-protected checkout',
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-24">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <ShieldIcon width={14} height={14} />
            <span>Modern Multi-Vendor Marketplace</span>
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-100">
            Shop smarter.
            <br />
            Sell faster.
            <br />
            All in one place.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            Discover curated electronics, fashion, and home essentials from
            trusted stores — backed by fast checkout, order tracking, and
            role-based store management for sellers and staff.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={APP_ROUTES.REGISTER_CUSTOMER}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              <span>Create customer account</span>
              <ArrowRightIcon width={16} height={16} />
            </Link>
            <Link
              href={APP_ROUTES.REGISTER_SELLER}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Start selling today
            </Link>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-sm text-zinc-600 dark:text-zinc-400">
            {HIGHLIGHTS.map(function renderHighlight(item) {
              return (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckIcon
                    width={15}
                    height={15}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                  <span>{item}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <p className="text-xs font-medium text-zinc-500">
                  Active Stores
                </p>
                <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                  2,400+
                </p>
                <p className="mt-1 text-xs text-emerald-600">
                  Verified merchants
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <p className="text-xs font-medium text-zinc-500">Products</p>
                <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
                  85K+
                </p>
                <p className="mt-1 text-xs text-zinc-500">Ready to ship</p>
              </div>
              <div className="col-span-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <p className="text-xs font-medium text-zinc-500">
                  Platform Security
                </p>
                <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Session-Based RBAC Protection
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  Dedicated dashboards for customers, sellers, store staff, and
                  administrators with remote device session control.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
