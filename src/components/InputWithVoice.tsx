'use client';

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import VoiceButton from './VoiceButton';
import useStore from '@/store/useStore';

interface InputWithVoiceProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  onVoiceResult?: (result: string) => void;
  question: string;
  autoFocus?: boolean;
}

const InputWithVoice: React.FC<InputWithVoiceProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  onVoiceResult,
  question,
  autoFocus = false,
}) => {
  const [isListening, setIsListening] = useState(false);
  const { language } = useStore();

  const handleVoicePress = async () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
          onChangeText(transcript);
          if (onVoiceResult) {
            onVoiceResult(transcript);
          }
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(question);
        utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
        
        utterance.onend = () => {
          setTimeout(() => {
            recognition.start();
          }, 500);
        };
      } else {
        recognition.start();
      }
    } else {
      alert('Speech recognition not supported in this browser');
    }
  };

  return (
    <div className="mb-4 sm:mb-6 space-y-2 sm:space-y-3">
      <Label className="text-earth-darkGreen text-base sm:text-lg md:text-xl font-bold flex items-center gap-2">
        <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green flex-shrink-0" />
        <span className="truncate">{label}</span>
      </Label>
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        <Input
          type="text"
          value={value}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="flex-1 border-2 border-earth-green focus:border-earth-darkGreen text-sm sm:text-base md:text-lg h-10 sm:h-12 min-w-0"
        />
        <div className="flex-shrink-0">
          <VoiceButton
            onPress={handleVoicePress}
            isListening={isListening}
            size="medium"
          />
        </div>
      </div>
    </div>
  );
};

export default InputWithVoice;
