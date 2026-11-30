import { useState } from "react";

export default function AddBook({ onAddBook }) {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [category, setCategory] = useState("Computer Science");
    const [copies, setCopies] = useState(1);
    const [description, setDescription] = useState("");
    const [coverUrl, setCoverUrl] = useState("");
    const [message, setMessage] = useState("");

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setCoverUrl(previewUrl);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim() || !author.trim()) return;

        const newBook = {
            id: Date.now(),
            title: title.trim(),
            author: author.trim(),
            category: category.trim() || "General",
            copies: Number(copies) || 1,
            available: Number(copies) > 0,
            description: description.trim() || "Library catalog item.",
            coverUrl: coverUrl || "https://via.placeholder.com/150x210?text=Book+Cover"
        };

        if (onAddBook) {
            onAddBook(newBook);
        }

        setTitle("");
        setAuthor("");
        setCopies(1);
        setDescription("");
        setCoverUrl("");
        setMessage("Book added to catalog.");
    };

    return (
        <div style={{ padding: "20px", maxWidth: "460px" }}>
            <h2>Add New Book</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <input
                    type="text"
                    placeholder="Book Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Author Name"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                />
                <input
                    type="number"
                    min="0"
                    placeholder="Copies"
                    value={copies}
                    onChange={(e) => setCopies(e.target.value)}
                />
                <textarea
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                />

                <label>
                    Upload Book Cover Image:
                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "block", marginTop: "6px" }} />
                </label>

                {coverUrl && (
                    <img
                        src={coverUrl}
                        alt="Cover Preview"
                        style={{ width: "120px", height: "170px", objectFit: "cover", border: "1px solid #ccc" }}
                    />
                )}

                <button type="submit">Save Book</button>
            </form>

            {message && <p style={{ color: "green", marginTop: "10px" }}>{message}</p>}
        </div>
    );
}