import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
  FlatList,
  Animated,
  Dimensions,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import Reanimated, { FadeIn } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams, router } from 'expo-router';
import MetallicShimmerText from '../../src/components/ui/MetallicShimmerText';
import {
  Menu,
  PenSquare,
  ArrowUp,
  ThumbsUp,
  ThumbsDown,
  RotateCw,
  Copy,
  MoreVertical,
  Volume2,
  Plus,
  Square,
  ArrowDown,
  SquarePen,
  X,
  MessageSquare,
  Sparkles,
  Camera,
  Ruler,
  Settings,
  HelpCircle,
  Link,
  Circle
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { Video, ResizeMode } from 'expo-av';
import { useAuthStore } from '../../src/store/useAuthStore';
import client from '../../src/api/axios/client';
import { queryClient } from '../../src/api/queryClient';
import ENDPOINTS from '../../src/api/endpoints';
import Markdown from 'react-native-markdown-display';
import ChatDrawer from '../../src/components/chat/ChatDrawer';
import RecommendationModal from '../../src/components/chat/RecommendationModal';
import { getApiBaseUrl } from '../../src/config/api';
import EventSource from 'react-native-sse';
import { ShoppingBag } from 'lucide-react-native';

const groupIcon = require('../../assets/Group.png');
const vecIcon = require('../../assets/vec.png');
const bgVideo = require('../../assets/chatBg.mp4');
const arrowIcon = require('../../assets/arrow.png');

const { width } = Dimensions.get('window');

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  feedback?: 'like' | 'dislike';
  isNew?: boolean;
  isTypingComplete?: boolean;
  recommendations?: any[];
  isGenerating?: boolean;
  isFetchingRecommendations?: boolean;
  imageUri?: string;
  isAnalyzingImage?: boolean;
};

type Conversation = {
  _id: string;
  title: string;
  last_message_at: string;
};

