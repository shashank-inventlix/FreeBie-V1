import { Request, Response } from 'express';
import { ChatConversation } from '../models/ChatConversation';
import { ChatMessage } from '../models/ChatMessage';
import { ProductInteraction } from '../models/ProductInteraction';
import { AIProviderService } from '../services/aiProvider.service';
import { ChatMemoryService } from '../services/chatMemory.service';
import { SkinToneAnalysis } from '../models/SkinToneAnalysis';
import { UserProfile } from '../models/UserProfile';
import { chatEvents, CHAT_EVENTS, ImageUploadPayload } from '../events/chat.events';
// Mongoose removed as unused

export class ChatController {

  static async startNewConversation(req: Request, res: Response) {
    try {
      // Assuming req.user is set by auth middleware
      const userId = (req as any).user?._id || '000000000000000000000000'; // Fallback for testing if no auth middleware

      const newConversation = new ChatConversation({
        user_id: userId,
        title: 'New Conversation',
      });
      await newConversation.save();

      return res.status(201).json({ success: true, data: newConversation });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to start conversation' });
    }
  }

  static async sendMessage(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { conversation_id, content } = req.body;

      if (!conversation_id || !content) {
        return res.status(400).json({ success: false, message: 'conversation_id and content are required' });
      }

      // Verify ownership
      const conversation = await ChatConversation.findOne({ _id: conversation_id, user_id: userId });
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found or unauthorized' });
      }

      // Save user message
      const userMessage = new ChatMessage({
        conversation_id,
        role: 'user',
        content,
      });
      await userMessage.save();

      // Update conversation timestamp
      conversation.last_message_at = new Date();
      await conversation.save();

      // If it's the first message, generate a title
      const messageCount = await ChatMessage.countDocuments({ conversation_id });
      if (messageCount === 1) {
        // Run title generation asynchronously
        ChatMemoryService.generateConversationTitle(conversation_id, content);
      }

      // Load history
      const history = await ChatMemoryService.loadConversationHistory(conversation_id);

      // We don't want to pass the just-saved user message in the history if the API expects it separately, 
      // but Gemini startChat expects history, and we can pass the prompt separately.
      // So we pop the last message (the user prompt) from the history array
      const promptData = history.pop();
      const prompt = promptData?.parts[0].text || content;

      // Get response from AI
      const aiResponse = await AIProviderService.generateResponse(prompt, history);

      // Save AI Response to DB
      const botMessage = new ChatMessage({
        conversation_id: conversation_id,
        role: 'model',
        content: aiResponse.text,
        metadata: {
          provider: aiResponse.provider,
          recommendations: aiResponse.recommendations
        }
      });
      await botMessage.save();

      // Update conversation provider if it changed
      if (conversation.provider_used !== aiResponse.provider) {
        conversation.provider_used = aiResponse.provider;
        await conversation.save();
      }

      // Trigger context extraction async
      ChatMemoryService.extractContextAndPreferences(userId, conversation_id);

