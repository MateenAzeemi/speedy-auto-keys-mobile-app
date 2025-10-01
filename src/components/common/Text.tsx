import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { FONTS } from '../../constants/constants';

interface CustomTextProps extends TextProps {
  variant?: 'regular' | 'bold' | 'regular2' | 'bold2';
}

export const Text: React.FC<CustomTextProps> = ({ 
  children, 
  style, 
  variant = 'regular2',
  ...props 
}) => {
  const getFontFamily = () => {
    switch (variant) {
      case 'regular':
        return FONTS.REGULAR;
      case 'bold':
        return FONTS.BOLD;
      case 'regular2':
        return FONTS.REGULAR2;
      case 'bold2':
        return FONTS.BOLD2;
      default:
        return FONTS.REGULAR2;
    }
  };

  return (
    <RNText 
      style={[{ fontFamily: getFontFamily() }, style]} 
      {...props}
    >
      {children}
    </RNText>
  );
};