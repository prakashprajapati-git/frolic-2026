import HeroSection from '../components/home/HeroSection';
import WhyFrolic from '../components/home/WhyFrolic';
import ArenaStats from '../components/home/ArenaStats';
import LiveStandingsPreview from '../components/home/LiveStandingsPreview';
import GalleryPreview from '../components/home/GalleryPreview';
import PostersSpread from '../components/home/PostersSpread';
import FaqSection from '../components/home/FaqSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <WhyFrolic />
      <ArenaStats />
      <LiveStandingsPreview />
      <GalleryPreview />
      <PostersSpread />
      <FaqSection />
    </>
  );
}
