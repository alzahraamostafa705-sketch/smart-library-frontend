import { useEffect, useState } from "react";
import { fetchLoans, returnLoan } from "../services/api";

export default function Loans({ user }) {
    const [loans, setLoans] = useState([]);
    const [statusFilter, setStatusFilter] = useState("active");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isLibrarian = user?.role === "Librarian";

    const loadLoans = async () => {
        if (!user) return;
        setLoading(true);
        setError("");
        try {
            const data = await fetchLoans(statusFilter);
            const list = Array.isArray(data) ? data : data.loans || [];
            setLoans(list);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLoans();
    }, [statusFilter, user]);

    const handleMarkReturned = async (loanId) => {
        setError("");
        setMessage("");
        try {
            await returnLoan(loanId);
            setMessage("Book marked as returned.");
            loadLoans();
        } catch (err) {
            setError(err.message);
        }
    };

    if (!user) {
        return (
            <div style={{ padding: "20px" }}>
                <h2>Loans</h2>
                <p>Please log in to view loans.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "20px", maxWidth: "700px" }}>
            <h2>{isLibrarian ? "All Library Loans" : "My Loans"}</h2>

            <div style={{ marginBottom: "16px" }}>
                <label>
                    Filter by Status:{" "}
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="active">Active</option>
                        <option value="returned">Returned</option>
                        <option value="">All</option>
                    </select>
                </label>
            </div>

            {loading && <p>Loading loans...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}

            {!loading && loans.length === 0 ? (
                <p>No loans found.</p>
            ) : (
                loans.map((loan) => (
                    <div
                        key={loan.id}
                        style={{
                            border: "1px solid #ddd",
                            padding: "12px",
                            marginBottom: "12px",
                            borderRadius: "6px",
                        }}
                    >
                        <p>
                            <strong>Book:</strong> {loan.book?.title || "Book"} —{" "}
                            {loan.book?.author || ""}
                        </p>
                        {isLibrarian && loan.student && (
                            <p>
                                <strong>Student:</strong> {loan.student.name} ({loan.student.studentId})
                            </p>
                        )}
                        <p>
                            <strong>Due Date:</strong>{" "}
                            {loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : "-"}
                            {loan.overdue && (
                                <span style={{ color: "red", fontWeight: "bold", marginLeft: "8px" }}>
                                    (OVERDUE)
                                </span>
                            )}
                        </p>
                        <p>
                            <strong>Status:</strong> {loan.status}
                            {loan.returnedAt &&
                                ` (Returned: ${new Date(loan.returnedAt).toLocaleDateString()})`}
                        </p>

                        {isLibrarian && loan.status === "active" && (
                            <button onClick={() => handleMarkReturned(loan.id)} style={{ marginTop: "8px" }}>
                                Mark as Returned
                            </button>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}