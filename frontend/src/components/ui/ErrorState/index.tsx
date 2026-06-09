import React from 'react';
import { View, Text } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import useTheme from '../../../hooks/useTheme';
import Button from '../Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'An Error Occurred',
  message,
  onRetry,
  className = '',
}) => {
  const { colors } = useTheme();

  return (
    <View className={`flex-1 justify-center items-center p-6 ${className}`}>
      <View className="mb-4">
        <AlertCircle size={56} color={colors.error} />
      </View>
      <Text 
        className="text-lg font-bold font-sans text-center mb-2"
        style={{ color: colors.text }}
      >
        {title}
      </Text>
      <Text 
        className="text-sm font-sans text-center mb-6"
        style={{ color: colors.textSecondary }}
      >
        {message}
      </Text>
      {onRetry && (
        <Button 
          title="Try Again" 
          onPress={onRetry} 
          variant="primary" 
          size="md"
        />
      )}
    </View>
  );
};

export default ErrorState;
