import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { Package, Contact, CreditCard, Bell, HelpCircle, Headphones, LogOut, ChevronRight, Shirt } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import useTheme from '../../src/hooks/useTheme';
import useLogout from '../../src/modules/auth/hooks/useLogout';
import Header from '../../src/components/shared/Header';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { logout } = useLogout();

  const handleLogoutPress = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to log out of your FreeBie account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const SectionSeparator = () => (
    <View style={[styles.sectionSeparator, { backgroundColor: colors.border }]} />
  );

  const ItemSeparator = () => (
    <View style={styles.itemSeparatorContainer}>
      <View style={[styles.itemSeparator, { backgroundColor: colors.border }]} />
    </View>
  );

  const ListItem = ({ icon: Icon, title, onPress, isDestructive = false }: any) => (
    <TouchableOpacity style={styles.listItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.listItemLeft}>
        <Icon size={24} color={isDestructive ? colors.error : colors.text} strokeWidth={2} />
        <Text className="font-sans" style={[styles.listItemText, { color: isDestructive ? colors.error : colors.text }]}>
          {title}
        </Text>
      </View>
      {!isDestructive && <ChevronRight size={20} color={colors.textSecondary} strokeWidth={2} />}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Account" showBell={true} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <SectionSeparator />

        {/* Section 1 */}
        <ListItem
          icon={Package}
          title="My Orders"
          onPress={() => router.push('/orders')}
        />
        <ItemSeparator />
        <ListItem
          icon={Shirt}
          title="My Wardrobe"
          onPress={() => router.push('/wardrobe')}
        />

        <SectionSeparator />

        {/* Section 2 */}
        <ListItem
          icon={Contact}
          title="My Details"
          onPress={() => Alert.alert('My Details', 'Coming soon')}
        />
        <ItemSeparator />
        <ListItem
          icon={() => <Image source={require('../../assets/home.png')} style={{ width: 24, height: 24, tintColor: colors.text }} resizeMode="contain" />}
          title="Address Book"
          onPress={() => Alert.alert('Address Book', 'Coming soon')}
        />
        <ItemSeparator />
        <ListItem
          icon={CreditCard}
          title="Payment Methods"
          onPress={() => Alert.alert('Payment Methods', 'Coming soon')}
        />
        <ItemSeparator />
        <ListItem
          icon={Bell}
          title="Notifications"
          onPress={() => Alert.alert('Notifications', 'Coming soon')}
        />

        <SectionSeparator />

        {/* Section 3 */}
        <ListItem
          icon={HelpCircle}
          title="FAQs"
          onPress={() => Alert.alert('FAQs', 'Coming soon')}
        />
        <ItemSeparator />
        <ListItem
          icon={Headphones}
          title="Help Center"
          onPress={() => Alert.alert('Help Center', 'Coming soon')}
        />

        <SectionSeparator />

        {/* Section 4 */}
        <ListItem
          icon={LogOut}
          title="Logout"
          onPress={handleLogoutPress}
          isDestructive={true}
        />

        <SectionSeparator />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionSeparator: {
    height: 4,
    width: '100%',
    opacity: 0.15,
  },
  itemSeparatorContainer: {
    paddingLeft: 60,
  },
  itemSeparator: {
    height: 1,
    width: '100%',
    opacity: 0.3,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemText: {
    fontSize: 16,
    marginLeft: 16,
  },
});
