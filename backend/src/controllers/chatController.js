import Chat from '../models/Chat.js';
import { getGeminiResponse, isAIConfigured } from '../utils/gemini.js';

// @desc    Send a message to the AI chatbot
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }

    const trimmed = message.trim();

    if (trimmed.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long (maximum 1000 characters)',
      });
    }

    // Recent turns for this user only, so follow-up questions keep their context.
    const history = await Chat.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(8)
      .select('userMessage aiResponse')
      .lean();

    const aiResponse = await getGeminiResponse(trimmed, history.reverse());

    const chat = await Chat.create({
      userId: req.user._id,
      userMessage: trimmed,
      aiResponse,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: chat._id,
        userMessage: chat.userMessage,
        aiResponse: chat.aiResponse,
        createdAt: chat.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in user's chat history
// @route   GET /api/chat/history
// @access  Private
export const getChatHistory = async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id })
      .sort({ createdAt: 1 })
      .select('userMessage aiResponse createdAt');

    res.status(200).json({
      success: true,
      count: chats.length,
      aiConfigured: isAIConfigured(),
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear the logged-in user's chat history
// @route   DELETE /api/chat/history
// @access  Private
export const clearChatHistory = async (req, res, next) => {
  try {
    const { deletedCount } = await Chat.deleteMany({ userId: req.user._id });

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully',
      deletedCount,
    });
  } catch (error) {
    next(error);
  }
};
