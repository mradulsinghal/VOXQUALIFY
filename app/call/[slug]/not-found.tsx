import Link from 'next/link';

export default function CallNotFound() {
  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-[420px] bg-[#fafafa] border border-[#f1f1f1] rounded-[10px] p-8 card-shadow">
        <span className="inline-block rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#777eff]">
          404 · Inactive Link
        </span>
        <h1 className="font-display text-[24px] font-medium leading-[1.2] text-[#1c1a17] mt-2">
          This Voice Agent link is inactive
        </h1>
        <p className="mt-2 text-[14px] text-[#7e7d7b]">
          The organization may have changed its URL slug or has not deployed its
          voice qualifier yet.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-[999px] border border-[#f1f1f1] bg-white px-5 py-2.5 text-[13px] font-medium text-[#1c1a17] hover:border-[#bab9b8]"
        >
          Go to Workspace Login
        </Link>
      </div>
    </div>
  );
}
