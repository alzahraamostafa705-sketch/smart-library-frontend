import { useState } from "react";

export default function Profile({ user, onUpdateUser }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "Library Member");
  const [role, setRole] = useState(user?.role || "Student");

  const handleSave = () => {
    if (onUpdateUser) {
      onUpdateUser({ ...user, name, role });
    }
    setIsEditing(false);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "420px" }}>
      <h2>User Profile</h2>
      {!isEditing ? (
        <div>
          <p><strong>Name:</strong> {name}</p>
          <p><strong>Email:</strong> {user?.email || "student@university.edu.eg"}</p>
          <p><strong>Role:</strong> {role}</p>
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Student">Student</option>
            <option value="Librarian">Librarian</option>
          </select>
          <button onClick={handleSave}>Save Changes</button>
        </div>
      )}
    </div>
  );
}