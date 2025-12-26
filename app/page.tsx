import { fetchArticles } from '@/lib/feishu';
import ArticleFeed from '@/components/ArticleFeed';
import Link from 'next/link';

export default async function Home() {
  const articles = await fetchArticles();

  return (
    <main className="min-h-screen bg-[#F5F5F7]">
      {/* Global Header - Apple Style Glass */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#F5F5F7]/80 backdrop-blur-md border-b border-[#0000000d] transition-all duration-300">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-12 h-[48px] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-5 h-5 bg-[#1d1d1f] rounded text-white flex items-center justify-center text-[10px] font-bold">N</div>
            <span className="font-semibold text-[13px] tracking-wide text-[#1d1d1f] group-hover:text-[#06c] transition-colors">NoiseReduction</span>
          </Link>

          <div className="flex gap-8 text-[12px] font-medium text-[#1d1d1f]/80">
            <Link href="/" className="hover:text-[#06c] transition-colors">Curated</Link>
            <Link href="/favorites" className="hover:text-[#06c] transition-colors">Favorites</Link>
          </div>
        </div>
      </div>

      <div className="pt-[48px]"> {/* Padding for fixed header */}
        <ArticleFeed articles={articles} />
      </div>
    </main>
  );
}
