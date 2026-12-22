import Link from 'next/link';
import { ArrowRightIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';

export default function SellerBanner() {
  return (
    <section
      id="sellers"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
    >
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-zinc-900 p-8 text-white sm:p-10 lg:flex-row lg:items-center dark:bg-zinc-100 dark:text-zinc-900">
        <div className="max-w-xl space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Ready to launch your online store?
          </h2>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base dark:text-zinc-600">
            Register as a seller to manage your catalog, invite store staff with
            dedicated dashboards, and fulfill customer orders from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={APP_ROUTES.REGISTER_SELLER}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800"
          >
            <span>Open a seller account</span>
            <ArrowRightIcon width={16} height={16} />
          </Link>
          <Link
            href={APP_ROUTES.LOGIN}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-700 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-300 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
