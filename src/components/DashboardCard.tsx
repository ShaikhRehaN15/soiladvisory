'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, children, className = '', icon }) => {
  return (
    <Card className={cn("mb-3 sm:mb-4 hover:shadow-lg transition-shadow", className)}>
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="flex items-center gap-2 sm:gap-3 text-earth-darkGreen text-lg sm:text-xl md:text-2xl">
          {icon && <div className="text-earth-green flex-shrink-0">{icon}</div>}
          <span className="truncate">{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        {children}
      </CardContent>
    </Card>
  );
};

export default React.memo(DashboardCard);
