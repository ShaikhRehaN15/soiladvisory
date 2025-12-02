'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, ShoppingCart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
  link: string;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const handleClick = () => {
    window.open(product.link, '_blank');
  };

  return (
    <Card
      onClick={handleClick}
      className={cn(
        "w-40 sm:w-48 md:w-56 cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 group overflow-hidden",
        "hover:border-earth-green touch-manipulation"
      )}
    >
      <div className="w-full h-28 sm:h-32 md:h-40 rounded-t-lg relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-300"
          sizes="(max-width: 640px) 160px, (max-width: 768px) 192px, 224px"
        />
        <Badge className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/90 text-earth-green opacity-0 group-hover:opacity-100 transition-opacity text-xs px-1.5 py-0.5">
          <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
          <span className="hidden sm:inline">View</span>
        </Badge>
      </div>
      <CardContent className="p-2 sm:p-3 md:p-4">
        <h4 className="text-earth-darkGreen font-bold text-sm sm:text-base md:text-lg mb-1 sm:mb-2 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
          {product.name}
        </h4>
        <div className="flex items-center justify-between gap-2">
          <p className="text-earth-amber font-bold text-sm sm:text-base md:text-lg truncate">{product.price}</p>
          <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-earth-green opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(ProductCard);
