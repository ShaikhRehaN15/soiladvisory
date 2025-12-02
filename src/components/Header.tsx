'use client';

import React from 'react';
import { Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import LanguageSelector from './LanguageSelector';
import useStore from '@/store/useStore';

interface HeaderProps {
  onMenuPress?: () => void;
  onProfilePress?: () => void;
  title?: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuPress, onProfilePress, title }) => {
  const { user } = useStore();

  return (
    <header className="bg-gradient-to-r from-earth-green to-earth-darkGreen px-4 py-3 sm:px-6 flex items-center justify-between shadow-lg sticky top-0 z-50">
      <Button 
        onClick={onMenuPress} 
        variant="ghost"
        size="icon"
        className="text-white hover:bg-white/20"
        aria-label="Menu"
      >
        <Menu className="w-6 h-6" />
      </Button>

      {title && (
        <h1 className="text-white text-base sm:text-lg md:text-xl font-bold flex-1 text-center px-2 sm:px-4 truncate">
          {title}
        </h1>
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSelector />
        <Button 
          onClick={onProfilePress} 
          variant="ghost"
          size="icon"
          className="hover:bg-white/20"
          aria-label="Profile"
        >
          <Avatar className="w-9 h-9 sm:w-10 sm:h-10 border-2 border-white">
            <AvatarFallback className="bg-white text-earth-green font-bold text-lg sm:text-xl">
              {user?.name?.[0]?.toUpperCase() || <User className="w-5 h-5 sm:w-6 sm:h-6" />}
            </AvatarFallback>
          </Avatar>
        </Button>
      </div>
    </header>
  );
};

export default React.memo(Header);
