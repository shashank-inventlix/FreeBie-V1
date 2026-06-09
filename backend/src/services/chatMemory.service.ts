import { ChatMessage } from '../models/ChatMessage';
import { ChatConversation } from '../models/ChatConversation';

/**
 * Service to handle memory, context extraction, and auto-titling for conversations.
 */
export class ChatMemoryService {
  /**
   * Generates a title for a new conversation based on the first user message.
   * This would typically call an LLM with a specific prompt, but for simplicity
   * we can use a mock or a direct quick prompt.
   */
  static async generateConversationTitle(conversationId: string, firstMessage: string): Promise<string> {
    try {
      // In a real production scenario, call a fast, cheap LLM model here (e.g. Gemini Flash)
      // For now, we simulate title generation by extracting keywords or truncating
      const generatedTitle = firstMessage.split(' ').slice(0, 5).join(' ') + '...';
      
      await ChatConversation.findByIdAndUpdate(conversationId, { title: generatedTitle });
      return generatedTitle;
    } catch (error) {
      console.error('Failed to generate conversation title:', error);
      return 'New Conversation';
    }
  }

  /**
   * Loads the full conversation history from the database to be fed into the LLM.
   */
  static async loadConversationHistory(conversationId: string) {
    const messages = await ChatMessage.find({ conversation_id: conversationId }).sort({ createdAt: 1 });
    
    // Format for Gemini/Mistral context and ensure alternating roles
    const formatted: { role: 'user' | 'model', parts: { text: string }[] }[] = [];
    for (const msg of messages) {
      const role = msg.role === 'user' ? 'user' : 'model';
      const content = msg.content || ' '; // Fallback to avoid empty content
      
      if (formatted.length === 0) {
        if (role === 'model') {
          // Gemini requires the first message to be user, so if it's model, we insert a dummy user message
          formatted.push({ role: 'user', parts: [{ text: 'Hello' }] });
        }
        formatted.push({ role, parts: [{ text: content }] });
      } else {
        const last = formatted[formatted.length - 1];
        if (last.role === role) {
          // Combine adjacent messages with the same role
          last.parts[0].text += '\n\n' + content;
        } else {
          formatted.push({ role, parts: [{ text: content }] });
        }
      }
    }
    
    return formatted;
  }

  /**
   * Extracts context and preferences (Occasion, Budget, Style) from the conversation.
   * In the future, this will run async to update User Profile preferences.
   */
  static async extractContextAndPreferences(userId: string, conversationId: string) {
    // TODO: Connect to LLM to run extraction prompt over the recent messages
    // Update User Profile or create a Context record
    console.log(`Extracting context for user ${userId} on conversation ${conversationId}`);
  }
}
