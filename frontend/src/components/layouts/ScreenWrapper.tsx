import React from 'react';
import { 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  View, 
  StatusBar as RNStatusBar,
  ScrollViewProps,
  StyleSheet
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import useTheme from '../../hooks/useTheme';

interface ScreenWrapperProps {
  children: React.ReactNode;
  scrollable?: boolean;
  scrollProps?: ScrollViewProps;
  useSafeArea?: boolean;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  scrollable = false,
  scrollProps,
  useSafeArea = true,
}) => {
  const { colors, isDark } = useTheme();

  const statusBarHeight = Platform.OS === 'android' ? (RNStatusBar.currentHeight || 0) : 44;

  return (
    <View 
      style={[
        styles.container, 
        { 
          backgroundColor: colors.background,
          paddingTop: useSafeArea ? statusBarHeight : 0,
        }
      ]}
    >
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={colors.background}
        translucent={Platform.OS === 'android'}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {scrollable ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            {...scrollProps}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.container}>
            {children}
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default ScreenWrapper;

