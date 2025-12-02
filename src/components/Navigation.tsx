'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Home, History, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Navigation() {
  const { t } = useTranslation();
  const pathname = usePathname();

  const navItems = useMemo(() => [
    { href: '/dashboard', label: t('common.home'), icon: Home },
    { href: '/history', label: t('common.history'), icon: History },
    { href: '/settings', label: t('common.settings'), icon: Settings },
  ], [t]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-lg z-50">
      <div className="container mx-auto flex justify-around items-center h-16 sm:h-20 max-w-4xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex-1"
            >
              <Button
                variant="ghost"
                className={cn(
                  "w-full flex flex-col items-center justify-center h-full gap-1 transition-all duration-200",
                  isActive
                    ? 'text-earth-green scale-110'
                    : 'text-gray-500 hover:text-earth-green'
                )}
              >
                <Icon 
                  className={cn(
                    "w-5 h-5 sm:w-6 sm:h-6",
                    isActive && 'stroke-[3]'
                  )} 
                />
                <span className={cn(
                  "text-xs sm:text-sm font-semibold",
                  isActive && 'font-bold'
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-earth-green rounded-t-full" />
                )}
              </Button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
