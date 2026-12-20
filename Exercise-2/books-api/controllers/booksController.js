const mongoose = require('mongoose');
const Book = require('../models/Book');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /books - Create a new book
exports.createBook = async (req, res) => {
  try {
    const { title, author, publishedYear, genre } = req.body;

    const book = await Book.create({
      title,
      author,
      publishedYear,
      genre,
    });

    return res.status(201).json({
      message: 'Book created successfully',
      data: book,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /books - Get all books
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return res.status(200).json({
      count: books.length,
      data: books,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /books/:id - Get a single book
exports.getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID format' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({ data: book });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /books/:id - Update a book
exports.updateBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID format' });
    }

    const updatedBook = await Book.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({
      message: 'Book updated successfully',
      data: updatedBook,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Validation failed',
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /books/:id - Delete a book
exports.deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID format' });
    }

    const deletedBook = await Book.findByIdAndDelete(id);
    if (!deletedBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({
      message: 'Book deleted successfully',
      data: deletedBook,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};