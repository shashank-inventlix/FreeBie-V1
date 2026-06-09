import React from 'react';
import { View, Text } from 'react-native';
import { ShoppingBag } from 'lucide-react-native';
import ScreenWrapper from './ScreenWrapper';
import useTheme from '../../hooks/useTheme';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  scrollable?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  scrollable = true,
}) => {
  const { colors } = useTheme();

  return (
    <ScreenWrapper scrollable={scrollable}>
      <View className="px-6 flex-1 justify-center py-8">
        {/* Brand/Logo Section */}
        <View className="items-center mb-8">
          <View 
            className="w-16 h-16 rounded-3xl justify-center items-center mb-4"
            style={{ backgroundColor: colors.primaryLight }}
          >
            <ShoppingBag size={32} color={colors.primary} />
          </View>
          <Text 
            className="text-2xl font-bold font-sans tracking-tight mb-1"
            style={{ color: colors.text }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text 
              className="text-sm font-sans text-center px-4"
              style={{ color: colors.textSecondary }}
            >
              {subtitle}
            </Text>
          )}
        </View>

        {/* Auth form input panels */}
        <View className="w-full">
          {children}
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default AuthLayout;
