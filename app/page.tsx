import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Mic,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { getSessionUser } from '@/lib/auth/session';
import { ProductWalkthrough } from '@/components/landing/ProductWalkthrough';
import { PerformanceCards } from '@/components/landing/PerformanceCards';
import { FaqSection } from '@/components/landing/FaqSection';
import { CtaFooter } from '@/components/landing/CtaFooter';
import { Logo } from '@/components/ui/Logo';

export const instant = false;

export default async function HomePage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1c1a17] flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#f1f1f1] bg-[#fafafa]/95 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <Logo variant="light" size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#5a5957]">
            <a href="#demo" className="hover:text-[#1c1a17] transition-colors">
              Live Demo
            </a>
            <a href="#features" className="hover:text-[#1c1a17] transition-colors">
              Features
            </a>
            <a href="#comparison" className="hover:text-[#1c1a17] transition-colors">
              Why Voice
            </a>
            <a href="#how-it-works" className="hover:text-[#1c1a17] transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-[#1c1a17] transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="btn-smolder rounded-[999px] px-5 py-2.5 text-[13px] font-semibold tracking-[-0.02em] text-white flex items-center gap-1.5"
              >
                Open Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex whitespace-nowrap rounded-[999px] border border-[#f1f1f1] bg-white px-4 py-2 text-[13px] font-medium text-[#5a5957] hover:border-[#bab9b8] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="btn-smolder whitespace-nowrap rounded-[999px] px-4 sm:px-5 py-2 sm:py-2.5 text-[13px] font-semibold tracking-[-0.02em] text-white flex items-center gap-1.5"
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. Hero Section + Interactive Product Walkthrough */}
        <section className="max-w-[1200px] mx-auto px-6 pt-16 pb-16">
          <div className="max-w-[780px]">
            <span className="inline-block rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase text-[#777eff]">
              AI Voice Sales Agent
            </span>
            <h1 className="font-display text-[48px] md:text-[56px] font-bold leading-[1.0] tracking-[-0.04em] text-[#1c1a17] mt-4">
              Qualify every inbound lead and book meetings automatically.
            </h1>
            <p className="mt-5 text-[17px] leading-[1.55] text-[#5a5957] max-w-[600px]">
              Turn website visitors into booked sales calls 24/7. Your AI voice
              assistant answers product questions, qualifies buyers, and
              schedules meetings straight onto your calendar.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={user ? '/dashboard' : '/signup'}
                className="btn-smolder rounded-[999px] px-7 py-3.5 text-[14px] font-semibold tracking-[-0.02em] text-white flex items-center gap-2"
              >
                {user ? 'Go to Dashboard' : 'Start Free'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="rounded-[999px] border border-[#f1f1f1] bg-white px-6 py-3.5 text-[14px] font-medium text-[#1c1a17] hover:border-[#bab9b8] transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div id="demo">
            <ProductWalkthrough />
          </div>
        </section>

        <PerformanceCards />

        {/* 2. Bento Grid: Metrics & Features */}
        <section
          id="features"
          className="bg-[#f7f3eb] border-y border-[#f1f1f1] py-20"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-10">
              <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#731fff]">
                Why VoxQualify
              </span>
              <h2 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-2">
                Never miss a high-intent buyer again
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {[
                { value: '24/7', label: 'Always-On Coverage' },
                { value: '< 1s', label: 'Natural Voice Response' },
                { value: '100%', label: 'Calls Transcribed' },
                { value: '2 min', label: 'Setup Time' },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="font-display text-[32px] font-bold leading-[1.13] tracking-[-0.01em] text-[#1c1a17]">
                    {cell.value}
                  </div>
                  <div className="mt-2 text-[13px] font-normal tracking-[-0.03em] text-[#7e7d7b]">
                    {cell.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-center justify-between mb-4">
                  <Sparkles className="w-5 h-5 text-[#777eff]" />
                  <span className="rounded-[6px] bg-[#05933b]/10 px-2 py-0.5 text-[11px] font-semibold tracking-[0.03em] uppercase text-[#05933b]">
                    Qualified
                  </span>
                </div>
                <h3 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17]">
                  Smart Lead Capture
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#5a5957]">
                  Automatically collects each caller&apos;s name, email, budget,
                  project need, and timeline during the conversation.
                </p>
              </div>

              <div className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-center justify-between mb-4">
                  <Calendar className="w-5 h-5 text-[#731fff]" />
                  <span className="rounded-[6px] bg-[#777eff]/10 px-2 py-0.5 text-[11px] font-semibold tracking-[0.03em] uppercase text-[#777eff]">
                    Instant Sync
                  </span>
                </div>
                <h3 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17]">
                  Direct Calendar Booking
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#5a5957]">
                  Checks your live availability, books the meeting on the spot,
                  and sends a confirmation email to your prospect.
                </p>
              </div>

              <div className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-center justify-between mb-4">
                  <ShieldCheck className="w-5 h-5 text-[#05933b]" />
                  <span className="rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#7e7d7b]">
                    Full Visibility
                  </span>
                </div>
                <h3 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17]">
                  Recordings &amp; Transcripts
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#5a5957]">
                  Review AI summaries, full call transcripts, and lead status
                  from one clean dashboard before your sales call.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Comparison: Static Forms vs VoxQualify */}
        <section id="comparison" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="mb-10">
            <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
              The Difference
            </span>
            <h2 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-2">
              Why static contact forms lose 70% of buyers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#7e7d7b] mb-4">
                Traditional Contact Forms
              </div>
              <ul className="space-y-3 text-[14px] text-[#5a5957]">
                {[
                  'Prospects wait hours or days for a sales rep reply',
                  'No immediate answers to pricing or product questions',
                  'Manual back-and-forth emails just to find a meeting time',
                  'Unqualified leads clutter your team’s calendar',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-[#969594] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#1c1a17] text-white rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.1)]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#10b981] mb-4">
                With VoxQualify
              </div>
              <ul className="space-y-3 text-[14px] text-white/90">
                {[
                  'Instant voice response in under 1 second, day or night',
                  'Answers product & pricing questions from your knowledge base',
                  'Qualifies budget, need, and timeline before booking',
                  'Books confirmed meetings directly onto your calendar',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. How It Works Section */}
        <section
          id="how-it-works"
          className="bg-[#f7f3eb] border-y border-[#f1f1f1] py-20"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="mb-10">
              <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
                How It Works
              </span>
              <h2 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-2">
                Live in three simple steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  icon: Sparkles,
                  step: 'Step 01',
                  title: 'Add Your Business Info',
                  desc: 'Enter your company details, FAQs, and calendar link so your AI agent knows how to answer every question.',
                },
                {
                  icon: PhoneCall,
                  step: 'Step 02',
                  title: 'Share Your Voice Link',
                  desc: 'Place your custom call link on your website, landing pages, or outbound emails for instant prospect conversations.',
                },
                {
                  icon: CheckCircle2,
                  step: 'Step 03',
                  title: 'Show Up to Booked Calls',
                  desc: 'Your team gets qualified leads, full call notes, and confirmed meetings directly on the calendar.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-4">
                    <item.icon className="w-5 h-5 text-[#1c1a17]" />
                    <span className="text-[11px] font-semibold tracking-[0.04em] uppercase text-[#777eff]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.55] text-[#5a5957]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FAQ Section */}
        <section id="faq" className="max-w-[820px] mx-auto px-6 py-20">
          <div className="text-center mb-10">
            <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
              FAQ
            </span>
            <h2 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-2">
              Common questions
            </h2>
          </div>

          <FaqSection />
        </section>

      </main>

      <CtaFooter />
    </div>
  );
}