export default function ChatScreen() {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [abortController, setAbortController] = useState<EventSource | null>(null);
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeRecommendations, setActiveRecommendations] = useState<any[] | null>(null);

  // Drawer Animation State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(width)).current;

  const { conversationId, autoMessage } = useLocalSearchParams();
  const [hasSentAutoMessage, setHasSentAutoMessage] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const user = useAuthStore((state) => state.user);
  const fullName = user?.name || 'User';
  const firstName = fullName.split(' ')[0];

  const toggleDrawer = React.useCallback(() => {
    const toValue = isDrawerOpen ? width : 0;
    Animated.timing(slideAnim, {
      toValue,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setIsDrawerOpen(!isDrawerOpen);
  }, [isDrawerOpen, slideAnim]);

  const stopGeneration = () => {
    if (abortController) {
      abortController.close();
      setAbortController(null);
      setIsTyping(false);
    }
  };

  const handleImagePick = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Please allow access to your photos to upload an image.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        handleSendImage(imageUri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Could not pick image.");
    }
  };

  const handleSendImage = async (imageUri: string) => {
    // Optimistic UI for image
    const tempMessageId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
    setMessages((prev) => [...prev, { id: tempMessageId, text: '', isUser: true, imageUri }]);
    setIsTyping(true);
    setIsAutoScrollEnabled(true);

    try {
      let currentConvoId = activeConversationId;
      if (!currentConvoId) {
        const startRes = await client.post(ENDPOINTS.CHAT.START_SESSION);
        if (startRes.data.success) {
          currentConvoId = startRes.data.data._id;
          setActiveConversationId(currentConvoId);
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
        } else {
          throw new Error('Failed to start conversation');
        }
      }

      // Add analyzing message
      const botMsgId = Date.now().toString() + '_bot_' + Math.random().toString(36).substr(2, 9);
      setMessages(prev => [...prev, { id: botMsgId, text: 'Analyzing your skin tone...', isUser: false, isNew: true, isGenerating: true, isTypingComplete: false, isAnalyzingImage: true }]);

      // Upload image via FormData
      const formData = new FormData();
      formData.append('conversation_id', currentConvoId as string);

      const filename = imageUri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;

      formData.append('image', {
        uri: imageUri,
        name: filename,
        type
      } as any);

      // Hit our new non-blocking endpoint
      const uploadRes = await client.post('/chat/message/image-analysis', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (uploadRes.data.success) {
        const analysisId = uploadRes.data.data.analysis_id;

        // Now trigger the standard streaming endpoint, but pass analysis_id
        const url = `${getApiBaseUrl()}${ENDPOINTS.CHAT.MESSAGE_STREAM}`;
        const es = new EventSource(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            conversation_id: currentConvoId,
            content: 'I have uploaded an image for you to analyze my skin tone and give me recommendations.',
            analysis_id: analysisId
          })
        });

        setAbortController(es);

        es.addEventListener("message", (event) => {
          if (event.data) {
            try {
              const data = JSON.parse(event.data);

              if (data.text) {
                setMessages(prev => prev.map(m => {
                  if (m.id === botMsgId) {
                    const newText = m.text === 'Analyzing your skin tone...' ? data.text : m.text + data.text;
                    return { ...m, text: newText, isAnalyzingImage: false };
                  }
                  return m;
                }));
              }
              if (data.tool) {
                setMessages(prev => prev.map(m =>
                  m.id === botMsgId ? { ...m, isFetchingRecommendations: true, isAnalyzingImage: false } : m
                ));
              }
              if (data.recommendations) {
                setMessages(prev => prev.map(m =>
                  m.id === botMsgId ? { ...m, recommendations: data.recommendations, isFetchingRecommendations: false, isAnalyzingImage: false } : m
                ));
              }
              if (data.done) {
                es.close();
                setAbortController(null);
                setIsTyping(false);
                setMessages(prev => prev.map(m =>
                  m.id === botMsgId ? { ...m, id: data._id || botMsgId, isGenerating: false, isAnalyzingImage: false } : m
                ));
                queryClient.invalidateQueries({ queryKey: ['conversations'] });
              }
              if (data.error) {
                console.error(data.error);
                es.close();
                setAbortController(null);
                setIsTyping(false);
                setMessages(prev => prev.map(m =>
                  m.id === botMsgId ? { ...m, text: m.text + '\n\n*Failed to generate recommendation.*', isGenerating: false, isAnalyzingImage: false } : m
                ));
              }
            } catch (e) {
              console.error("Error parsing SSE data", e);
            }
          }
        });

        es.addEventListener('error', (event: any) => {
          console.error("SSE Error:", event);
          if (event.type === 'error') {
            es.close();
            setAbortController(null);
            setIsTyping(false);
            setMessages(prev => prev.map(m =>
              m.id === botMsgId ? { ...m, isGenerating: false, isAnalyzingImage: false } : m
            ));
          }
        });
      }
    } catch (error) {
      console.error("Error sending image:", error);
      setIsTyping(false);
      Alert.alert("Error", "Could not upload image.");
    }
  };

  const handleSend = async (customText?: string) => {
    const userText = typeof customText === 'string' ? customText.trim() : inputText.trim();
    if (!userText) return;

    // Optimistic UI update
    const tempMessageId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
    setMessages((prev) => [...prev, { id: tempMessageId, text: userText, isUser: true }]);
    setInputText('');
    setIsTyping(true);
    setIsAutoScrollEnabled(true);

    try {
      let currentConvoId = activeConversationId;

      if (!currentConvoId) {
        // Start new session
        const startRes = await client.post(ENDPOINTS.CHAT.START_SESSION);
        if (startRes.data.success) {
          currentConvoId = startRes.data.data._id;
          setActiveConversationId(currentConvoId);
          queryClient.invalidateQueries({ queryKey: ['conversations'] }); // refresh list
        } else {
          throw new Error('Failed to start conversation');
        }
      }

      // Add empty bot message bubble
      const botMsgId = Date.now().toString() + '_bot_' + Math.random().toString(36).substr(2, 9);
      setMessages(prev => [...prev, { id: botMsgId, text: '', isUser: false, isNew: true, isGenerating: true, isTypingComplete: false }]);

      const url = `${getApiBaseUrl()}${ENDPOINTS.CHAT.MESSAGE_STREAM}`;

      const es = new EventSource(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation_id: currentConvoId,
          content: userText
        })
      });

      setAbortController(es);

      es.addEventListener("message", (event) => {
        if (event.data) {
          try {
            const data = JSON.parse(event.data);

            if (data.text) {
              setMessages(prev => prev.map(m =>
                m.id === botMsgId ? { ...m, text: m.text + data.text } : m
              ));
            }
            if (data.tool) {
              setMessages(prev => prev.map(m =>
                m.id === botMsgId ? { ...m, isFetchingRecommendations: true } : m
              ));
            }
            if (data.recommendations) {
              setMessages(prev => prev.map(m =>
                m.id === botMsgId ? { ...m, recommendations: data.recommendations, isFetchingRecommendations: false } : m
              ));
            }
            if (data.done) {
              es.close();
              setAbortController(null);
              setIsTyping(false);
              setMessages(prev => prev.map(m =>
                m.id === botMsgId ? { ...m, id: data._id || botMsgId, isGenerating: false } : m
              ));
              queryClient.invalidateQueries({ queryKey: ['conversations'] });
            }
            if (data.error) {
              console.error(data.error);
              es.close();
              setAbortController(null);
              setIsTyping(false);
            }
          } catch (e) {
            console.error("Error parsing SSE data", e);
          }
        }
      });

      es.addEventListener('error', (event: any) => {
        console.error("SSE Error:", event);
        if (event.type === 'error') {
          es.close();
          setAbortController(null);
          setIsTyping(false);
          setMessages(prev => prev.map(m =>
            m.id === botMsgId ? { ...m, isGenerating: false } : m
          ));
        }
      });

    } catch (error: any) {
      setIsTyping(false);
      console.error('Error sending message:', error.response?.data || error.message);
    }
  };

  const handleNewChat = React.useCallback(() => {
    setMessages([]);
    setInputText('');
    setActiveConversationId(null);
    if (isDrawerOpen) toggleDrawer();
  }, [isDrawerOpen, toggleDrawer]);

  const handleFeedback = async (messageId: string, feedback: 'like' | 'dislike') => {
    try {
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, feedback } : m
      ));
      await client.put(ENDPOINTS.CHAT.MESSAGE_FEEDBACK(messageId), { feedback });
    } catch (error) {
      console.error('Failed to submit feedback', error);
      Alert.alert('Error', 'Failed to submit feedback');
    }
  };

  const copyToClipboard = async (text: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', 'Message copied to clipboard');
  };

  const loadConversation = React.useCallback(async (id: string, skipDrawerClose: boolean = false, isRefresh: boolean = false) => {
    if (!isRefresh) setIsLoadingChat(true);
    try {
      const res = await client.get(ENDPOINTS.CHAT.CONVERSATION(id));
      if (res.data.success) {
        const { messages: history } = res.data.data;
        const formattedMessages = history.map((msg: any) => ({
          id: msg._id,
          text: msg.content,
          isUser: msg.role === 'user',
          recommendations: msg.metadata?.recommendations,
          imageUri: msg.attachmentUrl || undefined
        }));
        setMessages(formattedMessages);
        setActiveConversationId(id);
      }
    } catch (error) {
      console.log('Failed to load conversation', error);
    } finally {
      if (!isRefresh) setIsLoadingChat(false);
      if (!skipDrawerClose) {
        toggleDrawer();
      }
    }
  }, [toggleDrawer]);

  const onRefresh = React.useCallback(async () => {
    if (!activeConversationId) return;
    setIsRefreshing(true);
    await loadConversation(activeConversationId, true, true);
    setIsRefreshing(false);
  }, [activeConversationId, loadConversation]);

  useEffect(() => {
    if (conversationId && typeof conversationId === 'string' && conversationId !== activeConversationId) {
      loadConversation(conversationId, true);
    }
  }, [conversationId]);

  useEffect(() => {
    if (
      autoMessage &&
      !hasSentAutoMessage &&
      !isLoadingChat &&
      (!conversationId || activeConversationId === conversationId)
    ) {
      setHasSentAutoMessage(true);
      // Wait a tiny bit for the UI to settle
      setTimeout(() => {
        handleSend(autoMessage as string);
      }, 500);
    }
  }, [autoMessage, hasSentAutoMessage, isLoadingChat, activeConversationId, conversationId]);

  const renderMessage = React.useCallback(({ item }: { item: Message }) => {
    if (item.isUser) {
      const isOnlyImage = item.text === '[Image Attached]' || item.text === '';

      return (
        <View style={styles.userMessageContainer}>
          {item.imageUri && (
            <Image
              source={{ uri: item.imageUri }}
              style={{ width: 200, height: 250, borderRadius: 12, marginBottom: isOnlyImage ? 0 : 4 }}
              resizeMode="cover"
            />
          )}
          {!isOnlyImage && (
            <View style={styles.userMessageBubble}>
              <Text style={styles.userMessageText}>{item.text}</Text>
            </View>
          )}
        </View>
      );
    } else {
      const isFullyDone = !item.isGenerating && item.isTypingComplete !== false;
      return (
        <View style={styles.botMessageContainer}>
          {item.isNew && !item.isTypingComplete ? (
            <TypewriterText
              text={item.text || ''}
              isGenerating={item.isGenerating}
              onComplete={() => {
                setMessages(prev => prev.map(m => m.id === item.id ? { ...m, isTypingComplete: true } : m));
              }}
            />
          ) : (
            <Markdown rules={markdownRules as any} style={markdownStyles}>{(item.text || ' ').replace(/🔗/g, '')}</Markdown>
          )}

          {item.isFetchingRecommendations && (
            <View style={{ marginTop: 12 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {[1, 2, 3].map(i => (
                  <View key={i} style={{ width: 140, height: 170, backgroundColor: '#F0F0F0', borderRadius: 12, overflow: 'hidden' }}>
                    <View style={{ width: '100%', height: 100, backgroundColor: '#E5E5E5' }} />
                    <View style={{ padding: 8, gap: 6 }}>
                      <View style={{ width: '80%', height: 10, backgroundColor: '#E0E0E0', borderRadius: 4 }} />
                      <View style={{ width: '50%', height: 10, backgroundColor: '#E0E0E0', borderRadius: 4 }} />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {item.recommendations && item.recommendations.length > 0 && isFullyDone && (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#f5f5f5',
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e5e5e5',
                alignSelf: 'flex-start',
                marginTop: 8,
                marginBottom: 4,
              }}
              onPress={() => setActiveRecommendations(item.recommendations!)}
              activeOpacity={0.8}
            >
              <ShoppingBag size={18} color="#000" />
              <Text style={{
                marginLeft: 8,
                fontSize: 14,
                fontWeight: '600',
                color: '#000',
                fontFamily: 'Inter_600SemiBold',
              }}>View {item.recommendations.length} Recommendations</Text>
            </TouchableOpacity>
          )}

          {isFullyDone && (
            <View style={styles.botActionRow}>
              <View style={styles.botActionLeft}>
                <TouchableOpacity onPress={() => handleFeedback(item.id, 'like')} style={styles.actionIcon}>
                  <ThumbsUp size={20} color="#000" fill={item.feedback === 'like' ? '#000' : 'transparent'} strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleFeedback(item.id, 'dislike')} style={styles.actionIcon}>
                  <ThumbsDown size={20} color="#000" fill={item.feedback === 'dislike' ? '#000' : 'transparent'} strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {
                  const currentIndex = messages.findIndex(m => m.id === item.id);
                  const prevUserMsg = messages[currentIndex - 1];
                  const textToSend = prevUserMsg?.text && prevUserMsg.text !== '[Image Attached]'
                    ? prevUserMsg.text
                    : (messages[messages.length - 2]?.text || 'Can you give me another recommendation?');
                  handleSend(textToSend);
                }} style={styles.actionIcon}>
                  <RotateCw size={20} color="#444" strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => copyToClipboard(item.text)} style={styles.actionIcon}>
                  <Copy size={20} color="#444" strokeWidth={1.5} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert('More Options', 'Coming soon!')} style={styles.actionIcon}>
                  <MoreVertical size={20} color="#444" strokeWidth={1.5} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => Alert.alert('Voice', 'Text-to-speech coming soon!')} style={styles.actionIcon}>
                <Volume2 size={20} color="#444" strokeWidth={1.5} />
              </TouchableOpacity>
            </View>
          )}
          <View style={{ height: 10 }} />
        </View>
      );
    }
  }, [messages, handleFeedback, handleSend, copyToClipboard]);

  const isChatActive = messages.length > 0;

  return (
    <SafeAreaView style={[styles.safeArea, isChatActive && { backgroundColor: '#FFFFFF' }]}>
      {/* Show video ONLY if chat is not active (no messages) */}
      {!isChatActive && (
        <>
          <Video
            source={bgVideo}
            style={StyleSheet.absoluteFillObject}
            resizeMode={ResizeMode.COVER}
            shouldPlay
            isLooping
            isMuted
          />
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
        </>
      )}

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <Reanimated.View style={{ flex: 1 }} entering={FadeIn.duration(400).delay(100)}>
          <View style={styles.innerContainer}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <TouchableOpacity style={styles.headerIcon} onPress={() => router.back()}>
                  <Image source={arrowIcon} style={{ width: 24, height: 24 }} resizeMode="contain" />
                </TouchableOpacity>
              </View>

              <View style={styles.headerRight}>
                {isChatActive && (
                  <TouchableOpacity style={[styles.headerIcon, { marginRight: 8 }]} onPress={handleNewChat}>
                    <SquarePen size={20} color="#000" strokeWidth={1.5} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.headerIcon} onPress={toggleDrawer}>
                  <Image source={groupIcon} style={{ width: 18, height: 18 }} resizeMode="contain" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Main Content Area */}
            <View style={styles.content}>
              {isLoadingChat ? (
                <View style={styles.centerContent}>
                  <ActivityIndicator size="large" color="#000" />
                </View>
              ) : !isChatActive ? (
                // Empty State (Video BG + Welcome Text)
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                  <View style={styles.centerContent}>
                    <Image source={vecIcon} style={styles.centerImage} resizeMode="contain" />
                    <Text style={styles.welcomeText}>
                      What's the{'\n'}vibe, {firstName}?
                    </Text>
                  </View>
                </TouchableWithoutFeedback>
              ) : (
                // Active Chat State (Messages List)
                <FlatList
                  ref={flatListRef}
                  data={messages}
                  keyExtractor={(item, index) => item.id + '-' + index}
                  renderItem={renderMessage}
                  contentContainerStyle={styles.messagesList}
                  keyboardShouldPersistTaps="handled"
                  keyboardDismissMode="on-drag"
                  showsVerticalScrollIndicator={false}
                  onScroll={(e) => {
                    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
                    const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 50;
                    setIsAutoScrollEnabled(isAtBottom);
                    setShowScrollButton(!isAtBottom && contentSize.height > layoutMeasurement.height);
                  }}
                  onContentSizeChange={() => {
                    if (isAutoScrollEnabled) {
                      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
                    }
                  }}
                  onLayout={() => {
                    if (isAutoScrollEnabled) {
                      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
                    }
                  }}
                  refreshControl={
                    <RefreshControl
                      refreshing={isRefreshing}
                      onRefresh={onRefresh}
                      tintColor="#000"
                      colors={["#000"]}
                    />
                  }
                  ListFooterComponent={() => (
                    <View style={{ paddingBottom: 40 }}>
                      {isTyping && <TypingIndicator />}
                      <Text style={styles.disclaimerText}>Tailo is AI can make mistakes.</Text>
                    </View>
                  )}
                />
              )}
            </View>
          </View>

          {isChatActive && showScrollButton && (
            <View style={styles.fabContainer}>
              <TouchableOpacity
                style={styles.fabButton}
                onPress={() => flatListRef.current?.scrollToEnd({ animated: true })}
              >
                <ArrowDown size={20} color="#000" />
              </TouchableOpacity>
            </View>
          )}

          {/* Input Area */}
          <View style={styles.inputSection}>
            <View style={[styles.inputPill]}>
              <TouchableOpacity style={styles.plusButton} onPress={handleImagePick}>
                <Plus size={36} color="#000000" strokeWidth={1} />
              </TouchableOpacity>

              <TextInput
                style={[styles.input, { fontSize: inputText.length === 0 ? 22 : 18 }]}
                placeholder="Ask Tailo"
                placeholderTextColor="#888"
                value={inputText}
                onChangeText={setInputText}
                multiline={true}
                onFocus={() => {
                  setIsAutoScrollEnabled(true);
                  setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 150);
                }}
              />

              {abortController ? (
                <TouchableOpacity style={styles.sendButtonInner} onPress={stopGeneration}>
                  <Square size={18} color="#FFF" fill="#FFF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.sendButtonInner} onPress={() => handleSend()}>
                  <ArrowUp size={22} color="#FFF" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <RecommendationModal
            recommendations={activeRecommendations}
            onClose={() => setActiveRecommendations(null)}
          />
        </Reanimated.View>
      </KeyboardAvoidingView>

      <ChatDrawer
        isOpen={isDrawerOpen}
        slideAnim={slideAnim}
        onClose={toggleDrawer}
        onNewChat={handleNewChat}
        onSelectConversation={loadConversation}
        user={user}
        activeConversationId={activeConversationId}
      />
    </SafeAreaView>
  );
}

