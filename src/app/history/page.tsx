'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Clock, Calendar, FileText } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import Header from '@/components/Header';
import DashboardCard from '@/components/DashboardCard';
import useStore from '@/store/useStore';
import Navigation from '@/components/Navigation';

export default function HistoryPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, isAuthenticated } = useStore();

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/signup');
    }
  }, [isAuthenticated, router]);

  const handleMenuPress = () => {
    router.back();
  };

  const handleProfilePress = () => {
    router.push('/settings');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 pb-20">
      <Header
        onMenuPress={handleMenuPress}
        onProfilePress={handleProfilePress}
        title={t('history.title')}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-4xl">
        {user ? (
          <DashboardCard 
            title="Your Profile History"
            icon={<FileText className="w-6 h-6 text-earth-green" />}
          >
            <div className="space-y-3 sm:space-y-4">
              <div className="bg-gradient-to-r from-green-50 to-amber-50 p-3 sm:p-4 rounded-lg border-l-4 border-earth-green">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                  <p className="text-muted-foreground font-semibold text-sm sm:text-base">Created:</p>
                </div>
                <p className="text-earth-darkGreen font-bold text-base sm:text-lg break-words">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                    : 'Recently'}
                </p>
              </div>
              <Separator />
              <div className="bg-gradient-to-r from-amber-50 to-green-50 p-3 sm:p-4 rounded-lg border-l-4 border-earth-amber">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-earth-amber flex-shrink-0" />
                  <p className="text-muted-foreground font-semibold text-sm sm:text-base">Last Updated:</p>
                </div>
                <p className="text-earth-darkGreen font-bold text-base sm:text-lg">Today</p>
              </div>
            </div>
          </DashboardCard>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <FileText className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-lg">{t('history.noHistory')}</p>
          </div>
        )}
      </div>
      <Navigation />
    </div>
  );
}
