'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

export function CtaFooter() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [videoReady, setVideoReady] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = email.trim()
      ? `/signup?email=${encodeURIComponent(email.trim())}`
      : '/signup';
    router.push(target);
  }

  return (
    <section className="bg-[#000000] text-white pt-16 pb-12 px-6">
      <div className="max-w-[1200px] mx-auto">
        {/* Framed Coral-Bordered Smoke CTA Card */}
        <div
          className="relative overflow-hidden rounded-[20px] p-[1px]"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,96,32,0.67) 0%, rgba(240,96,90,0.29) 100%)',
          }}
        >
          <div
            className="relative overflow-hidden rounded-[19px] bg-[#000000] px-6 py-16 md:py-20 flex flex-col items-center text-center"
            style={{
              backgroundImage:
                'url("https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/03c58212-3a59-4c80-b19d-30d05a174563.webp")',
              backgroundSize: 'cover',
              backgroundPosition: 'right bottom',
            }}
          >
            {/* Looping Coral/Crimson Smoke Video */}
            <video
              className={`absolute inset-0 w-full h-full object-cover object-right-bottom pointer-events-none transition-opacity duration-700 motion-reduce:hidden ${
                videoReady ? 'opacity-80' : 'opacity-0'
              }`}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              onLoadedData={() => setVideoReady(true)}
              src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/f6f4ec49-d5dd-4893-8eb4-fa0f932aceaf.mp4"
            />

            <div className="relative z-10 max-w-[540px] mx-auto">
              <h2 className="font-display text-[32px] md:text-[36px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                Get your VoxQualify Account
              </h2>
              <p className="mt-3 text-[15px] leading-[1.55] text-white/80">
                Join 200+ B2B teams automating inbound lead qualification
                <br className="hidden sm:inline" /> and calendar booking with
                live voice AI.
              </p>

              {/* Pill Waitlist / Signup Form */}
              <form
                onSubmit={handleSubmit}
                className="mt-7 mx-auto max-w-[460px] flex items-center rounded-[999px] bg-black/90 border border-white/15 hover:border-white/35 focus-within:border-white/50 p-1.5 transition-colors"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email to get started"
                  className="flex-1 bg-transparent px-4 py-2 text-[13px] text-white placeholder:text-[#808081] focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-[999px] px-5 py-2.5 text-[13px] font-semibold text-white transition-all hover:-translate-y-[1px] cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(90deg, #ff8a73 0%, #ff6020 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3)',
                  }}
                >
                  Get Free Access
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Minimal 2-Column Footer */}
        <footer className="mt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10">
            <div className="md:col-span-7">
              <Link href="/">
                <Logo variant="dark" size="sm" />
              </Link>
              <p className="mt-4 text-[13px] leading-[1.65] text-white/65 max-w-[420px]">
                Qualify inbound buyers 24/7 with natural voice AI. Answer
                product questions from your knowledge base, extract budget and
                timeline, and book meetings directly onto your calendar.
              </p>
            </div>

            <div className="md:col-span-5 md:text-right space-y-2 text-[13px]">
              <div className="font-semibold text-white">Platform</div>
              <div className="flex flex-col md:items-end gap-1.5 text-white/70">
                <Link href="/dashboard" className="hover:underline">
                  Dashboard
                </Link>
                <Link href="/dashboard/transcripts" className="hover:underline">
                  Call Transcripts
                </Link>
                <Link href="/signup" className="hover:underline">
                  Create Workspace
                </Link>
                <Link href="/login" className="hover:underline">
                  Sign in
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-white/55">
            <span>Copyright © VoxQualify. 2026. All Rights Reserved.</span>
            <span>Built for high-velocity B2B sales teams.</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