const TypingIndicator = () => {
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => setDotCount(c => (c % 3) + 1), 400);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.botMessageContainer}>
      <MetallicShimmerText
        text={`Thinking${'.'.repeat(dotCount)}`}
        style={styles.botMessageText}
        shimmerColor="dark"
        baseTextColor="#000000"
      />
    </View>
  );
};

const TypewriterText = React.memo(({ text, isGenerating, onComplete }: { text: string, isGenerating?: boolean, onComplete?: () => void }) => {
  const safeText = text || '';
  const [displayedText, setDisplayedText] = useState('');
  const indexRef = useRef(0);
  const hasCompletedRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const tick = () => {
      if (indexRef.current < safeText.length) {
        const diff = safeText.length - indexRef.current;
        const chunkSize = diff > 20 ? 2 : 1;
        indexRef.current = Math.min(indexRef.current + chunkSize, safeText.length);
        setDisplayedText(safeText.slice(0, indexRef.current));
        timerRef.current = setTimeout(tick, 30);
      }
    };

    // Only start ticking if there's new text to show
    if (indexRef.current < safeText.length) {
      tick();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [safeText]);

  // Separate effect for completion callback
  useEffect(() => {
    if (isGenerating === false && indexRef.current >= safeText.length && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      if (onComplete) onComplete();
    }
  }, [isGenerating, displayedText, safeText, onComplete]);

  // Auto-close markdown tags so they render formatted while typing instead of showing raw stars
  const getFormattedText = (text: string) => {
    let result = text.replace(/🔗/g, '');

    // 1. Temporarily remove trailing whitespace for correct tag closure
    const trailingWhitespaceMatch = result.match(/\s+$/);
    const trailingWhitespace = trailingWhitespaceMatch ? trailingWhitespaceMatch[0] : '';
    if (trailingWhitespace) {
      result = result.substring(0, result.length - trailingWhitespace.length);
    }

    // 2. Strip dangling trailing markdown characters that cause visual glitches during typing
    result = result.replace(/[*_`]+$/, '');

    // 3. Count ** for bold
    const boldCount = (result.match(/\*\*/g) || []).length;
    if (boldCount % 2 !== 0) {
      result += '**';
    }

    // 4. Check for unclosed single * (ignoring ** and list bullet points)
    const listStarsCount = (result.match(/(^|\n)\s*\*(?=\s)/g) || []).length;
    const singleStars = (result.match(/\*/g) || []).length - (boldCount * 2) - listStarsCount;
    if (singleStars % 2 !== 0) {
      result += '*';
    }

    // 5. Check for unclosed backticks
    const backticks = (result.match(/`/g) || []).length;
    if (backticks % 2 !== 0) {
      result += '`';
    }

    // 6. Restore trailing whitespace
    result += trailingWhitespace;

    return result;
  };

  // While typing, use Markdown. The width: '100%' on the parent container should prevent the flex layout bugs
  // that were previously causing text to overlap during partial parsing.
  return <Markdown rules={markdownRules as any} style={markdownStyles}>{getFormattedText(displayedText)}</Markdown>;
});

