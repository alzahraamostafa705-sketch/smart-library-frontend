export const API_URL = process.env.REACT_APP_API_URL || "https://smart-library-backend-theta.vercel.app";

export function getToken() {
    return localStorage.getItem("token");
}

export function setToken(token) {
    if (token) {
        localStorage.setItem("token", token);
    } else {
        localStorage.removeItem("token");
    }
}

export function getStoredUser() {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function setStoredUser(user) {
    if (user) {
        localStorage.setItem("user", JSON.stringify(user));
    } else {
        localStorage.removeItem("user");
    }
}

async function request(endpoint, { method = "GET", body, isFormData = false } = {}) {
    const token = getToken();
    const headers = {};

    if (!isFormData) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
}

// AUTH
export function registerUser(payload) {
    return request("/api/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
    return request("/api/auth/login", { method: "POST", body: payload });
}

export function fetchProfile() {
    return request("/api/auth/profile");
}

export function updateProfile(payload) {
    return request("/api/auth/profile", { method: "PUT", body: payload });
}

// BOOKS
export function fetchBooks({ search = "", category = "All" } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category && category !== "All") params.set("category", category);
    const query = params.toString() ? `?${params.toString()}` : "";
    return request(`/api/books${query}`);
}

export function fetchBookById(id) {
    return request(`/api/books/${id}`);
}

export function createBook(bookData) {
    if (bookData instanceof FormData) {
        return request("/api/books", { method: "POST", body: bookData, isFormData: true });
    }
    return request("/api/books", { method: "POST", body: bookData });
}

export function updateBookById(id, bookData) {
    return request(`/api/books/${id}`, { method: "PUT", body: bookData });
}

export function deleteBookById(id) {
    return request(`/api/books/${id}`, { method: "DELETE" });
}

export function getBookCoverSrc(coverUrl) {
    if (!coverUrl) return "";
    if (coverUrl.startsWith("/")) return `${API_URL}${coverUrl}`;
    return coverUrl;
}

// RESERVATIONS
export function createReservation(bookIds) {
    return request("/api/reservations", { method: "POST", body: { bookIds } });
}

export function fetchReservations(status = "") {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request(`/api/reservations${query}`);
}

export function rejectReservation(id) {
    return request(`/api/reservations/${id}/reject`, { method: "PUT" });
}

export function cancelReservation(id) {
    return request(`/api/reservations/${id}/cancel`, { method: "PUT" });
}

// LOANS
export function checkoutReservation({ reservationId, days = 14 }) {
    return request("/api/loans/checkout", { method: "POST", body: { reservationId, days } });
}

export function fetchLoans(status = "") {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    return request(`/api/loans${query}`);
}

export function returnLoan(id) {
    return request(`/api/loans/${id}/return`, { method: "PUT" });
}

// REVIEWS
export function fetchBookReviews(bookId) {
    return request(`/api/books/${bookId}/reviews`);
}

export function addBookReview(bookId, { rating, comment }) {
    return request(`/api/books/${bookId}/reviews`, {
        method: "POST",
        body: { rating: Number(rating), comment },
    });
}