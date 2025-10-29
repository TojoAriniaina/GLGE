const Book = require('../models/Book');
const BookCategory = require('../models/BookCategory');

exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().populate('category');
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération livres', error: error.message });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category');
    if (!book) {
      return res.status(404).json({ message: 'Livre non trouvé' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération livre', error: error.message });
  }
};

exports.createBook = async (req, res) => {
  try {
    const { title, author, isbn, category, description, publishedYear, publisher, pages, language, copies, availableCopies, status } = req.body;

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({ message: 'ISBN déjà utilisé' });
    }

    // Find category by name
    const bookCategory = await BookCategory.findOne({ name: category });
    if (!bookCategory) {
      return res.status(400).json({ message: 'Catégorie invalide' });
    }

    const book = new Book({
      title,
      author,
      isbn,
      category: bookCategory._id,
      description,
      publishedYear,
      publisher,
      pages,
      language,
      copies,
      availableCopies,
      status
    });

    await book.save();
    await book.populate('category');
    res.status(201).json({ book });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création livre', error: error.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // If category is provided as string, find the ObjectId
    if (updateData.category && typeof updateData.category === 'string') {
      const bookCategory = await BookCategory.findOne({ name: updateData.category });
      if (!bookCategory) {
        return res.status(400).json({ message: 'Catégorie invalide' });
      }
      updateData.category = bookCategory._id;
    }

    const book = await Book.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate('category');
    if (!book) {
      return res.status(404).json({ message: 'Livre non trouvé' });
    }
    res.json({ book });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour livre', error: error.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Livre non trouvé' });
    }
    res.json({ message: 'Livre supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression livre', error: error.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await BookCategory.find();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération catégories', error: error.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const existingCategory = await BookCategory.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({ message: 'Catégorie déjà existante' });
    }

    const category = new BookCategory({ name, description });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Erreur création catégorie', error: error.message });
  }
};