      return res.status(200).json({ success: true, data: botMessage });
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message || 'Failed to process message' });
    }
  }

  static async sendImageMessage(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { conversation_id } = req.body;

      if (!req.file || !conversation_id) {
        return res.status(400).json({ success: false, message: 'Image file and conversation_id are required' });
      }

      const conversation = await ChatConversation.findOne({ _id: conversation_id, user_id: userId });
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }

      // Create a SkinToneAnalysis pending record
      const analysisRecord = new SkinToneAnalysis({
        user_id: userId,
        conversation_id,
        status: 'pending'
      });
      await analysisRecord.save();

      // Create user message (we can just put [Image] as content, frontend handles rendering attachments)
      const userMessage = new ChatMessage({
        conversation_id,
        role: 'user',
        content: '[Image Attached]',
      });
      await userMessage.save();

      // Emit event for worker
      const payload: ImageUploadPayload = {
        analysisId: analysisRecord._id.toString(),
        messageId: userMessage._id.toString(),
        userId: userId.toString(),
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        filename: req.file.originalname || 'upload.jpg'
      };
      chatEvents.emit(CHAT_EVENTS.IMAGE_UPLOADED, payload);

      // Return immediately to unblock frontend
      return res.status(200).json({
        success: true,
        data: {
          message_id: userMessage._id,
          analysis_id: analysisRecord._id
        }
      });
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message || 'Failed to process image message' });
    }
  }

  static async streamMessage(req: Request, res: Response) {
    try {
      const { conversation_id, content, analysis_id, use_voice } = req.body;
      const userId = (req as any).user?._id || '000000000000000000000000';

      if (!conversation_id) {
        return res.status(400).json({ success: false, message: 'Missing conversation_id' });
      }

      const conversation = await ChatConversation.findOne({ _id: conversation_id, user_id: userId });
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }

      // If content is provided, save it. Otherwise, assume this stream is a follow-up to an image message
      if (content && !analysis_id) {
        const userMessage = new ChatMessage({
          conversation_id,
          role: 'user',
          content,
        });
        await userMessage.save();
      }

      conversation.last_message_at = new Date();
      await conversation.save();

      const messageCount = await ChatMessage.countDocuments({ conversation_id });
      if (messageCount === 1) {
        ChatMemoryService.generateConversationTitle(conversation_id, content);
      }

      const history = await ChatMemoryService.loadConversationHistory(conversation_id);
      const promptData = history.pop();
      // If we skipped saving content above, the last history item is the [Image Attached] message.
      // We still want to use the 'content' passed from frontend as the prompt for the AI.
      const prompt = content || promptData?.parts[0].text;

      let analysisContext: any = null;
      // Fetch consolidated UserProfile for the user
      let userProfile = await UserProfile.findOne({ user_id: userId }).lean();

      if (analysis_id) {
        let analysisRecord = await SkinToneAnalysis.findById(analysis_id);

        // Wait if still processing
        if (analysisRecord && (analysisRecord.status === 'pending' || analysisRecord.status === 'processing')) {
          await new Promise<void>((resolve, _reject) => {
            const timeout = setTimeout(() => {
              chatEvents.removeListener(CHAT_EVENTS.SKIN_ANALYSIS_COMPLETED, onComplete);
              chatEvents.removeListener(CHAT_EVENTS.ANALYSIS_FAILED, onFail);
              resolve(); // Proceed without context if timeout
            }, 30000); // 30 second timeout

            const onComplete = async (payload: any) => {
              if (payload.analysisId === analysis_id.toString()) {
                clearTimeout(timeout);
                chatEvents.removeListener(CHAT_EVENTS.SKIN_ANALYSIS_COMPLETED, onComplete);
                chatEvents.removeListener(CHAT_EVENTS.ANALYSIS_FAILED, onFail);

                // Refresh analysisRecord
                analysisRecord = await SkinToneAnalysis.findById(analysis_id);
                resolve();
              }
            };

            const onFail = (payload: any) => {
              if (payload.analysisId === analysis_id.toString()) {
                clearTimeout(timeout);
                chatEvents.removeListener(CHAT_EVENTS.SKIN_ANALYSIS_COMPLETED, onComplete);
                chatEvents.removeListener(CHAT_EVENTS.ANALYSIS_FAILED, onFail);
                resolve(); // Proceed without context on fail
              }
            };

            chatEvents.on(CHAT_EVENTS.SKIN_ANALYSIS_COMPLETED, onComplete);
            chatEvents.on(CHAT_EVENTS.ANALYSIS_FAILED, onFail);
          });
        }

        // Explicitly inject analysisRecord into userProfile in memory to avoid DB race conditions
        if (analysisRecord && analysisRecord.status === 'completed') {
          if (!userProfile) userProfile = { user_id: userId } as any;
          userProfile!.skin_tone_profile = {
            skinTone: analysisRecord.skinTone || '',
            undertone: analysisRecord.undertone || '',
            season: analysisRecord.season || '',
            confidence: analysisRecord.confidence || { tone: 0, undertone: 0 },
            dominantColors: analysisRecord.dominantColors || []
          };
        }
      }

      if (userProfile) {
        analysisContext = userProfile;
      }

      // Set headers for SSE
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      // Get response stream from AI
      const aiResponse = await AIProviderService.generateResponseStream(
        prompt,
        history,
        (chunk) => {
          res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
        },
        (recommendations) => {
          res.write(`data: ${JSON.stringify({ recommendations })}\n\n`);
        },
        (toolName) => {
          res.write(`data: ${JSON.stringify({ tool: toolName })}\n\n`);
        },
        analysisContext
      );

      // Save AI Response to DB
      const botMessage = new ChatMessage({
        conversation_id: conversation_id,
        role: 'model',
        content: aiResponse.text,
        metadata: {
          provider: aiResponse.provider,
          recommendations: aiResponse.recommendations
        }
      });
      botMessage.markModified('metadata');
      await botMessage.save();

      // If we used analysis context, cache the recommendation
      if (analysisContext) {
        // We will just do it asynchronously
        import('../models/FashionRecommendation').then(({ FashionRecommendation }) => {
          FashionRecommendation.create({
            user_id: userId,
            analysis_id: analysisContext._id,
            conversation_id: conversation_id,
            recommendation: aiResponse.text
          }).catch(err => console.error('Failed to cache fashion recommendation', err));
        });
      }

      if (conversation.provider_used !== aiResponse.provider) {
        conversation.provider_used = aiResponse.provider;
        await conversation.save();
      }

      ChatMemoryService.extractContextAndPreferences(userId, conversation_id);

      // Future Voice Assistant Integration
      let audioUrl = null;
      if (use_voice) {
        // Scaffolded logic to call aiVoiceAssistant microservice
        // audioUrl = await VoiceService.generateTTS(aiResponse.text);
        audioUrl = 'https://mock-voice-assistant.freebie.com/audio/response.mp3';
      }

      // Signal completion
      res.write(`data: ${JSON.stringify({ done: true, _id: botMessage._id, audioUrl })}\n\n`);
      res.end();
      return;

    } catch (error: any) {
      console.error(error);
      res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to process message' })}\n\n`);
      res.end();
      return;
    }
  }
  static async updateFeedback(req: Request, res: Response) {
    try {
      const { message_id } = req.params;
      const { feedback } = req.body; // 'like' or 'dislike'

      const message = await ChatMessage.findById(message_id);
      if (!message) {
        return res.status(404).json({ success: false, message: 'Message not found' });
      }

      // Initialize metadata if undefined
      if (!message.metadata) message.metadata = {};
      message.metadata.feedback = feedback;
      // Tell mongoose that mixed type was modified
      message.markModified('metadata');

      await message.save();
      return res.status(200).json({ success: true, data: message });
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ success: false, message: 'Failed to update feedback' });
    }
  }

  static async getConversations(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const search = req.query.search as string;

      const filter: any = { user_id: userId, is_archived: false };
      if (search) {
        filter.title = { $regex: search, $options: 'i' };
      }

      const conversations = await ChatConversation.find(filter)
        .sort({ last_message_at: -1 })
        .skip(offset)
        .limit(limit);

      return res.status(200).json({ success: true, data: conversations });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to fetch conversations' });
    }
  }

  static async getConversation(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { id } = req.params;

      const conversation = await ChatConversation.findOne({ _id: id, user_id: userId });
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found or unauthorized' });
      }

      const messages = await ChatMessage.find({ conversation_id: id }).sort({ createdAt: 1 }).lean();

      // Fetch attachments for these messages
      const { ChatAttachment } = require('../models/ChatAttachment');
      const messageIds = messages.map(m => m._id);
      const attachments = await ChatAttachment.find({ message_id: { $in: messageIds } }).lean();

      const messagesWithAttachments = messages.map(m => {
        const attachment = attachments.find((a: any) => a.message_id.toString() === m._id.toString());
        return {
          ...m,
          attachmentUrl: attachment ? attachment.imageUrl : undefined
        };
      });

      return res.status(200).json({ success: true, data: { conversation, messages: messagesWithAttachments } });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to fetch conversation' });
    }
  }

  static async deleteConversation(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { id } = req.params;

      const conversation = await ChatConversation.findOneAndDelete({ _id: id, user_id: userId });
      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found or unauthorized' });
      }

      await ChatMessage.deleteMany({ conversation_id: id });

      return res.status(200).json({ success: true, message: 'Conversation deleted' });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to delete conversation' });
    }
  }

  static async trackProductInteraction(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { product_id, interaction_type } = req.body;

      if (!product_id || !interaction_type) {
        return res.status(400).json({ success: false, message: 'product_id and interaction_type required' });
      }

      const interaction = new ProductInteraction({
        user_id: userId,
        product_id,
        interaction_type
      });
      await interaction.save();

      return res.status(200).json({ success: true, message: 'Interaction tracked' });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to track interaction' });
    }
  }

  static async measurementCallbackStream(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { conversation_id, measurement_data, use_voice } = req.body;

      if (!conversation_id || !measurement_data) {
        return res.status(400).json({ success: false, message: 'conversation_id and measurement_data required' });
      }

      // Update UserProfile with measurement_data
      let userProfile = await UserProfile.findOneAndUpdate(
        { user_id: userId },
        {
          $set: {
            measurement_profile: measurement_data,
            'preferences.updatedAt': new Date() // just to force an update timestamp if needed
          }
        },
        { new: true, upsert: true }
      ).lean();

      // We will automatically generate a message from the user
      const autoPrompt = "I've just completed my measurement analysis! Please give me some fashion recommendations based on my newly saved sizes.";

      const userMessage = new ChatMessage({
        conversation_id,
        role: 'user',
        content: autoPrompt,
      });
      await userMessage.save();

      const conversation = await ChatConversation.findOne({ _id: conversation_id, user_id: userId });
      if (conversation) {
        conversation.last_message_at = new Date();
        await conversation.save();
      }

      const history = await ChatMemoryService.loadConversationHistory(conversation_id);

      // Set headers for SSE
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();

      // Pass userProfile to analysisContext
      const analysisContext = userProfile;

      const aiResponse = await AIProviderService.generateResponseStream(
        autoPrompt,
        history,
        (chunk) => {
          res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
        },
        (recommendations) => {
          res.write(`data: ${JSON.stringify({ recommendations })}\n\n`);
        },
        (toolName) => {
          res.write(`data: ${JSON.stringify({ tool: toolName })}\n\n`);
        },
        analysisContext
      );

      const botMessage = new ChatMessage({
        conversation_id: conversation_id,
        role: 'model',
        content: aiResponse.text,
        metadata: {
          provider: aiResponse.provider,
          recommendations: aiResponse.recommendations
        }
      });
      botMessage.markModified('metadata');
      await botMessage.save();

      if (conversation && conversation.provider_used !== aiResponse.provider) {
        conversation.provider_used = aiResponse.provider;
        await conversation.save();
      }

      // Future Voice Assistant Integration
      let audioUrl = null;
      if (use_voice) {
        // audioUrl = await VoiceService.generateTTS(aiResponse.text);
        audioUrl = 'https://mock-voice-assistant.freebie.com/audio/response.mp3';
      }

      res.write(`data: ${JSON.stringify({ done: true, _id: botMessage._id, audioUrl })}\n\n`);
      res.end();
      return;
    } catch (error: any) {
      console.error(error);
      if (!res.headersSent) {
        return res.status(500).json({ success: false, message: 'Failed to process measurement callback' });
      } else {
        res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to process measurement callback' })}\n\n`);
        res.end();
        return;
      }
    }
  }

  /**
   * Save avatar profile to MongoDB UserProfile.
   * POST /chat/profile/avatar
   */
  static async saveAvatarProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const { avatar_id, avatar_url, version, body_type, generated_at } = req.body;

      await UserProfile.findOneAndUpdate(
        { user_id: userId },
        {
          $set: {
            avatar_profile: {
              avatar_id,
              avatar_url,
              version,
              body_type,
              generated_at: generated_at ? new Date(generated_at) : new Date(),
            }
          }
        },
        { upsert: true, new: true }
      );

      return res.json({ success: true, message: 'Avatar profile saved.' });
    } catch (error: any) {
      console.error('Save avatar profile error:', error);
      return res.status(500).json({ success: false, message: 'Failed to save avatar profile.' });
    }
  }

  /**
   * Get the current user's avatar profile from MongoDB.
   * GET /chat/profile/avatar
   */
  static async getAvatarProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?._id || '000000000000000000000000';
      const userProfile = await UserProfile.findOne({ user_id: userId });

      if (!userProfile || !userProfile.avatar_profile) {
        return res.status(404).json({ success: false, message: 'No avatar profile found.' });
      }

      return res.json({ success: true, avatar_profile: userProfile.avatar_profile });
    } catch (error: any) {
      console.error('Get avatar profile error:', error);
      return res.status(500).json({ success: false, message: 'Failed to get avatar profile.' });
    }
  }
}
