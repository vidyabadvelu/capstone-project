
import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import StudySession from "./study-session";
import Remainder from "./remainder";

function Dashboard() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");
  const [editSession, setEditSession] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loadSessions = useCallback(async () => {
    try {
      const response = await API.get("/sessions");
      const data = response.data;

      setSessions(Array.isArray(data) ? data : data.sessions || []);
      setError("");
    } catch (err) {
      setError("Unable to load study sessions.");
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/");
      return;
    }

    loadSessions();
  }, [navigate, loadSessions]);

  const deleteSession = async (id) => {
    if (!window.confirm("Do you want to delete this session?")) return;

    try {
      await API.delete("/sessions/" + id);
      await loadSessions();
    } catch (err) {
      setError("Unable to delete session.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const completed = sessions.filter(
    (item) => item.status === "Completed"
  ).length;

  const pending = sessions.length - completed;

  const totalMinutes = sessions
    .filter((item) => item.status === "Completed")
    .reduce((total, item) => total + Number(item.duration || 0), 0);

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <h2>📚 StudySpace</h2>
        <div>
          <Link to="/dashboard">Home</Link>
          <button className="logout-button" onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="dashboard-content">
        <div className="welcome">
          <h1>Hello, {user.name || "Student"}! 👋</h1>
          <p>Make today productive. Keep learning!</p>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="stats-grid">
          <div className="stat-card purple">
            <span>📚</span>
            <h2>{sessions.length}</h2>
            <p>Total Sessions</p>
          </div>

          <div className="stat-card green">
            <span>✅</span>
            <h2>{completed}</h2>
            <p>Completed</p>
          </div>

          <div className="stat-card orange">
            <span>⏳</span>
            <h2>{pending}</h2>
            <p>Pending</p>
          </div>

          <div className="stat-card blue">
            <span>⏰</span>
            <h2>{Math.floor(totalMinutes / 60)}h</h2>
            <p>Completed Study Time</p>
          </div>
        </div>

        <StudySession
          onAdded={loadSessions}
          editSession={editSession}
        />

        <div className="content-card">
          <h2>📖 My Study Sessions</h2>
          <p className="subtitle">Manage your planned learning.</p>

          {sessions.length === 0 && (
            <p className="empty-message">
              No sessions yet. Add your first study session!
            </p>
          )}

          {sessions.map((item) => (
            <div className="session-item" key={item._id}>
              <div>
                <h3>{item.subject}</h3>
                <p>{item.topic || "No topic added"}</p>
                <p>
                  {item.studyDate
                    ? new Date(item.studyDate).toLocaleDateString()
                    : ""}
                  {" · "}
                  {item.duration} minutes
                </p>
                <span className="status">{item.status || "Pending"}</span>
              </div>

              <div>
                <button
                  className="main-button"
                  onClick={() => {
                    setEditSession(item);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Update
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteSession(item._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <Remainder />
      </main>
    </div>
  );
}

export default Dashboard;
