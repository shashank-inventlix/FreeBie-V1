import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View, StyleProp, ViewStyle } from 'react-native';
import useTheme from '../../../hooks/useTheme';

export interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  onPress,
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  style,
}) => {
  const { colors } = useTheme();

  // Variant Styling
  let bgStyle = '';
  let textStyle = '';
  let borderStyle = '';

  switch (variant) {
    case 'primary':
      bgStyle = 'bg-primary-600 active:bg-primary-700';
      textStyle = 'text-white font-semibold';
      break;
    case 'secondary':
      bgStyle = 'bg-neutral-200 active:bg-neutral-300';
      textStyle = 'text-neutral-900 font-semibold';
      break;
    case 'outline':
      bgStyle = 'bg-transparent active:bg-neutral-100';
      textStyle = 'text-primary-600 font-semibold';
      borderStyle = 'border border-primary-600';
      break;
    case 'ghost':
      bgStyle = 'bg-transparent active:bg-neutral-100';
      textStyle = 'text-neutral-700 font-medium';
      break;
    case 'danger':
      bgStyle = 'bg-error active:bg-red-700';
      textStyle = 'text-white font-semibold';
      break;
  }

  // Size Styling
  let paddingStyle = '';
  let fontSizeStyle = '';

  switch (size) {
    case 'sm':
      paddingStyle = 'py-2 px-4 rounded-lg';
      fontSizeStyle = 'text-xs';
      break;
    case 'md':
      paddingStyle = 'py-3.5 px-6 rounded-xl';
      fontSizeStyle = 'text-sm';
      break;
    case 'lg':
      paddingStyle = 'py-4 px-8 rounded-2xl';
      fontSizeStyle = 'text-base';
      break;
  }

  const isBtnDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isBtnDisabled}
      activeOpacity={0.7}
      className={`flex-row justify-center items-center ${paddingStyle} ${bgStyle} ${borderStyle} ${
        isBtnDisabled ? 'opacity-50' : ''
      } ${className}`}
      style={[
        variant === 'primary' && !isBtnDisabled ? { backgroundColor: colors.primary } : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : colors.textInverse}
        />
      ) : (
        <View className="flex-row items-center justify-center">
          {leftIcon && <View className="mr-2">{leftIcon}</View>}
          <Text className={`font-sans text-center ${fontSizeStyle} ${textStyle}`} style={variant === 'outline' ? { color: colors.primary } : undefined}>
            {title}
          </Text>
          {rightIcon && <View className="ml-2">{rightIcon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default Button;
