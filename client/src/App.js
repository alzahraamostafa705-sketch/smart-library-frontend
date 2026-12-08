import './styles.css';
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useState } from "react";
import { getStoredUser, setToken, setStoredUser } from "./services/api";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import BooksCatalog from "./pages/BooksCatalog";
import SingleItem from "./pages/SingleItem";
import AddBook from "./pages/AddBook";
import Cart from "./pages/Cart";
import Reservations from "./pages/Reservations";
import Loans from "./pages/Loans";
import DatabaseRecords from "./pages/DatabaseRecords";

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [cartItems, setCartItems] = useState([]);

  const isLibrarian = currentUser?.role === "Librarian";

  const handleAddToCart = (book) => {
    setCartItems((prev) => [...prev, book]);
  };

  const handleRemoveFromCart = (indexToRemove) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleLogout = () => {
    setToken(null);
    setStoredUser(null);
    setCurrentUser(null);
    setCartItems([]);
  };

  return (
    <Router>
      <nav
        style={{
          padding: "12px",
          borderBottom: "1px solid #ccc",
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Link to="/">Home</Link>
        <Link to="/books">Books</Link>
        {isLibrarian && <Link to="/add-book">Add Book</Link>}
        {isLibrarian && <Link to="/records">Database Records</Link>}
        {!isLibrarian && <Link to="/cart">Cart ({cartItems.length})</Link>}
        {currentUser && <Link to="/reservations">Reservations</Link>}
        {currentUser && (
          <Link to="/loans">{isLibrarian ? "Loans" : "My Loans"}</Link>
        )}
        {!currentUser ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            <Link to="/profile">Profile ({currentUser.name || currentUser.role})</Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </nav>

      <Routes>
        <Route
          path="/"
          element={
            <div style={{ padding: "20px" }}>
              <h1>Smart Library & E-Library</h1>
              <p>
                Browse books, search by title or author, upload covers, leave reviews,
                and reserve books.
              </p>
              <Link to="/books">Browse Books</Link>
            </div>
          }
        />
        <Route path="/books" element={<BooksCatalog user={currentUser} />} />
        <Route
          path="/books/:id"
          element={<SingleItem onAddToCart={handleAddToCart} />}
        />
        <Route path="/add-book" element={<AddBook user={currentUser} />} />
        <Route path="/records" element={<DatabaseRecords user={currentUser} />} />
        <Route
          path="/cart"
          element={
            <Cart
              cartItems={cartItems}
              onRemoveItem={handleRemoveFromCart}
              onClearCart={handleClearCart}
              user={currentUser}
            />
          }
        />
        <Route
          path="/reservations"
          element={<Reservations user={currentUser} />}
        />
        <Route path="/loans" element={<Loans user={currentUser} />} />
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
          element={
            <Profile user={currentUser} onUpdateUser={(u) => setCurrentUser(u)} />
          }
        />
      </Routes>
    </Router>
  );
}