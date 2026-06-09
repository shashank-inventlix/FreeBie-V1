import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Search, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { isToday, isYesterday, parseISO, format } from 'date-fns';

import client from '../src/api/axios/client';
import { ENDPOINTS } from '../src/api/endpoints';

function formatChatDate(dateString: string) {
  try {
    const date = parseISO(dateString);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  } catch (e) {
    return '';
  }
}

export default function SearchChatsScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchText]);

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations', 50, debouncedSearchText],
    queryFn: async () => {
      const res = await client.get(ENDPOINTS.CHAT.CONVERSATIONS(50, debouncedSearchText));
      return res.data.success ? res.data.data : [];
    },
  });

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => {
        router.replace({ pathname: '/(main)/chat', params: { conversationId: item._id } });
      }}
    >
      <Text style={styles.chatTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.chatDate}>{formatChatDate(item.last_message_at || item.createdAt)}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.headerTitle}>Search chats</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <X size={24} color="#111" strokeWidth={1.5} />
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Search size={22} color="#111" strokeWidth={2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for chats"
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
          autoFocus
          selectionColor="#0066FF"
        />
      </View>

      {/* List */}
      <View style={styles.listContainer}>
        <Text style={styles.recentLabel}>Recent</Text>

        {isLoading ? (
          <View style={styles.skeletonContainer}>
            {[1, 2, 3, 4, 5, 6].map(i => <View key={i} style={styles.skeletonBar} />)}
          </View>
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No chats found.</Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? 24 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '500',
    color: '#000',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 40,
    minHeight: 56,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111',
    marginLeft: 12,
    fontFamily: 'Inter_400Regular',
  },
  listContainer: {
    flex: 1,
    paddingTop: 16,
  },
  recentLabel: {
    fontSize: 15,
    color: '#777',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  listContent: {
    paddingBottom: 20,
  },
  chatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  chatTitle: {
    flex: 1,
    fontSize: 16,
    color: '#111',
    marginRight: 16,
  },
  chatDate: {
    fontSize: 14,
    color: '#888',
  },
  skeletonContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skeletonBar: {
    height: 48,
    backgroundColor: '#EAEAEA',
    borderRadius: 8,
    marginBottom: 16,
  },
  emptyText: {
    padding: 20,
    textAlign: 'center',
    color: '#888',
    fontSize: 14,
  }
});
