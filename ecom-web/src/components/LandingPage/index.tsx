import CategoriesSection from './CategoriesSection';
import FeaturesSection from './FeaturesSection';
import HeroSection from './HeroSection';
import LandingFooter from './LandingFooter';
import LandingNavbar from './LandingNavbar';
import SellerBanner from './SellerBanner';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <LandingNavbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <CategoriesSection />
        <SellerBanner />
      </main>
      <LandingFooter />
    </div>
  );
}
