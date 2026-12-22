import Link from 'next/link';
import { ChevronRightIcon } from '@/src/components/common/icons';
import { APP_ROUTES } from '@/src/constants';

const CATEGORIES = [
  {
    name: 'Electronics & Gadgets',
    count: '18,200+ items',
    summary: 'Phones, laptops, audio gear, and everyday accessories.',
  },
  {
    name: 'Fashion & Apparel',
    count: '31,500+ items',
    summary: 'Seasonal wear, footwear, and independent boutique labels.',
  },
  {
    name: 'Home & Kitchen',
    count: '14,800+ items',
    summary: 'Smart appliances, cookware, lighting, and decor essentials.',
  },
  {
    name: 'Beauty & Personal Care',
    count: '9,400+ items',
    summary: 'Skincare, grooming, wellness, and daily care favorites.',
  },
  {
    name: 'Sports & Outdoors',
    count: '6,900+ items',
    summary: 'Fitness equipment, activewear, and weekend adventure gear.',
  },
  {
    name: 'Books & Stationery',
    count: '4,200+ items',
    summary: 'Bestsellers, study tools, journals, and office supplies.',
  },
];

export default function CategoriesSection() {
  return (
    <section
      id="categories"
      className="border-y border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Explore
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Popular categories
            </h2>
          </div>
          <Link
            href={APP_ROUTES.REGISTER}
            className="inline-flex items-center gap-1 text-sm font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            <span>Join to start shopping</span>
            <ChevronRightIcon width={16} height={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map(function renderCategory(category) {
            return (
              <Link
                key={category.name}
                href={APP_ROUTES.REGISTER}
                className="group rounded-xl border border-zinc-200 bg-zinc-50 p-5 transition-colors hover:border-zinc-400 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {category.name}
                  </h3>
                  <ChevronRightIcon
                    width={16}
                    height={16}
                    className="shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
                  />
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {category.summary}
                </p>
                <p className="mt-3 text-xs font-medium text-zinc-500">
                  {category.count}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
