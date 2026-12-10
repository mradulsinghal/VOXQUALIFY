'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useClerk } from '@clerk/nextjs';
import { LayoutDashboard, LogOut, MessageSquareText, Settings } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useClerk();

  async function handleLogout() {
    await signOut({ redirectUrl: '/login' });
  }

  const navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/dashboard',
    },
    {
      label: 'Transcripts',
      href: '/dashboard/transcripts',
      icon: MessageSquareText,
      active: pathname === '/dashboard/transcripts',
    },
    {
      label: 'Settings',
      href: '/dashboard/settings',
      icon: Settings,
      active: pathname === '/dashboard/settings',
    },
  ];

  return (
    <aside className="w-full lg:w-[240px] lg:h-screen lg:sticky lg:top-0 shrink-0 border-b lg:border-b-0 lg:border-r border-[#f1f1f1] bg-white flex flex-col justify-between">
      <div>
        <div className="h-14 px-5 border-b border-[#f1f1f1] flex items-center">
          <Link href="/">
            <Logo variant="light" size="sm" />
          </Link>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors ${
                item.active
                  ? 'bg-[#fafafa] text-[#1c1a17] border border-[#f1f1f1]'
                  : 'text-[#5a5957] hover:bg-[#fafafa] hover:text-[#1c1a17] border border-transparent'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-[#f1f1f1] space-y-2.5">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <UserButton />
          <span className="text-[12px] font-medium text-[#5a5957]">
            Account
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-[999px] border border-[#f1f1f1] bg-white px-3.5 py-2 text-[12px] font-medium text-[#5a5957] hover:text-[#1c1a17] hover:border-[#bab9b8] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
