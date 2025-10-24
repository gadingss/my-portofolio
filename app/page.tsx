'use client';
import Image from "next/image";
import Portfolio from '../components/Portfolio'; // 👈 import komponen Portfolio

export default function Home() {
  return (
    <>
      {/* Portofolio fullscreen */}
      <Portfolio />

      {/* Konten tambahan di bawahnya (tidak mengganggu full screen Portfolio) */}
      <div className="w-full bg-white text-black px-8 py-16 text-center">
        <h2 className="text-3xl font-bold mb-6">Get Started</h2>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <a
            className="rounded-full border border-transparent transition-colors flex items-center justify-center bg-black text-white hover:bg-[#383838] font-medium text-sm sm:text-base h-12 px-6"
            href="https://vercel.com/new"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className="invert"
              src="/vercel.svg"
              alt="Vercel logo"
              width={20}
              height={20}
            />
            <span className="ml-2">Deploy now</span>
          </a>
          <a
            className="rounded-full border border-black transition-colors flex items-center justify-center hover:bg-[#f2f2f2] font-medium text-sm sm:text-base h-12 px-6"
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the Docs
          </a>
        </div>
      </div>
    </>
  );
}
