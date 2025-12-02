'use client';

import React from 'react';
import { Mic, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VoiceButtonProps {
  onPress: () => void;
  isListening: boolean;
  disabled?: boolean;
  size?: 'large' | 'medium' | 'small';
}

const VoiceButton: React.FC<VoiceButtonProps> = ({ onPress, isListening, disabled, size = 'large' }) => {
  const { t } = useTranslation();

  const sizeClasses = {
    large: 'w-28 h-28 sm:w-32 sm:h-32',
    medium: 'w-20 h-20 sm:w-24 sm:h-24',
    small: 'w-16 h-16',
  };

  const iconSizes = {
    large: 'w-12 h-12 sm:w-14 sm:h-14',
    medium: 'w-8 h-8 sm:w-10 sm:h-10',
    small: 'w-6 h-6',
  };

  return (
    <Button
      onClick={onPress}
      disabled={disabled || isListening}
      className={cn(
        sizeClasses[size],
        'rounded-full',
        'bg-gradient-to-br from-earth-green via-earth-darkGreen to-earth-green',
        'border-4 border-white',
        'shadow-xl',
        'p-0',
        'hover:scale-110 hover:shadow-2xl',
        'active:scale-95',
        'transition-all duration-300',
        isListening && 'bg-gradient-to-br from-earth-amber to-earth-lightBrown animate-pulse scale-110',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      aria-label={isListening ? t('signup.listening') : t('signup.speakNow')}
    >
      {isListening ? (
        <div className="flex flex-col items-center justify-center">
          <Loader2 className={cn(iconSizes[size], 'text-white animate-spin')} />
          <span className="text-white font-bold mt-2 text-xs sm:text-sm">
            {t('signup.listening')}
          </span>
        </div>
      ) : (
        <Mic className={cn(iconSizes[size], 'text-white')} strokeWidth={2.5} />
      )}
    </Button>
  );
};

export default VoiceButton;
