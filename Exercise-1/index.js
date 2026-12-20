const express = require('express');
const app = express();
const PORT = 3000;

// Middleware u oggolaanaya Express inuu akhriyo xogta JSON-ka ah ee soo dhacda
app.use(express.json());

// Xogta buugaagta ee ku kaydsan memory-ga
let books = [
  { id: 1, title: 'Atomic Habits', author: 'James Clear' },
  { id: 2, title: 'Deep Work', author: 'Cal Newport' }
];

// ==========================================
// 1. READ ALL: Soo qaado dhammaan buugaagta
// ==========================================
app.get('/books', (req, res) => {
  res.status(200).json(books);
});

// ==========================================
// 2. READ ONE: Soo qaado hal buug adigoo isticmaalaya ID-giisa
// ==========================================
app.get('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const book = books.find(b => b.id === bookId);

  if (!book) {
    return res.status(404).json({ message: 'Buuggaas lama helin!' });
  }

  res.status(200).json(book);
});

// ==========================================
// 3. CREATE: Ku dar buug cusub liiska
// ==========================================
app.post('/books', (req, res) => {
  const { title, author } = req.body;

  // Hubi in title iyo author la soo geliyay
  if (!title || !author) {
    return res.status(400).json({ message: 'Fadlan soo geli title iyo author labadaba.' });
  }

  // Samee ID cusub
  const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;

  const newBook = {
    id: newId,
    title,
    author
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// ==========================================
// 4. UPDATE: Wax ka beddel buug hore u jiray
// ==========================================
app.put('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const book = books.find(b => b.id === bookId);

  if (!book) {
    return res.status(404).json({ message: 'Buugga la rabay in wax laga beddelo lama helin!' });
  }

  const { title, author } = req.body;

  // Cusboonaysii haddii xog cusub la soo diray
  if (title) book.title = title;
  if (author) book.author = author;

  res.status(200).json(book);
});

// ==========================================
// 5. DELETE: Ka tirtir buug liiska
// ==========================================
app.delete('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ message: 'Buugga la rabay in la tirtiro lama helin!' });
  }

  const deletedBook = books.splice(bookIndex, 1);
  res.status(200).json({ 
    message: 'Buugga si guul leh ayaa loo tirtiray.', 
    book: deletedBook[0] 
  });
});

// Kici server-ka
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});