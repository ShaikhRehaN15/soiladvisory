import { SOIL_TYPES, MAIN_CROPS } from '@/utils/constants';

interface UserData {
  soilType?: string;
  mainCrop?: string;
  landSize?: string;
}

export const recommendationService = {
  getRecommendation: (userData: UserData) => {
    const { soilType, mainCrop, landSize } = userData;

    let cropAdvice = '';
    let fertilizerAdvice = '';

    if (soilType && mainCrop) {
      if (mainCrop.toLowerCase().includes('wheat') || mainCrop.toLowerCase().includes('गेहूं')) {
        cropAdvice = 'Wheat grows best in loamy soil. Ensure proper irrigation during growth phase.';
        fertilizerAdvice = 'Apply NPK 19:19:19 at 50kg per acre during sowing.';
      } else if (mainCrop.toLowerCase().includes('rice') || mainCrop.toLowerCase().includes('चावल')) {
        cropAdvice = 'Rice requires consistent water supply. Maintain 5-7cm water level in fields.';
        fertilizerAdvice = 'Apply Urea 50kg, DAP 25kg, and MOP 25kg per acre.';
      } else if (mainCrop.toLowerCase().includes('cotton') || mainCrop.toLowerCase().includes('कपास')) {
        cropAdvice = 'Cotton needs well-drained soil. Plant spacing should be 30-45cm.';
        fertilizerAdvice = 'Apply NPK 12:32:16 at 100kg per acre in split doses.';
      } else {
        cropAdvice = `${mainCrop} is suitable for ${soilType} soil. Maintain proper pH level between 6.0-7.5.`;
        fertilizerAdvice = 'Apply balanced NPK fertilizer based on soil test results.';
      }

      if (soilType.toLowerCase().includes('clay') || soilType.toLowerCase().includes('चिकनी')) {
        fertilizerAdvice += ' Clay soil retains water well. Avoid over-irrigation.';
      } else if (soilType.toLowerCase().includes('sandy') || soilType.toLowerCase().includes('बलुई')) {
        fertilizerAdvice += ' Sandy soil drains quickly. Apply fertilizers in smaller, frequent doses.';
      } else if (soilType.toLowerCase().includes('loamy') || soilType.toLowerCase().includes('दोमट')) {
        fertilizerAdvice += ' Loamy soil is ideal for most crops. Maintain organic matter content.';
      }
    } else {
      cropAdvice = 'Please complete your profile to get personalized recommendations.';
      fertilizerAdvice = 'A soil test is recommended to determine exact fertilizer requirements.';
    }

    return {
      crop: cropAdvice,
      fertilizer: fertilizerAdvice,
      soilType: soilType || 'Not specified',
      mainCrop: mainCrop || 'Not specified',
      landSize: landSize || 'Not specified',
    };
  },
};


