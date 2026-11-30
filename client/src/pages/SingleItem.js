import { useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function SingleItem({ books, onAddToCart }) {
    const { id } = useParams();
    const book = books.find((b) => String(b.id) === String(id));

    const [reviews, setReviews] = useState([
        { id: 1, reviewer: "Academic Reviewer", rating: 5, comment: "Clear structure and very helpful reference." }
    ]);
    const [reviewer, setReviewer] = useState("");
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [cartNotice, setCartNotice] = useState("");

    if (!book) {
        return (
            <div style={{ padding: "20px" }}>
                <h2>Book Not Found</h2>
                <Link to="/books">Back to Books Catalog</Link>
            </div>
        );
    }

    const handleAddReview = (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const newReview = {
            id: Date.now(),
            reviewer: reviewer.trim() || "Student",
            rating: Number(rating),
            comment: comment.trim()
        };

        setReviews([newReview, ...reviews]);
        setReviewer("");
        setRating(5);
        setComment("");
    };

    const handleAddToCart = () => {
        if (onAddToCart) {
            onAddToCart(book);
            setCartNotice("Added to reservation basket.");
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "680px" }}>
            <Link to="/books">Back to Books</Link>

            <div style={{ display: "flex", gap: "20px", marginTop: "15px", flexWrap: "wrap" }}>
                {book.coverUrl && (
                    <img
                        src={book.coverUrl}
                        alt={book.title}
                        style={{ width: "150px", height: "210px", objectFit: "cover", border: "1px solid #ccc" }}
                    />
                )}

                <div>
                    <h2>{book.title}</h2>
                    <p><strong>Author:</strong> {book.author}</p>
                    <p><strong>Category:</strong> {book.category}</p>
                    <p><strong>Available Copies:</strong> {book.copies}</p>
                    <p><strong>Status:</strong> {book.copies > 0 ? "Available" : "Out of Stock"}</p>
                    <p><strong>Description:</strong> {book.description}</p>

                    <button onClick={handleAddToCart} disabled={book.copies <= 0}>
                        Add to Reservation Cart
                    </button>
                    {cartNotice && <p style={{ color: "green", marginTop: "8px" }}>{cartNotice}</p>}
                </div>
            </div>

            <hr style={{ margin: "24px 0" }} />

            <h3>Reviews & Ratings</h3>
            <form onSubmit={handleAddReview} style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "420px" }}>
                <input
                    type="text"
                    placeholder="Your Name (optional)"
                    value={reviewer}
                    onChange={(e) => setReviewer(e.target.value)}
                />
                <select value={rating} onChange={(e) => setRating(e.target.value)}>
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                </select>
                <textarea
                    placeholder="Write your review..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                />
                <button type="submit">Submit Review</button>
            </form>

            <div style={{ marginTop: "16px" }}>
                {reviews.map((rev) => (
                    <div key={rev.id} style={{ border: "1px solid #e0e0e0", padding: "10px", marginBottom: "8px" }}>
                        <strong>{rev.reviewer}</strong> — <span>{rev.rating} / 5</span>
                        <p style={{ margin: "4px 0 0 0" }}>{rev.comment}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}