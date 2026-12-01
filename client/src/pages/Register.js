import { useState } from "react";
import { registerUser, setToken, setStoredUser } from "../services/api";

export default function Register({ onRegisterSuccess }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("Student");
    const [librarianCode, setLibrarianCode] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim() || !email.trim() || !studentId.trim() || !password) {
            setError("Please fill in all required fields.");
            return;
        }

        if (!email.includes("@")) {
            setError("Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        if (role === "Librarian" && !librarianCode.trim()) {
            setError("Please enter the librarian code.");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: name.trim(),
                email: email.trim(),
                studentId: studentId.trim(),
                password,
                role,
                ...(role === "Librarian" ? { librarianCode: librarianCode.trim() } : {}),
            };

            const data = await registerUser(payload);
            if (data.token) setToken(data.token);
            if (data.user) setStoredUser(data.user);

            if (onRegisterSuccess) {
                onRegisterSuccess(data.user || payload);
            }
            setSuccess(`Account (${role}) created successfully.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "420px" }}>
            <h2>Register</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="University / Student ID"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Password (min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="Student">Student</option>
                    <option value="Librarian">Librarian</option>
                </select>

                {role === "Librarian" && (
                    <input
                        type="text"
                        placeholder="Librarian Code"
                        value={librarianCode}
                        onChange={(e) => setLibrarianCode(e.target.value)}
                    />
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Creating Account..." : "Create Account"}
                </button>
            </form>

            {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}
            {success && <p style={{ color: "green", marginTop: "10px" }}>{success}</p>}
        </div>
    );
}