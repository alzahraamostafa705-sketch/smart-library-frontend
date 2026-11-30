import { useState } from "react";
import { Link } from "react-router-dom";

export default function BooksCatalog({ books, onUpdateBook, onDeleteBook }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // State for editing an existing book
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editAuthor, setEditAuthor] = useState("");
    const [editCategory, setEditCategory] = useState("");
    const [editCopies, setEditCopies] = useState(1);

    const categories = ["All", ...new Set(books.map((b) => b.category))];

    const filteredBooks = books.filter((book) => {
        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" || book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const startEditing = (book) => {
        setEditingId(book.id);
        setEditTitle(book.title);
        setEditAuthor(book.author);
        setEditCategory(book.category);
        setEditCopies(book.copies);
    };

    const handleSaveEdit = (e, id) => {
        e.preventDefault();
        if (!editTitle.trim() || !editAuthor.trim()) return;

        if (onUpdateBook) {
            onUpdateBook({
                id,
                title: editTitle.trim(),
                author: editAuthor.trim(),
                category: editCategory.trim() || "General",
                copies: Number(editCopies) >= 0 ? Number(editCopies) : 0
            });
        }
        setEditingId(null);
    };

    const handleDelete = (id, title) => {
        if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
            if (onDeleteBook) {
                onDeleteBook(id);
            }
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

            {filteredBooks.length === 0 ? (
                <p>No books match your search or selected category.</p>
            ) : (
                filteredBooks.map((book) => (
                    <div
                        key={book.id}
                        style={{ border: "1px solid #ddd", padding: "12px", marginBottom: "12px", borderRadius: "6px" }}
                    >
                        {editingId === book.id ? (
                            <form
                                onSubmit={(e) => handleSaveEdit(e, book.id)}
                                style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "400px" }}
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
                                <h3>{book.title}</h3>
                                <p>
                                    <strong>Author:</strong> {book.author} | <strong>Category:</strong> {book.category}
                                </p>
                                <p>
                                    <strong>Available Copies:</strong> {book.copies} (
                                    {book.copies > 0 ? "Available" : "Out of Stock"})
                                </p>

                                <div style={{ display: "flex", gap: "10px", alignItems: "center", marginTop: "8px" }}>
                                    <Link to={`/books/${book.id}`}>View Details</Link>
                                    <button onClick={() => startEditing(book)}>Edit</button>
                                    <button
                                        onClick={() => handleDelete(book.id, book.title)}
                                        style={{ color: "red" }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}