'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import InputWithVoice from '@/components/InputWithVoice';
import VoiceButton from '@/components/VoiceButton';
import useStore from '@/store/useStore';

export default function SignupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setUser, language, isAuthenticated } = useStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    district: '',
    village: '',
    landSize: '',
    soilType: '',
    mainCrop: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const steps = [
    {
      key: 'name',
      label: t('common.name'),
      question: t('signup.askName'),
      placeholder: t('signup.askName'),
    },
    {
      key: 'phone',
      label: t('common.phone'),
      question: t('signup.askPhone'),
      placeholder: t('signup.askPhone'),
    },
    {
      key: 'location',
      label: t('common.location'),
      question: t('signup.askLocation'),
      placeholder: t('signup.askLocation'),
    },
    {
      key: 'landSize',
      label: t('common.landSize'),
      question: t('signup.askLandSize'),
      placeholder: t('signup.askLandSize'),
    },
    {
      key: 'soilType',
      label: t('common.soilType'),
      question: t('signup.askSoilType'),
      placeholder: t('signup.askSoilType'),
    },
    {
      key: 'mainCrop',
      label: t('common.mainCrop'),
      question: t('signup.askMainCrop'),
      placeholder: t('signup.askMainCrop'),
    },
  ];

  const handleVoicePress = async () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const step = steps[currentStep];
    if (!step) return;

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
          const key = step.key;
          let value = transcript.trim();

          if (key === 'location') {
            const parts = value.split(/and|और|,/);
            if (parts.length >= 2) {
              setFormData((prev) => ({
                ...prev,
                district: parts[0].trim(),
                village: parts[1].trim(),
                location: value,
              }));
            } else {
              setFormData((prev) => ({ ...prev, [key]: value, location: value }));
            }
          } else {
            setFormData((prev) => ({ ...prev, [key]: value }));
          }

          setTimeout(() => {
            if (currentStep < steps.length - 1) {
              setCurrentStep(currentStep + 1);
            }
          }, 1000);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const userData = {
        ...formData,
        createdAt: new Date().toISOString(),
      };
      
      // Validate required fields
      if (!userData.phone) {
        alert('Phone number is required');
        return;
      }
      
      // Signup via API
      const { apiService } = await import('@/services/api');
      const response = await apiService.signup(userData);
      
      if (response.error) {
        console.error('Signup API error:', response.error);
        alert('Signup failed: ' + response.error);
      } else if (response.data) {
        // Store user data locally as well
        setUser(response.data.user || userData);
        // Navigate to dashboard
        router.push('/dashboard');
      } else {
        alert('Signup failed: No response');
      }
    } catch (error) {
      console.error('Signup error:', error);
      alert('Signup error: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const canProceed = formData[currentStepData?.key]?.trim()?.length > 0;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-green-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 max-w-4xl">
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="w-8 h-8 sm:w-10 sm:h-10 text-earth-green" />
            <h1 className="text-earth-darkGreen text-3xl sm:text-4xl lg:text-5xl font-bold">
              {t('signup.title')}
            </h1>
          </div>
          <p className="text-earth-brown text-lg sm:text-xl">{t('signup.subtitle')}</p>
        </div>

        <Card className="shadow-xl border-2 border-green-200">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-earth-amber" />
              <CardTitle className="text-earth-green text-xl sm:text-2xl">
                {currentStepData?.label}
              </CardTitle>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">
              Step {currentStep + 1} of {steps.length}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <InputWithVoice
              label={currentStepData?.label}
              value={formData[currentStepData?.key] || ''}
              onChangeText={(text) => {
                setFormData((prev) => ({ ...prev, [currentStepData?.key]: text }));
              }}
              placeholder={currentStepData?.placeholder}
              question={currentStepData?.question}
            />

            <div className="flex flex-col items-center">
              <VoiceButton
                onPress={handleVoicePress}
                isListening={isListening}
                size="large"
              />
              <p className="text-earth-brown text-base sm:text-lg mt-4 text-center">
                {t('signup.pleaseSpeak')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4">
              {currentStep > 0 && (
                <Button
                  onClick={() => setCurrentStep(currentStep - 1)}
                  variant="outline"
                  className="flex items-center justify-center gap-2 w-full sm:w-auto order-2 sm:order-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('common.skip')}
                </Button>
              )}

              <div className="flex-1 hidden sm:block" />

              {!isLastStep ? (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-earth-green to-earth-darkGreen hover:from-earth-darkGreen hover:to-earth-green w-full sm:w-auto order-1 sm:order-2 text-base sm:text-base py-3 sm:py-2"
                >
                  {t('common.next')}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-earth-green to-earth-darkGreen hover:from-earth-darkGreen hover:to-earth-green w-full sm:w-auto order-1 sm:order-2 text-base sm:text-base py-3 sm:py-2"
                >
                  {t('common.submit')}
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
