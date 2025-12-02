'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { User, Phone, MapPin, Globe, Info, LogOut, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import DashboardCard from '@/components/DashboardCard';
import LanguageSelector from '@/components/LanguageSelector';
import useStore from '@/store/useStore';
import Navigation from '@/components/Navigation';

export default function SettingsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useStore();

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/signup');
    }
  }, [isAuthenticated, router]);

  const handleMenuPress = () => {
    router.back();
  };

  const handleProfilePress = () => {
    // Already on profile
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      router.push('/signup');
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-earth-green mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 pb-20">
      <Header
        onMenuPress={handleMenuPress}
        onProfilePress={handleProfilePress}
        title={t('settings.title')}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-4xl">
        <DashboardCard 
          title={t('settings.profile')}
          icon={<User className="w-6 h-6 text-earth-green" />}
        >
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-gradient-to-r from-green-50 to-amber-50 rounded-lg hover:bg-gradient-to-r hover:from-green-100 hover:to-amber-100 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">
                  {t('common.name')}:
                </span>
              </div>
              <Badge 
                variant="secondary" 
                className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 break-words sm:whitespace-nowrap self-start sm:self-auto"
              >
                {user.name || 'N/A'}
              </Badge>
            </div>
            <Separator />
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-gradient-to-r from-green-50 to-amber-50 rounded-lg hover:bg-gradient-to-r hover:from-green-100 hover:to-amber-100 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">
                  {t('common.phone')}:
                </span>
              </div>
              <Badge 
                variant="secondary" 
                className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 whitespace-nowrap self-start sm:self-auto"
              >
                {user.phone || 'N/A'}
              </Badge>
            </div>
            <Separator />
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-gradient-to-r from-green-50 to-amber-50 rounded-lg hover:bg-gradient-to-r hover:from-green-100 hover:to-amber-100 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">
                  {t('common.location')}:
                </span>
              </div>
              <Badge 
                variant="secondary" 
                className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 break-words sm:whitespace-nowrap self-start sm:self-auto"
              >
                {user.location || 'N/A'}
              </Badge>
            </div>
          </div>
        </DashboardCard>

        <DashboardCard 
          title={t('settings.language')}
          icon={<Globe className="w-6 h-6 text-earth-green" />}
        >
          <LanguageSelector />
        </DashboardCard>

        <DashboardCard 
          title={t('settings.about')}
          icon={<Info className="w-6 h-6 text-earth-green" />}
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-earth-amber" />
              <p className="text-muted-foreground font-semibold">{t('settings.version')}</p>
            </div>
            <p className="text-muted-foreground text-sm bg-gradient-to-r from-green-50 to-amber-50 p-3 rounded-lg">
              Smart Soil Advisory App - Helping farmers make better decisions
            </p>
          </div>
        </DashboardCard>

        <Button
          onClick={handleLogout}
          variant="destructive"
          size="lg"
          className="w-full mt-4 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
      <Navigation />
    </div>
  );
}
