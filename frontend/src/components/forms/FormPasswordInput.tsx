import React from 'react';
import { Control, FieldValues, Path } from 'react-hook-form';
import FormInput from './FormInput';
import { InputProps } from '../ui/Input';

interface FormPasswordInputProps<T extends FieldValues> extends Omit<InputProps, 'value' | 'onChangeText' | 'error' | 'isPassword'> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
}

export function FormPasswordInput<T extends FieldValues>({
  name,
  control,
  label = 'Password',
  placeholder = '••••••••',
  ...props
}: FormPasswordInputProps<T>) {
  return (
    <FormInput
      name={name}
      control={control}
      label={label}
      placeholder={placeholder}
      isPassword
      secureTextEntry
      autoComplete="password"
      {...props}
    />
  );
}

export default FormPasswordInput;
