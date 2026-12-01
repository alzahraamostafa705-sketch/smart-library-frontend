import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    fetchBookById,
    fetchBookReviews,
    addBookReview,
    getBookCoverSrc,
} from "../services/api";

export default function SingleItem({ onAddToCart }) {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reviewError, setReviewError] = useState("");
    const [reviewSuccess, setReviewSuccess] = useState("");

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError("");

        Promise.all([fetchBookById(id), fetchBookReviews(id)])
            .then(([bookData, reviewsData]) => {
                if (!active) return;
                setBook(bookData.book || bookData);
                const list = Array.isArray(reviewsData) ? reviewsData : reviewsData.reviews || [];
                setReviews(list);
            })
            .catch((err) => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewError("");
        setReviewSuccess("");

        if (!comment.trim()) {
            setReviewError("Please write a review comment.");
            return;
        }

        try {
            const created = await addBookReview(id, {
                rating: Number(rating),
                comment: comment.trim(),
            });
            const newReview = created.review || created;
            setReviews((prev) => [newReview, ...prev]);
            setComment("");
            setRating(5);
            setReviewSuccess("Review submitted.");
        } catch (err) {
            setReviewError(err.message);
        }
    };

    if (loading) return <p style={{ padding: "20px" }}>Loading book details...</p>;
    if (error) return <p style={{ padding: "20px", color: "red" }}>{error}</p>;
    if (!book) return <p style={{ padding: "20px" }}>Book not found.</p>;

    return (
        <div style={{ padding: "20px", maxWidth: "600px" }}>
            {book.coverUrl && (
                <img
                    src={getBookCoverSrc(book.coverUrl)}
                    alt={book.title}
                    style={{ width: "120px", height: "160px", objectFit: "cover", marginBottom: "10px" }}
                />
            )}
            <h2>{book.title}</h2>
            <p><strong>Author:</strong> {book.author}</p>
            <p><strong>Category:</strong> {book.category}</p>
            <p><strong>Available Copies:</strong> {book.copies}</p>
            <p><strong>Description:</strong> {book.description || "No description available."}</p>

            <button
                onClick={() => onAddToCart && onAddToCart(book)}
                disabled={book.copies <= 0}
                style={{ marginTop: "10px" }}
            >
                {book.copies > 0 ? "Add to Reservation Cart" : "Out of Stock"}
            </button>

            <hr style={{ margin: "24px 0" }} />

            <h3>Reviews</h3>
            <form
                onSubmit={handleReviewSubmit}
                style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}
            >
                <label>
                    Rating (1-5):{" "}
                    <select value={rating} onChange={(e) => setRating(e.target.value)}>
                        <option value={5}>5 Stars</option>
                        <option value={4}>4 Stars</option>
                        <option value={3}>3 Stars</option>
                        <option value={2}>2 Stars</option>
                        <option value={1}>1 Star</option>
                    </select>
                </label>
                <textarea
                    placeholder="Write your review comment..."
                    rows="3"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
                <button type="submit">Submit Review</button>
            </form>

            {reviewError && <p style={{ color: "red" }}>{reviewError}</p>}
            {reviewSuccess && <p style={{ color: "green" }}>{reviewSuccess}</p>}

            {reviews.length === 0 ? (
                <p>No reviews yet.</p>
            ) : (
                reviews.map((rev, idx) => (
                    <div
                        key={rev.id || idx}
                        style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}
                    >
                        <p>
                            <strong>{rev.reviewer || "Member"}</strong> — Rating: {rev.rating}/5
                        </p>
                        <p>{rev.comment}</p>
                    </div>
                ))
            )}
        </div>
    );
}