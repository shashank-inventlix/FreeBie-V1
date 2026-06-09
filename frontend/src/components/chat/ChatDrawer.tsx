import React, { memo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  SafeAreaView,
  Dimensions,
  Platform,
  Image
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  X,
  SquarePen,
  Search,
  Camera,
  Ruler,
  Sparkles,
  Settings
} from 'lucide-react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import client from '../../api/axios/client';
import { ENDPOINTS } from '../../api/endpoints';

const { width, height } = Dimensions.get('window');
const MID_Y = height * 0.25;

type ChatDrawerProps = {
  isOpen: boolean;
  slideAnim: Animated.Value;
  onClose: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  user: any;
  activeConversationId?: string | null;
};

const ChatDrawer = ({ isOpen, onClose, onNewChat, onSelectConversation, user, activeConversationId }: ChatDrawerProps) => {
  const router = useRouter();

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ['conversations', 10],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await client.get(ENDPOINTS.CHAT.CONVERSATIONS(10, pageParam as number));
      return res.data.success ? res.data.data : [];
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === 10 ? allPages.length * 10 : undefined;
    },
    initialPageParam: 0,
    enabled: isOpen,
    staleTime: 1000 * 60 * 5,
  });

  const conversations = data?.pages.flat() || [];

  const scrollY = useRef(new Animated.Value(0)).current;
  const enterAnim = useRef(new Animated.Value(height)).current;
  const flatListRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen) {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({ offset: 0, animated: false });
      }
      Animated.spring(enterAnim, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 4,
      }).start();
    } else {
      Animated.timing(enterAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isOpen]);

  const sheetTranslateY = scrollY.interpolate({
    inputRange: [-height, 0, MID_Y],
    outputRange: [MID_Y + height, MID_Y, 0],
    extrapolate: 'clamp',
  });

  const overlayOpacity = enterAnim.interpolate({
    inputRange: [0, height],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const renderRecentItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.recentItem} onPress={() => onSelectConversation(item._id)}>
      <Text style={styles.recentItemText} numberOfLines={1}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { zIndex: 100, transform: [{ translateY: enterAnim }] }]}
      pointerEvents={isOpen ? 'box-none' : 'none'}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.drawerOverlay, { opacity: overlayOpacity }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.sheetBackground, { transform: [{ translateY: sheetTranslateY }] }]} />

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Animated.FlatList
          ref={flatListRef}
          data={conversations}
          keyExtractor={(item, index) => item._id + '-' + index}
          renderItem={renderRecentItem}
          showsVerticalScrollIndicator={false}
          bounces={true}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
          onScrollEndDrag={(e) => {
            if (e.nativeEvent.contentOffset.y < -60) {
              onClose();
            }
          }}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListHeaderComponent={
            <View>
              <TouchableWithoutFeedback onPress={onClose}>
                <View style={{ height: MID_Y }} />
              </TouchableWithoutFeedback>

              <View style={styles.dragHandleContainer}>
                <View style={styles.dragHandle} />
              </View>

              <View style={styles.header}>
                <Text style={styles.title}>Tailo</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color="#000" strokeWidth={2} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.newChatPill} onPress={onNewChat}>
                <SquarePen size={20} color="#111" strokeWidth={1.5} />
                <Text style={styles.newChatText}>New chat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onClose();
                  router.push('/search-chats');
                }}
              >
                <Search size={22} color="#111" strokeWidth={1.5} />
                <Text style={styles.menuItemText}>Search chats</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onClose();
                  // Skin Tone could use image picker or custom screen, for now just log
                  console.log("Skin Tone Analysis Triggered");
                }}
              >
                <Camera size={22} color="#111" strokeWidth={1.5} />
                <Text style={styles.menuItemText}>Skin Tone Analysis</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onClose();
                  router.push({
                    pathname: '/measurement-camera',
                    params: { conversationId: activeConversationId || '' }
                  });
                }}
              >
                <Ruler size={22} color="#111" strokeWidth={1.5} />
                <Text style={styles.menuItemText}>Measurement</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem}>
                <Sparkles size={22} color="#111" strokeWidth={1.5} />
                <Text style={styles.menuItemText}>Virtual Try on</Text>
              </TouchableOpacity>

              <Text style={styles.sectionTitle}>Recent</Text>
              {isLoading && (
                <View style={styles.skeletonContainer}>
                  <View style={styles.skeletonBar} />
                  <View style={[styles.skeletonBar, { width: '80%' }]} />
                  <View style={[styles.skeletonBar, { width: '90%' }]} />
                </View>
              )}
            </View>
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.skeletonContainer}>
                <View style={[styles.skeletonBar, { width: '70%', height: 16 }]} />
                <View style={[styles.skeletonBar, { width: '50%', height: 16 }]} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            !isLoading ? <Text style={styles.emptyText}>No recent chats</Text> : null
          }
        />

        <SafeAreaView style={styles.stickyFooterSafeArea} pointerEvents="box-none">
          <View style={styles.footer}>
            <View style={styles.userRow}>
              {user?.profilePicture ? (
                <Image source={{ uri: user.profilePicture }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder} />
              )}
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user?.name || 'User'}</Text>
                <Text style={styles.userSub}>Pro</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Settings size={24} color="#111" strokeWidth={1.5} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheetBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 2,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E0E0E0',
  },
  stickyFooterSafeArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '500',
    color: '#000',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  newChatText: {
    fontSize: 16,
    color: '#000',
    marginLeft: 16,
    fontWeight: '400',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuItemText: {
    fontSize: 16,
    color: '#111',
    marginLeft: 16,
    fontWeight: '400',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#777',
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  recentItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  recentItemText: {
    fontSize: 16,
    color: '#111',
    fontWeight: '400',
  },
  skeletonContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skeletonBar: {
    height: 20,
    backgroundColor: '#EAEAEA',
    borderRadius: 4,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D0D0D0',
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#000',
  },
  userSub: {
    fontSize: 13,
    color: '#777',
  }
});

export default memo(ChatDrawer);
