import { useState } from "react";
import { createBook } from "../services/api";

export default function AddBook({ user, onBookCreated }) {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [category, setCategory] = useState("");
    const [copies, setCopies] = useState(1);
    const [description, setDescription] = useState("");
    const [coverFile, setCoverFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    if (user?.role !== "Librarian") {
        return (
            <div style={{ padding: "20px" }}>
                <h2>Add New Book</h2>
                <p style={{ color: "red" }}>Access restricted to Librarian accounts only.</p>
            </div>
        );
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            setCoverFile(null);
            setPreviewUrl("");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Cover image must be 2 MB or smaller.");
            return;
        }

        setError("");
        setCoverFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!title.trim() || !author.trim()) {
            setError("Please enter book title and author.");
            return;
        }

        setLoading(true);
        try {
            let payload;
            if (coverFile) {
                const formData = new FormData();
                formData.append("title", title.trim());
                formData.append("author", author.trim());
                formData.append("category", category.trim() || "General");
                formData.append("copies", String(Number(copies) >= 0 ? Number(copies) : 1));
                formData.append("description", description.trim());
                formData.append("cover", coverFile);
                payload = formData;
            } else {
                payload = {
                    title: title.trim(),
                    author: author.trim(),
                    category: category.trim() || "General",
                    copies: Number(copies) >= 0 ? Number(copies) : 1,
                    description: description.trim(),
                };
            }

            const created = await createBook(payload);
            const createdBook = created.book || created;
            if (onBookCreated) {
                onBookCreated(createdBook);
            }

            setTitle("");
            setAuthor("");
            setCategory("");
            setCopies(1);
            setDescription("");
            setCoverFile(null);
            setPreviewUrl("");
            setSuccess("Book added successfully.");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "460px" }}>
            <h2>Add New Book</h2>
            <form
                onSubmit={handleSubmit}
                style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
                <input
                    type="text"
                    placeholder="Book Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Author Name"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Category (e.g. Programming, Math)"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                />
                <input
                    type="number"
                    min="0"
                    placeholder="Number of Copies"
                    value={copies}
                    onChange={(e) => setCopies(e.target.value)}
                />
                <textarea
                    placeholder="Short Description"
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <label>
                    Cover Image (max 2 MB):{" "}
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                </label>

                {previewUrl && (
                    <img
                        src={previewUrl}
                        alt="Cover preview"
                        style={{ width: "110px", height: "145px", objectFit: "cover" }}
                    />
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Saving Book..." : "Save Book"}
                </button>
            </form>

            {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
            {success && <p style={{ color: "green", marginTop: "10px" }}>{success}</p>}
        </div>
    );
}