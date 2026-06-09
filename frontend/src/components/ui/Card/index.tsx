import React from 'react';
import { View, TouchableOpacity, ViewProps } from 'react-native';
import useTheme from '../../../hooks/useTheme';

interface CardProps extends ViewProps {
  onPress?: () => void;
  variant?: 'elevated' | 'outlined' | 'flat';
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  onPress,
  variant = 'outlined',
  children,
  className = '',
  style,
  ...props
}) => {
  const { colors } = useTheme();

  const baseClass = 'rounded-2xl p-4 overflow-hidden';

  const dynamicStyles: Record<string, unknown> = {
    backgroundColor: colors.surfaceElevated,
  };

  if (variant === 'elevated') {
    dynamicStyles.shadowColor = colors.cardShadow;
    dynamicStyles.shadowOffset = { width: 0, height: 4 };
    dynamicStyles.shadowOpacity = 0.08;
    dynamicStyles.shadowRadius = 8;
    dynamicStyles.elevation = 4;
  } else if (variant === 'outlined') {
    dynamicStyles.borderWidth = 1;
    dynamicStyles.borderColor = colors.border;
  } else if (variant === 'flat') {
    dynamicStyles.backgroundColor = colors.surface;
  }

  const combinedClassName = `${baseClass} ${className}`;
  const combinedStyle = [dynamicStyles, style];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        className={combinedClassName}
        style={combinedStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View
      className={combinedClassName}
      style={combinedStyle}
      {...props}
    >
      {children}
    </View>
  );
};

export default Card;
