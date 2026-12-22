import {
  CreditCardIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
} from '@/src/components/common/icons';

const FEATURES = [
  {
    title: 'Fast & Reliable Delivery',
    description:
      'Real-time order updates and smooth fulfillment from verified local and national stores.',
    icon: TruckIcon,
  },
  {
    title: 'Secure Payments',
    description:
      'Encrypted checkout flows designed to keep every transaction safe and transparent.',
    icon: CreditCardIcon,
  },
  {
    title: 'Multi-Device Security',
    description:
      'In-memory token rotation with HttpOnly cookies and one-click remote device logout.',
    icon: ShieldIcon,
  },
  {
    title: 'Team & Staff Access',
    description:
      'Sellers can create store staff accounts with tightly scoped inventory and order access.',
    icon: UserIcon,
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Why ShopSphere
        </p>
        <h2 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Built for shoppers and growing sellers
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(function renderFeature(feature) {
          const IconComponent = feature.icon;
          return (
            <div
              key={feature.title}
              className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                <IconComponent width={18} height={18} />
              </div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
