import React from 'react';
import { View, Text } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import OtpInput from '../ui/OtpInput';
import useTheme from '../../hooks/useTheme';

interface FormOtpInputProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  length?: number;
}

export function FormOtpInput<T extends FieldValues>({
  name,
  control,
  label,
  length = 6,
}: FormOtpInputProps<T>) {
  const { colors } = useTheme();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <View className="w-full mb-4 items-center">
          {label && (
            <Text
              className="mb-1.5 self-start text-xs font-sans font-medium"
              style={{ color: colors.textSecondary }}
            >
              {label}
            </Text>
          )}
          <OtpInput
            value={value || ''}
            onChange={onChange}
            length={length}
          />
          {error && (
            <Text
              className="mt-1 self-start text-xs font-sans font-medium"
              style={{ color: colors.error }}
            >
              {error?.message}
            </Text>
          )}
        </View>
      )}
    />
  );
}

export default FormOtpInput;
