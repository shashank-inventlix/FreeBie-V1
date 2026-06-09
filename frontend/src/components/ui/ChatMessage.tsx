import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import useTheme from '../../hooks/useTheme';
import { Bot, User } from 'lucide-react-native';

export interface ChatMessageProps {
  id: string;
  text: string;
  sender: 'user' | 'tailo';
  timestamp?: Date;
}

export default function ChatMessage({ text, sender }: ChatMessageProps) {
  const { colors } = useTheme();
  const isUser = sender === 'user';

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.botContainer]}>
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          <Bot size={16} color={colors.primary} />
        </View>
      )}
      
      <View 
        style={[
          styles.bubble, 
          isUser ? { backgroundColor: colors.primary } : { backgroundColor: colors.surface },
          isUser ? styles.userBubble : styles.botBubble
        ]}
      >
        <Text style={[
          styles.text, 
          { color: isUser ? '#FFFFFF' : colors.text }
        ]}>
          {text}
        </Text>
      </View>
      
      {isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.surface }]}>
          <User size={16} color={colors.textSecondary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
    maxWidth: '100%',
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  botContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '75%',
    borderRadius: 20,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  botBubble: {
    borderBottomLeftRadius: 4,
  },
  text: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
});
