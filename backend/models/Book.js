const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true, unique: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'BookCategory', required: true },
  description: { type: String },
  publishedYear: { type: Number },
  publisher: { type: String },
  pages: { type: Number },
  language: { type: String, default: 'Français' },
  copies: { type: Number, required: true, default: 1 },
  availableCopies: { type: Number, required: true, default: 1 },
  status: { type: String, enum: ['available', 'borrowed', 'reserved', 'maintenance', 'lost'], default: 'available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Book', bookSchema);
