import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import useTheme from '../../../hooks/useTheme';

interface LoaderProps {
  fullScreen?: boolean;
  message?: string;
  size?: 'small' | 'large';
}

export const Loader: React.FC<LoaderProps> = ({
  fullScreen = false,
  message,
  size = 'large',
}) => {
  const { colors } = useTheme();

  const containerStyle = fullScreen
    ? 'flex-1 justify-center items-center px-4'
    : 'justify-center items-center py-4';

  return (
    <View 
      className={containerStyle} 
      style={{ backgroundColor: fullScreen ? colors.background : 'transparent' }}
    >
      <ActivityIndicator size={size} color={colors.primary} />
      {message && (
        <Text 
          className="mt-4 text-center text-sm font-sans"
          style={{ color: colors.textSecondary }}
        >
          {message}
        </Text>
      )}
    </View>
  );
};

export default Loader;
