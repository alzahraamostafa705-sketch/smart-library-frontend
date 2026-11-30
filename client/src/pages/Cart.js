import { useState } from "react";

export default function Cart({ cartItems, onRemoveItem, onClearCart }) {
    const [submitted, setSubmitted] = useState(false);

    const handleCheckout = () => {
        if (cartItems.length === 0) return;
        setSubmitted(true);
        if (onClearCart) {
            onClearCart();
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "560px" }}>
            <h2>Reservation Basket</h2>

            {submitted && (
                <p style={{ color: "green" }}>Reservation request submitted successfully.</p>
            )}

            {cartItems.length === 0 ? (
                <p>Your reservation basket is currently empty.</p>
            ) : (
                <div>
                    {cartItems.map((item, index) => (
                        <div
                            key={`${item.id}-${index}`}
                            style={{ border: "1px solid #ddd", padding: "10px", marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                        >
                            <div>
                                <strong>{item.title}</strong>
                                <p style={{ margin: "4px 0 0 0" }}>{item.author}</p>
                            </div>
                            <button onClick={() => onRemoveItem(index)}>Remove</button>
                        </div>
                    ))}

                    <button onClick={handleCheckout}>Confirm Reservation</button>
                </div>
            )}
        </div>
    );
}