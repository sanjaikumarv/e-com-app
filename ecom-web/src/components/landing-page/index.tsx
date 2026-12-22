import CategoriesSection from './categories-section';
import FeaturesSection from './features-section';
import HeroSection from './hero-section';
import LandingFooter from './landing-footer';
import LandingNavbar from './landing-navbar';
import SellerBanner from './seller-banner';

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
