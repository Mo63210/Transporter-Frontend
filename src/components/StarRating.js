// src/components/StarRating.js

import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, onRating, size = 24, readonly = false }) => {
  // State for the temporary hover effect
  const [hoverRating, setHoverRating] = useState(0);

  const handleMouseEnter = (index) => {
    if (readonly) return;
    setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (readonly) return;
    setHoverRating(0);
  };

  const handleClick = (index) => {
    if (readonly) return;
    onRating(index); // This sets the permanent rating in the parent component
  };

  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((index) => {
        // THE FIX: Use the hover state if it exists, otherwise use the permanent rating.
        const fillValue = hoverRating || rating;
        
        return (
          <Star
            key={index}
            size={size}
            className={`transition-colors ${!readonly ? 'cursor-pointer' : ''} ${
              index <= fillValue ? 'text-yellow-400' : 'text-gray-300'
            }`}
            fill={index <= fillValue ? 'currentColor' : 'none'}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            onClick={() => handleClick(index)}
          />
        );
      })}
    </div>
  );
};

export default StarRating;