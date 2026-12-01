import { useState } from "react";
import { createReservation } from "../services/api";

export default function Cart({ cartItems, onRemoveItem, onClearCart, user }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleConfirmReservation = async () => {
        setError("");
        setSuccess("");

        if (!user) {
            setError("Please log in as a Student first.");
            return;
        }

        if (user.role !== "Student") {
            setError("Only Student accounts can submit reservations.");
            return;
        }

        if (cartItems.length === 0) return;

        setLoading(true);
        try {
            const bookIds = cartItems.map((book) => book.id);
            await createReservation(bookIds);
            if (onClearCart) onClearCart();
            setSuccess("Reservation submitted successfully! View its status in Reservations.");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "560px" }}>
            <h2>Reservation Cart ({cartItems.length})</h2>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            {cartItems.length === 0 ? (
                <p>Your reservation cart is empty.</p>
            ) : (
                <div>
                    {cartItems.map((book, index) => (
                        <div
                            key={`${book.id}-${index}`}
                            style={{
                                border: "1px solid #ddd",
                                padding: "10px",
                                marginBottom: "10px",
                                borderRadius: "6px",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <div>
                                <strong>{book.title}</strong>
                                <p style={{ margin: "4px 0 0", fontSize: "14px" }}>Author: {book.author}</p>
                            </div>
                            <button onClick={() => onRemoveItem && onRemoveItem(index)}>Remove</button>
                        </div>
                    ))}

                    <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                        <button onClick={handleConfirmReservation} disabled={loading}>
                            {loading ? "Submitting..." : "Confirm Reservation"}
                        </button>
                        <button onClick={() => onClearCart && onClearCart()} disabled={loading}>
                            Clear Cart
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}