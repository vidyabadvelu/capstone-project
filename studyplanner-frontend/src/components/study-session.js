
import React, { useEffect, useState } from "react";
import API from "../services/api";

function StudySession({ onAdded, editSession }) {
  const [form, setForm] = useState({
    subject: "",
    topic: "",
    studyDate: "",
    duration: "",
    reminderTime: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (editSession) {
      setForm({
        subject: editSession.subject || "",
        topic: editSession.topic || "",
        studyDate: editSession.studyDate
          ? new Date(editSession.studyDate).toISOString().split("T")[0]
          : "",
        duration: editSession.duration || "",
        reminderTime: editSession.reminderTime
          ? new Date(editSession.reminderTime).toTimeString().slice(0, 5)
          : ""
      });
    }
  }, [editSession]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.subject.trim() || !form.studyDate || !form.duration) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      const data = {
        subject: form.subject,
        topic: form.topic,
        studyDate: new Date(form.studyDate + "T00:00:00").toISOString(),
        duration: Number(form.duration),
        reminderTime: form.reminderTime
          ? new Date(form.studyDate + "T" + form.reminderTime + ":00").toISOString()
          : null
      };

      if (editSession) {
        await API.put("/sessions/" + editSession._id, data);
        setSuccess("Study session updated successfully!");
      } else {
        await API.post("/sessions", data);
        setSuccess("Study session added successfully!");
      }

      setForm({
        subject: "",
        topic: "",
        studyDate: "",
        duration: "",
        reminderTime: ""
      });

      if (onAdded) {
        await onAdded();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save study session.");
    }
  };

  return (
    <div className="session-form">
      <h2>{editSession ? "✏️ Update Study Session" : "➕ Add Study Session"}</h2>

      <form onSubmit={handleSubmit}>
        <label>Subject *</label>
        <input
          type="text"
          name="subject"
          placeholder="Enter subject"
          value={form.subject}
          onChange={handleChange}
          required
        />

        <label>Topic</label>
        <input
          type="text"
          name="topic"
          placeholder="Enter topic"
          value={form.topic}
          onChange={handleChange}
        />

        <label>Study Date *</label>
        <input
          type="date"
          name="studyDate"
          value={form.studyDate}
          onChange={handleChange}
          required
        />

        <label>Duration (minutes) *</label>
        <input
          type="number"
          name="duration"
          min="1"
          placeholder="Enter duration"
          value={form.duration}
          onChange={handleChange}
          required
        />

        <label>Reminder Time</label>
        <input
          type="time"
          name="reminderTime"
          value={form.reminderTime}
          onChange={handleChange}
        />

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <button type="submit" className="main-button">
          {editSession ? "Update Session" : "Add Session"}
        </button>
      </form>
    </div>
  );
}

export default StudySession;
