import { useEffect, useState } from "react";
import {
    fetchReservations,
    checkoutReservation,
    rejectReservation,
    cancelReservation,
} from "../services/api";

export default function Reservations({ user }) {
    const [reservations, setReservations] = useState([]);
    const [statusFilter, setStatusFilter] = useState("pending");
    const [daysInput, setDaysInput] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isLibrarian = user?.role === "Librarian";

    const loadReservations = async () => {
        if (!user) return;
        setLoading(true);
        setError("");
        try {
            const data = await fetchReservations(statusFilter);
            const list = Array.isArray(data) ? data : data.reservations || [];
            setReservations(list);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReservations();
    }, [statusFilter, user]);

    const handleCheckout = async (reservationId) => {
        setError("");
        setMessage("");
        const days = Number(daysInput[reservationId]) || 14;
        try {
            const res = await checkoutReservation({ reservationId, days });
            setMessage(res.message || "Checked out successfully.");
            loadReservations();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleReject = async (reservationId) => {
        setError("");
        setMessage("");
        try {
            await rejectReservation(reservationId);
            setMessage("Reservation rejected.");
            loadReservations();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCancel = async (reservationId) => {
        setError("");
        setMessage("");
        try {
            await cancelReservation(reservationId);
            setMessage("Reservation cancelled.");
            loadReservations();
        } catch (err) {
            setError(err.message);
        }
    };

    if (!user) {
        return (
            <div style={{ padding: "20px" }}>
                <h2>Reservations</h2>
                <p>Please log in to view reservations.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "20px", maxWidth: "700px" }}>
            <h2>{isLibrarian ? "All Student Reservations" : "My Reservations"}</h2>

            <div style={{ marginBottom: "16px" }}>
                <label>
                    Filter by Status:{" "}
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="pending">Pending</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="rejected">Rejected</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="">All</option>
                    </select>
                </label>
            </div>

            {loading && <p>Loading reservations...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}

            {!loading && reservations.length === 0 ? (
                <p>No reservations found.</p>
            ) : (
                reservations.map((res) => (
                    <div
                        key={res.id}
                        style={{
                            border: "1px solid #ddd",
                            padding: "12px",
                            marginBottom: "12px",
                            borderRadius: "6px",
                        }}
                    >
                        <p>
                            <strong>Status:</strong> {res.status}
                        </p>
                        {res.student && (
                            <p>
                                <strong>Student:</strong> {res.student.name} ({res.student.studentId} —{" "}
                                {res.student.email})
                            </p>
                        )}
                        <div>
                            <strong>Books:</strong>
                            <ul>
                                {(res.books || []).map((b, idx) => (
                                    <li key={b.id || idx}>
                                        {b.title} — {b.author}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {isLibrarian && res.status === "pending" && (
                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    alignItems: "center",
                                    marginTop: "10px",
                                    flexWrap: "wrap",
                                }}
                            >
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="Days (default 14)"
                                    value={daysInput[res.id] || ""}
                                    onChange={(e) =>
                                        setDaysInput((prev) => ({ ...prev, [res.id]: e.target.value }))
                                    }
                                    style={{ width: "140px", padding: "4px" }}
                                />
                                <button onClick={() => handleCheckout(res.id)}>Check Out</button>
                                <button onClick={() => handleReject(res.id)} style={{ color: "red" }}>
                                    Reject
                                </button>
                            </div>
                        )}

                        {!isLibrarian && res.status === "pending" && (
                            <button
                                onClick={() => handleCancel(res.id)}
                                style={{ color: "red", marginTop: "8px" }}
                            >
                                Cancel Reservation
                            </button>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}