const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 17,
    color: '#1E1E1E',
    fontFamily: 'Inter_400Regular',
    lineHeight: 26,
    letterSpacing: 0.3,
  },
  strong: {
    fontWeight: 'bold',
  },
  em: {
    fontStyle: 'italic',
  },
  p: {
    marginTop: 0,
    marginBottom: 8,
  },
  list_item: {
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet_list: {
    marginBottom: 8,
  },
  hr: {
    backgroundColor: '#E0E0E0',
    height: 1,
    marginVertical: 16,
    width: '100%',
  },
  link: {
    color: '#1E1E1E',
    fontFamily: 'Inter_600Medium',
    fontWeight: 'bold',
  },
  hollowCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#1E1E1E',
    marginRight: 12,
    marginTop: 8,
  }
});

const markdownRules = {
  link: (node: any, children: any, parent: any, styles: any) => {
    return (
      <Text
        key={node.key}
        style={styles.link}
        onPress={() => {
          let url = node.attributes.href;
          if (!url) return;
          if (url.startsWith('/')) {
            router.push(url);
            return;
          }
          if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
          }
          Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
        }}
      >
        {children}
      </Text>
    );
  },
  bullet_list_icon: () => null,
  list_item: (node: any, children: any, parent: any, styles: any) => {
    return (
      <View key={node.key} style={styles.list_item}>
        <View style={styles.hollowCircle} />
        <View style={{ flex: 1 }}>
          {children}
        </View>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: 'transparent' },
  container: { flex: 1, backgroundColor: 'transparent' },
  innerContainer: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, marginTop: Platform.OS === 'android' ? 24 : 0, zIndex: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: {
    padding: 8, backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 20, justifyContent: 'center', alignItems: 'center',
  },
  content: { flex: 1 },
  centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  centerImage: { width: 48, height: 48, marginBottom: 20, tintColor: '#111111' },
  welcomeText: {
    fontSize: 32, fontWeight: '400', color: '#000000', fontFamily: 'Inter_400Regular',
    textAlign: 'center', lineHeight: 40, textShadowColor: 'rgba(255, 255, 255, 0.6)',
    textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 8,
  },
  messagesList: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },
  userMessageContainer: { alignItems: 'flex-end', marginBottom: 24 },
  userMessageBubble: {
    backgroundColor: '#F0F0F0', paddingHorizontal: 18, paddingVertical: 14,
    borderRadius: 24, maxWidth: '85%',
  },
  userMessageText: { fontSize: 17, color: '#000000', fontFamily: 'Inter_400Regular', lineHeight: 26, letterSpacing: 0.2 },
  botMessageContainer: { marginBottom: 24, width: '100%' },
  botMessageText: { fontSize: 16, color: '#000000', fontFamily: 'Inter_400Regular', lineHeight: 24, paddingHorizontal: 4 },
  botActionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 16 },
  botActionLeft: { flexDirection: 'row', alignItems: 'center' },
  actionIcon: { padding: 8, marginRight: 4 },
  disclaimerText: { textAlign: 'left', fontSize: 14, color: '#888888', fontFamily: 'Inter_400Regular', marginBottom: 15 },
  inputSection: { paddingHorizontal: 16, paddingBottom: Platform.OS === 'ios' ? 16 : 24, backgroundColor: 'transparent' },
  inputPill: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 40, minHeight: 72, paddingLeft: 12, paddingRight: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  inputPillActive: { backgroundColor: '#F8F9FA', shadowOpacity: 0, elevation: 0, borderWidth: 1, borderColor: '#E5E5E5' },
  plusButton: { padding: 4, marginRight: 4, justifyContent: 'center', alignItems: 'center' },
  input: { flex: 1, minHeight: 40, maxHeight: 120, color: '#000000', fontFamily: 'Inter_400Regular', paddingVertical: 8, marginLeft: 8 },
  sendButtonInner: { backgroundColor: '#000000', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  fabContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 110,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  fabButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Drawer Styles
  drawerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 99 },
  drawerContainer: {
    position: 'absolute', top: 0, bottom: 0, right: 0, width: width * 0.75,
    backgroundColor: '#FFFFFF', zIndex: 100, shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 10,
  },
  drawerSafeArea: { flex: 1 },
  drawerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: Platform.OS === 'android' ? 24 : 0, paddingHorizontal: 20 },
  drawerTitle: { fontSize: 24, fontWeight: 'bold', color: '#000' },
  drawerMenuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
  drawerMenuText: { fontSize: 16, color: '#000', marginLeft: 16 },
  newChatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  newChatText: { fontSize: 16, color: '#000', marginLeft: 16, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 8, marginHorizontal: 16 },
  drawerSectionTitle: { fontSize: 14, fontWeight: '600', color: '#888', marginLeft: 16, marginBottom: 8, marginTop: 8 },
  drawerHistoryItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  drawerHistoryText: { fontSize: 15, color: '#333' },
  drawerEmptyText: { fontSize: 14, color: '#999', marginLeft: 16, fontStyle: 'italic', marginTop: 10 },
  skeletonBar: { height: 20, backgroundColor: '#E0E0E0', borderRadius: 4, marginBottom: 12 },
});
