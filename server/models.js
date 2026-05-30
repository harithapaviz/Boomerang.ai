/**
 * Boomerang.ai Mongoose Schemas
 */
const mongoose = require('mongoose');

// Recipe cookbook schema
const recipeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  tag: { type: String, required: true },
  category: { type: String, required: true },
  desc: { type: String, required: true },
  code: { type: String, required: true }
});

// Saved client files/scripts schema
const scriptSchema = new mongoose.Schema({
  title: { type: String, required: true, default: 'untitled' },
  language: { type: String, required: true, default: 'javascript' },
  code: { type: String, required: true },
  savedAt: { type: Date, default: Date.now }
});

// Conversations history message schema
const chatMessageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = {
  Recipe: mongoose.model('Recipe', recipeSchema),
  Script: mongoose.model('Script', scriptSchema),
  ChatMessage: mongoose.model('ChatMessage', chatMessageSchema)
};
