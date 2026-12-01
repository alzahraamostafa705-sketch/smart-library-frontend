import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    fetchBooks,
    updateBookById,
    deleteBookById,
    getBookCoverSrc,
} from "../services/api";

export default function BooksCatalog({ user }) {
    const [books, setBooks] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // State for editing an existing book (Librarian)
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editAuthor, setEditAuthor] = useState("");
    const [editCategory, setEditCategory] = useState("");
    const [editCopies, setEditCopies] = useState(1);

    const isLibrarian = user?.role === "Librarian";

    const loadBooks = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await fetchBooks({ search: searchTerm, category: selectedCategory });
            const list = Array.isArray(data) ? data : data.books || [];
            setBooks(list);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBooks();
    }, [searchTerm, selectedCategory]);

    const categories = ["All", ...new Set(books.map((b) => b.category).filter(Boolean))];

    const startEditing = (book) => {
        setEditingId(book.id);
        setEditTitle(book.title || "");
        setEditAuthor(book.author || "");
        setEditCategory(book.category || "");
        setEditCopies(book.copies ?? 1);
    };

    const handleSaveEdit = async (e, id) => {
        e.preventDefault();
        if (!editTitle.trim() || !editAuthor.trim()) return;

        setError("");
        try {
            const updated = await updateBookById(id, {
                title: editTitle.trim(),
                author: editAuthor.trim(),
                category: editCategory.trim() || "General",
                copies: Number(editCopies) >= 0 ? Number(editCopies) : 0,
            });
            const updatedBook = updated.book || updated;
            setBooks((prev) =>
                prev.map((book) => (book.id === id ? { ...book, ...updatedBook } : book))
            );
            setEditingId(null);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (id, title) => {
        if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

        setError("");
        try {
            await deleteBookById(id);
            setBooks((prev) => prev.filter((book) => book.id !== id));
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Books Catalog</h2>

            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="Search by title or author..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ padding: "8px", minWidth: "240px" }}
                />

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ padding: "8px" }}
                >
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            {loading && <p>Loading books...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}

            {!loading && books.length === 0 ? (
                <p>No books match your search or selected category.</p>
            ) : (
                books.map((book) => (
                    <div
                        key={book.id}
                        style={{
                            border: "1px solid #ddd",
                            padding: "12px",
                            marginBottom: "12px",
                            borderRadius: "6px",
                        }}
                    >
                        {editingId === book.id && isLibrarian ? (
                            <form
                                onSubmit={(e) => handleSaveEdit(e, book.id)}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "8px",
                                    maxWidth: "400px",
                                }}
                            >
                                <h4>Edit Book</h4>
                                <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    placeholder="Book Title"
                                    required
                                />
                                <input
                                    type="text"
                                    value={editAuthor}
                                    onChange={(e) => setEditAuthor(e.target.value)}
                                    placeholder="Author"
                                    required
                                />
                                <input
                                    type="text"
                                    value={editCategory}
                                    onChange={(e) => setEditCategory(e.target.value)}
                                    placeholder="Category"
                                />
                                <input
                                    type="number"
                                    min="0"
                                    value={editCopies}
                                    onChange={(e) => setEditCopies(e.target.value)}
                                    placeholder="Copies"
                                />
                                <div style={{ display: "flex", gap: "8px" }}>
                                    <button type="submit">Save</button>
                                    <button type="button" onClick={() => setEditingId(null)}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div>
                                {book.coverUrl && (
                                    <img
                                        src={getBookCoverSrc(book.coverUrl)}
                                        alt={book.title}
                                        style={{
                                            width: "90px",
                                            height: "120px",
                                            objectFit: "cover",
                                            marginBottom: "8px",
                                        }}
                                    />
                                )}
                                <h3>{book.title}</h3>
                                <p>
                                    <strong>Author:</strong> {book.author} | <strong>Category:</strong>{" "}
                                    {book.category}
                                </p>
                                <p>
                                    <strong>Available Copies:</strong> {book.copies} (
                                    {book.copies > 0 ? "Available" : "Out of Stock"})
                                </p>

                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px",
                                        alignItems: "center",
                                        marginTop: "8px",
                                    }}
                                >
                                    <Link to={`/books/${book.id}`}>View Details</Link>
                                    {isLibrarian && (
                                        <>
                                            <button onClick={() => startEditing(book)}>Edit</button>
                                            <button
                                                onClick={() => handleDelete(book.id, book.title)}
                                                style={{ color: "red" }}
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}