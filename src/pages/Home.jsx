import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../components/home/HeroSection';
import WhyFrolic from '../components/home/WhyFrolic';
import ArenaStats from '../components/home/ArenaStats';
import GalleryPreview from '../components/home/GalleryPreview';
import PostersSpread from '../components/home/PostersSpread';
import FaqSection from '../components/home/FaqSection';

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const targetId = hash.slice(1);
    const timer = setTimeout(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#000]">
      <HeroSection />
      <WhyFrolic />
      <ArenaStats />
      <GalleryPreview />
      <PostersSpread />
      <FaqSection />
    </main>
  );
}