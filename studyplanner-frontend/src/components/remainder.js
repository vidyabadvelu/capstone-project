
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Remainder() {
  const [reminders, setReminders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const getReminders = async () => {
      try {
        const response = await API.get("/reminders");
        const result = response.data;

        setReminders(
          Array.isArray(result) ? result : result.reminders || []
        );
      } catch (err) {
        setError("Unable to load reminders.");
      }
    };

    getReminders();
  }, []);

  return (
    <div className="content-card">
      <h2>🔔 My Reminders</h2>
      <p className="subtitle">Your upcoming study plans.</p>

      {error && <p className="error">{error}</p>}

      {!error && reminders.length === 0 && (
        <p className="empty-message">No reminders available.</p>
      )}

      {reminders.map((item) => (
        <div className="reminder-item" key={item._id}>
          <div>
            <h3>{item.subject || "Study Session"}</h3>
            <p>{item.topic || ""}</p>
            <p>
              {item.studyDate
                ? new Date(item.studyDate).toLocaleDateString()
                : ""}
            </p>
          </div>

          <span className="reminder-time">
            {item.reminderTime || "Time not set"}
          </span>
        </div>
      ))}
    </div>
  );
}

export default Remainder;
