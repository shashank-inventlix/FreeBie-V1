import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import useTheme from '../../../hooks/useTheme';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPassword?: boolean;
  containerClassName?: string;
}

export const Input = React.forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      isPassword = false,
      secureTextEntry,
      containerClassName = '',
      onBlur,
      onFocus,
      ...props
    },
    ref
  ) => {
    const { colors } = useTheme();
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const handleFocus = (e: any) => {
      setIsFocused(true);
      if (onFocus) onFocus(e);
    };

    const handleBlur = (e: any) => {
      setIsFocused(false);
      if (onBlur) onBlur(e);
    };

    const togglePasswordVisibility = () => {
      setIsPasswordVisible(!isPasswordVisible);
    };

    const showSecureText = isPassword ? !isPasswordVisible : secureTextEntry;

    // Define visual borders dynamically
    const borderStyle = error
      ? { borderColor: colors.error }
      : isFocused
      ? { borderColor: colors.primary }
      : { borderColor: colors.border };

    return (
      <View className={`w-full mb-4 ${containerClassName}`}>
        {label && (
          <Text
            className="mb-1.5 text-xs font-sans font-medium"
            style={{ color: colors.textSecondary }}
          >
            {label}
          </Text>
        )}
        <View
          className="flex-row items-center border rounded-xl overflow-hidden px-3"
          style={[
            borderStyle,
            { backgroundColor: colors.inputBackground, height: 50 }
          ]}
        >
          {leftIcon && <View className="mr-2">{leftIcon}</View>}
          <TextInput
            ref={ref}
            onFocus={handleFocus}
            onBlur={handleBlur}
            secureTextEntry={showSecureText}
            placeholderTextColor={colors.inputPlaceholder}
            className="flex-1 font-sans text-sm h-full"
            style={{ color: colors.inputText }}
            autoCapitalize="none"
            {...props}
          />
          {isPassword ? (
            <TouchableOpacity onPress={togglePasswordVisibility} activeOpacity={0.7} className="ml-2">
              {isPasswordVisible ? (
                <EyeOff size={20} color={colors.textSecondary} />
              ) : (
                <Eye size={20} color={colors.textSecondary} />
              )}
            </TouchableOpacity>
          ) : (
            rightIcon && <View className="ml-2">{rightIcon}</View>
          )}
        </View>
        {error && (
          <Text
            className="mt-1 text-xs font-sans font-medium"
            style={{ color: colors.error }}
          >
            {error}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

export default Input;
