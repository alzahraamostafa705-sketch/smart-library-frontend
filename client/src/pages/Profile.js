import { useEffect, useState } from "react";
import { fetchProfile, updateProfile, setStoredUser } from "../services/api";

export default function Profile({ user, onUpdateUser }) {
  const [profile, setProfile] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [studentId, setStudentId] = useState(user?.studentId || "");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetchProfile()
      .then((data) => {
        if (!active) return;
        const loadedUser = data.user || data;
        setProfile(loadedUser);
        setName(loadedUser?.name || "");
        setStudentId(loadedUser?.studentId || "");
        setStoredUser(loadedUser);
        if (onUpdateUser) onUpdateUser(loadedUser);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    try {
      const updated = await updateProfile({
        name: name.trim(),
        studentId: studentId.trim(),
      });
      const nextUser = updated.user || updated;
      setProfile(nextUser);
      setStoredUser(nextUser);
      if (onUpdateUser) onUpdateUser(nextUser);
      setIsEditing(false);
      setStatusMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "420px" }}>
      <h2>User Profile</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {statusMessage && <p style={{ color: "green" }}>{statusMessage}</p>}

      {!isEditing ? (
        <div>
          <p><strong>Name:</strong> {profile?.name || "Library Member"}</p>
          <p><strong>Email:</strong> {profile?.email || "-"}</p>
          <p><strong>Student ID:</strong> {profile?.studentId || "-"}</p>
          <p><strong>Role:</strong> {profile?.role || "Student"}</p>
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Student ID"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit">Save Changes</button>
            <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}