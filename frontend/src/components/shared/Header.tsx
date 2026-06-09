import React from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import useTheme from '../../hooks/useTheme';

interface HeaderProps {
  title: string;
  showBell?: boolean;
  onBackPress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, showBell = false, onBackPress }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.background }]}>
      <Pressable 
        style={styles.headerButton}
        onPress={() => {
          if (onBackPress) {
            onBackPress();
          } else if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/');
          }
        }}
      >
        <Image source={require('../../../assets/arrow.png')} style={{ width: 24, height: 24, tintColor: colors.text }} resizeMode="contain" />
      </Pressable>
      
      <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>
      
      {showBell ? (
        <Pressable 
          style={styles.headerButton}
          onPress={() => {}}
        >
          <Feather name="bell" size={24} color={colors.text} />
        </Pressable>
      ) : (
        <View style={styles.headerButton} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 25,
    fontFamily: 'Inter_600Medium',
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Header;
