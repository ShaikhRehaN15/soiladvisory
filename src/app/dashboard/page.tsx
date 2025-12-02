'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Tractor, TrendingUp, Package, MapPin, Droplets, Sprout, LandPlot, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import DashboardCard from '@/components/DashboardCard';
import ProductCard from '@/components/ProductCard';
import useStore from '@/store/useStore';
import { apiService } from '@/services/api';
import { PRODUCTS } from '@/utils/constants';
import Navigation from '@/components/Navigation';

const tractorIcon = <Tractor className="w-6 h-6 text-earth-green" />;
const trendingUpIcon = <TrendingUp className="w-6 h-6 text-earth-amber" />;

export default function DashboardPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, isAuthenticated, setUser } = useStore();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/signup');
      return;
    }

    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        // User must be authenticated to see dashboard
        // Since no persistent login, require fresh authentication
        
        const response = await apiService.getDashboard();
        if (response.error) {
          setError(response.error);
          console.error('Dashboard API error:', response.error);
          
          // If it's an authentication error, redirect to signup
          if (response.error.includes('401') || response.error.includes('Unauthorized') || response.error.includes('token')) {
            localStorage.removeItem('auth_token');
            router.push('/signup');
            return;
          }
          
          // Don't use fallback - show error instead
          setDashboardData(null);
        } else if (response.data) {
          // Use real backend data
          setDashboardData(response.data);
          // Update user store with latest data
          if (response.data.user) {
            setUser(response.data.user);
          }
        } else {
          setError('No data received from server');
          setDashboardData(null);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(`Failed to fetch dashboard data: ${errorMessage}. Please ensure the backend server is running on http://localhost:5000`);
        console.error('Dashboard error:', err);
        setDashboardData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAuthenticated, router]);

  const handleMenuPress = useCallback(() => {
    alert('Menu options coming soon!');
  }, []);

  const handleProfilePress = useCallback(() => {
    router.push('/settings');
  }, [router]);

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-earth-green mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center max-w-md mx-auto p-6">
          <p className="text-lg text-red-600 mb-4 font-bold">Error Loading Dashboard</p>
          <p className="text-sm text-gray-700 mb-2">{error}</p>
          <p className="text-xs text-gray-500 mb-4">
            Please ensure the backend server is running on http://localhost:5000
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 pb-20">
      <Header
        onMenuPress={handleMenuPress}
        onProfilePress={handleProfilePress}
        title="yield ai"
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl">
        <DashboardCard 
          title={t('dashboard.farmSummary')} 
          className="bg-gradient-to-br from-green-50 to-amber-50 border-2 border-green-200"
          icon={tractorIcon}
        >
          <div className="space-y-2 sm:space-y-3">
            <Separator />
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-white/60 rounded-lg hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">{t('common.location')}:</span>
              </div>
              <Badge variant="secondary" className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 break-words sm:whitespace-nowrap">
                {user.location || user.district || 'N/A'}
              </Badge>
            </div>
            <Separator />
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-white/60 rounded-lg hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">{t('common.soilType')}:</span>
              </div>
              <Badge variant="secondary" className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 break-words sm:whitespace-nowrap">
                {user.soilType || 'N/A'}
              </Badge>
            </div>
            <Separator />
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 p-3 bg-white/60 rounded-lg hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
                <span className="text-muted-foreground font-semibold text-sm sm:text-base truncate">{t('common.mainCrop')}:</span>
              </div>
              <Badge variant="secondary" className="text-earth-darkGreen font-bold text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5 break-words sm:whitespace-nowrap">
                {user.mainCrop || 'N/A'}
              </Badge>
            </div>

          </div>
        </DashboardCard>

        {dashboardData && (
          <>
            <DashboardCard 
              title="NPK Balance"
              icon={trendingUpIcon}
            >
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Nitrogen</p>
                    <p className="text-lg font-bold text-blue-600">{dashboardData.npkBalance?.nitrogen?.toFixed(1) || '20.0'}</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Phosphorus</p>
                    <p className="text-lg font-bold text-green-600">{dashboardData.npkBalance?.phosphorus?.toFixed(1) || '15.0'}</p>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Potassium</p>
                    <p className="text-lg font-bold text-orange-600">{dashboardData.npkBalance?.potassium?.toFixed(1) || '20.0'}</p>
                  </div>
                </div>
                <div className="p-3 bg-white/60 rounded-lg">
                  <p className="text-sm font-semibold mb-1">Status: 
                    <span className={`ml-2 ${
                      dashboardData.npkBalance?.status === 'balanced' ? 'text-green-600' :
                      dashboardData.npkBalance?.status === 'low' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {dashboardData.npkBalance?.status || 'balanced'}
                    </span>
                  </p>
                  <p className="text-xs text-gray-600">{dashboardData.npkBalance?.recommendation || ''}</p>
                </div>
              </div>
            </DashboardCard>

            <DashboardCard 
              title={t('dashboard.recommendedForYou')}
              icon={trendingUpIcon}
            >
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-amber-50 p-4 rounded-lg border-l-4 border-earth-green">
                  <p className="text-earth-brown font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <Sprout className="w-5 h-5" />
                    {t('common.mainCrop')} Advice:
                  </p>
                  <p className="text-foreground text-sm sm:text-base">{dashboardData.crop?.advice || 'No advice available'}</p>
                </div>
                <div className="bg-gradient-to-r from-amber-50 to-green-50 p-4 rounded-lg border-l-4 border-earth-amber">
                  <p className="text-earth-brown font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                    <Droplets className="w-5 h-5" />
                    Fertilizer Recommendation:
                  </p>
                  <p className="text-foreground text-sm sm:text-base font-semibold">
                    {dashboardData.crop?.recommendedFertilizer || 'NPK 19:19:19'}
                  </p>
                </div>
              </div>
            </DashboardCard>
          </>
        )}

        <div className="mt-4 sm:mt-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 sm:w-6 sm:h-6 text-earth-darkGreen" />
              <h2 className="text-earth-darkGreen text-lg sm:text-xl md:text-2xl font-bold">
                {t('dashboard.featuredProducts')}
              </h2>
            </div>
            <Button variant="ghost" className="text-earth-amber hover:underline flex items-center gap-1 text-sm sm:text-base self-start sm:self-auto">
              {t('dashboard.viewAll')}
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </Button>
          </div>
          <div className="flex overflow-x-auto gap-3 sm:gap-4 pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory">
            {PRODUCTS.map((product) => (
              <div key={product.id} className="snap-start flex-shrink-0">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <Navigation />
    </div>
  );
}
