import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useState } from "react";
import { initialBooks } from "./data/mockBooks";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import BooksCatalog from "./pages/BooksCatalog";
import SingleItem from "./pages/SingleItem";
import AddBook from "./pages/AddBook";
import Cart from "./pages/Cart";

export default function App() {
  const [books, setBooks] = useState(initialBooks);
  const [currentUser, setCurrentUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  const handleAddBook = (newBook) => {
    setBooks((prev) => [newBook, ...prev]);
  };

  const handleUpdateBook = (updatedBook) => {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === updatedBook.id ? { ...book, ...updatedBook } : book
      )
    );
  };

  const handleDeleteBook = (idToDelete) => {
    setBooks((prev) => prev.filter((book) => book.id !== idToDelete));
  };

  const handleAddToCart = (book) => {
    setCartItems((prev) => [...prev, book]);
  };

  const handleRemoveFromCart = (indexToRemove) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <Router>
      <nav style={{ padding: "12px", borderBottom: "1px solid #ccc", display: "flex", gap: "15px", flexWrap: "wrap" }}>
        <Link to="/">Home</Link>
        <Link to="/books">Books ({books.length})</Link>
        <Link to="/add-book">Add Book</Link>
        <Link to="/cart">Cart ({cartItems.length})</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
        <Link to="/profile">Profile</Link>
      </nav>

      <Routes>
        <Route
          path="/"
          element={
            <div style={{ padding: "20px" }}>
              <h1>Smart Library & E-Library</h1>
              <p>Browse books, search by title or author, upload covers, leave reviews, and reserve books.</p>
              <Link to="/books">Browse Books</Link>
            </div>
          }
        />
        <Route
          path="/books"
          element={
            <BooksCatalog
              books={books}
              onUpdateBook={handleUpdateBook}
              onDeleteBook={handleDeleteBook}
            />
          }
        />
        <Route
          path="/books/:id"
          element={<SingleItem books={books} onAddToCart={handleAddToCart} />}
        />
        <Route path="/add-book" element={<AddBook onAddBook={handleAddBook} />} />
        <Route
          path="/cart"
          element={
            <Cart
              cartItems={cartItems}
              onRemoveItem={handleRemoveFromCart}
              onClearCart={handleClearCart}
            />
          }
        />
        <Route
          path="/login"
          element={<Login onLoginSuccess={(u) => setCurrentUser(u)} />}
        />
        <Route
          path="/register"
          element={<Register onRegisterSuccess={(u) => setCurrentUser(u)} />}
        />
        <Route
          path="/profile"
          element={<Profile user={currentUser} onUpdateUser={(u) => setCurrentUser(u)} />}
        />
      </Routes>
    </Router>
  );
}