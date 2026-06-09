import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import useTheme from '../../../hooks/useTheme';
import { getInitials } from '../../../utils/formatters';

interface AvatarProps {
  source?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = 'md',
  className = '',
}) => {
  const { colors } = useTheme();
  const [hasError, setHasError] = useState(false);

  let sizePx = 40;
  let textClass = 'text-xs font-bold';

  switch (size) {
    case 'sm':
      sizePx = 32;
      textClass = 'text-[10px] font-bold';
      break;
    case 'md':
      sizePx = 48;
      textClass = 'text-sm font-bold';
      break;
    case 'lg':
      sizePx = 64;
      textClass = 'text-lg font-bold';
      break;
    case 'xl':
      sizePx = 96;
      textClass = 'text-2xl font-bold';
      break;
  }

  const initials = getInitials(name);
  const showFallback = !source || hasError;

  return (
    <View
      className={`rounded-full overflow-hidden justify-center items-center ${className}`}
      style={{
        width: sizePx,
        height: sizePx,
        backgroundColor: colors.primaryLight,
      }}
    >
      {showFallback ? (
        <Text 
          className={`${textClass} font-sans`}
          style={{ color: colors.primary }}
        >
          {initials}
        </Text>
      ) : (
        <Image
          source={{ uri: source }}
          style={{ width: sizePx, height: sizePx }}
          contentFit="cover"
          transition={200}
          onError={() => setHasError(true)}
        />
      )}
    </View>
  );
};

export default Avatar;
