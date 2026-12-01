import { motion } from 'motion/react';
import { resolveAppAssetUrl } from '../utils/assetUrl';

interface RoadmapPageProps {
  onNavigate?: (path: string) => void;
}

export function RoadmapPage(_props: RoadmapPageProps) {
  return (
    <section className="pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-3xl border border-[#E6E3EF] dark:border-[#282438] bg-white/80 dark:bg-[#15131E]/80 shadow-[0_24px_60px_-20px_rgba(109,74,255,0.22)]"
        >
          <img
            src={resolveAppAssetUrl('/assets/aistudio/ROADMAP_c21460b4.jpg')}
            alt="DICE 2027 Roadmap"
            loading="eager"
            decoding="async"
            className="w-full h-auto block object-contain"
          />
        </motion.div>
      </div>
    </section>
  );
}
