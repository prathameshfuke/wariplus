'use client';

import React from 'react';

interface SunsetStripeProps {
  height?: string;
  className?: string;
}

export const SunsetStripe: React.FC<SunsetStripeProps> = ({ 
  height = '6px',
  className = '' 
}) => {
  return (
    <div 
      className={`w-full ${className}`} 
      style={{
        height,
        background: 'linear-gradient(90deg, #fa520f 0%, #ff8105 25%, #ffa110 50%, #ffd900 75%, #fff8e0 100%)'
      }} 
    />
  );
};
