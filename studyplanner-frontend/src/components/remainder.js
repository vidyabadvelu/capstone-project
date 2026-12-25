
import React, { useEffect, useState } from "react";
import API from "../services/api";

function Remainder() {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    const loadReminders = async () => {
      try {
        const response = await API.get("/sessions");
        const data = response.data;

        const list = Array.isArray(data) ? data : data.sessions || [];
        setSessions(list);
      } catch (error) {
        console.log("Unable to load reminders");
      }
    };

    loadReminders();
  }, []);

  const reminders = sessions.filter(
    (item) => item.reminderTime && item.status !== "Completed"
  );

  return (
    <div className="content-card">
      <h2>⏰ Study Reminders</h2>
      <p className="subtitle">Your upcoming study reminders.</p>

      {reminders.length === 0 ? (
        <p className="empty-message">No reminders available.</p>
      ) : (
        reminders.map((item) => (
          <div className="session-item" key={item._id}>
            <div>
              <h3>{item.subject}</h3>
              <p>{item.topic}</p>
              <p>
                {new Date(item.reminderTime).toLocaleString()}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Remainder;
