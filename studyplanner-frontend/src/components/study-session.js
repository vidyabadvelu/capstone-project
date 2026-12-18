import React, { useState } from "react";
import API from "../services/api";
import { validateSession } from "./formvalidation";

function StudySession({ onAdded }) {
  const [form, setForm] = useState({
    subject: "",
    topic: "",
    studyDate: "",
    duration: "",
    reminderTime: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const message = validateSession(form);

    if (message) {
      setError(message);
      setSuccess("");
      return;
    }

    try {
      const reminderDate = form.reminderTime
        ? new Date(
            `${form.studyDate}T${form.reminderTime}:00`
          ).toISOString()
        : null;

      const sessionData = {
        subject: form.subject.trim(),
        topic: form.topic.trim(),
        studyDate: new Date(
          `${form.studyDate}T00:00:00`
        ).toISOString(),
        duration: Number(form.duration),
        reminderTime: reminderDate
      };

      await API.post("/sessions", sessionData);

      setError("");
      setSuccess("Study session added successfully!");

      setForm({
        subject: "",
        topic: "",
        studyDate: "",
        duration: "",
        reminderTime: ""
      });

      if (onAdded) {
        onAdded();
      }
    } catch (err) {
      console.error("Study session error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save study session. Please try again."
      );
    }
  };

  return (
    <div className="content-card">
      <h2>➕ Add Study Session</h2>
      <p className="subtitle">Plan your learning time.</p>

      <form className="session-form" onSubmit={handleSubmit}>
        <label>Subject</label>
        <input
          type="text"
          name="subject"
          placeholder="Example: Computer Networks"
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
          required
        />

        <label>Study Date</label>
        <input
          type="date"
          name="studyDate"
          value={form.studyDate}
          onChange={handleChange}
          required
        />

        <label>Duration (minutes)</label>
        <input
          type="number"
          name="duration"
          min="1"
          placeholder="Example: 60"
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
          Save Study Session
        </button>
      </form>
    </div>
  );
}

export default StudySession;