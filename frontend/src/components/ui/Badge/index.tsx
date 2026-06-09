import React from 'react';
import { View, Text } from 'react-native';
import useTheme from '../../../hooks/useTheme';

interface BadgeProps {
  count?: number;
  text?: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  count,
  text,
  variant = 'primary',
  size = 'md',
  className = '',
}) => {
  const { colors } = useTheme();

  let bgClass = '';
  let textClass = 'text-white font-bold text-center';

  switch (variant) {
    case 'primary':
      bgClass = 'bg-primary-600';
      break;
    case 'success':
      bgClass = 'bg-success';
      break;
    case 'warning':
      bgClass = 'bg-warning';
      break;
    case 'error':
      bgClass = 'bg-error';
      break;
    case 'info':
      bgClass = 'bg-info';
      break;
  }

  // Size variations
  const sizeClass = size === 'sm' ? 'px-1.5 py-0.5 rounded-full min-w-[16px] min-h-[16px]' : 'px-2 py-1 rounded-full min-w-[22px] min-h-[22px]';
  const textFontSize = size === 'sm' ? 'text-[8px]' : 'text-[10px]';

  const badgeText = count !== undefined ? (count > 99 ? '99+' : count.toString()) : text;

  if (badgeText === undefined) return null;

  return (
    <View 
      className={`justify-center items-center ${bgClass} ${sizeClass} ${className}`}
      style={variant === 'primary' ? { backgroundColor: colors.primary } : undefined}
    >
      <Text className={`${textClass} ${textFontSize} font-sans`}>
        {badgeText}
      </Text>
    </View>
  );
};

export default Badge;
