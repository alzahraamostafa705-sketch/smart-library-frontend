import { useEffect, useState } from "react";
import {
    fetchBooks,
    fetchReservations,
    fetchLoans,
} from "../services/api";

const getRecordId = (item) =>
    item?._id ||
    item?.id ||
    item?.reservationId ||
    item?.loanId ||
    item?.bookId ||
    "";

const getAvailableCount = (book) =>
    book?.availableCopies ??
    book?.copies ??
    book?.quantity ??
    book?.available ??
    "-";

export default function DatabaseRecords({ user }) {
    const [books, setBooks] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAll = async () => {
            try {
                setLoading(true);
                setError("");

                const [booksData, resData, loansData] = await Promise.all([
                    fetchBooks(),
                    fetchReservations(),
                    fetchLoans(),
                ]);

                setBooks(Array.isArray(booksData) ? booksData : booksData?.books || []);
                setReservations(
                    Array.isArray(resData) ? resData : resData?.reservations || []
                );
                setLoans(Array.isArray(loansData) ? loansData : loansData?.loans || []);
            } catch (err) {
                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load database records."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
    }, []);

    if (user && user.role !== "Librarian") {
        return (
            <div style={{ padding: "20px" }}>
                <h2>Database Records</h2>
                <p>Access restricted to Librarians.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>Database Records</h2>
            <p>Live data fetched directly from MongoDB via Express API.</p>

            {loading && <p>Loading records from MongoDB...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}

            {!loading && !error && (
                <>
                    <h3>Books in Database ({books.length})</h3>
                    <ul>
                        {books.map((b, i) => (
                            <li key={getRecordId(b) || i}>
                                <strong>{b.title}</strong> — {b.author} | Available:{" "}
                                {getAvailableCount(b)} | ID: {getRecordId(b) || "—"}
                            </li>
                        ))}
                    </ul>

                    <h3>Reservations in Database ({reservations.length})</h3>
                    <ul>
                        {reservations.map((r, i) => (
                            <li key={getRecordId(r) || i}>
                                <strong>ID:</strong> {getRecordId(r) || "—"} —{" "}
                                <strong>Status:</strong> {r.status || "—"}
                            </li>
                        ))}
                    </ul>

                    <h3>Loans in Database ({loans.length})</h3>
                    <ul>
                        {loans.map((l, i) => (
                            <li key={getRecordId(l) || i}>
                                <strong>ID:</strong> {getRecordId(l) || "—"} —{" "}
                                <strong>Status:</strong> {l.status || "—"}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}