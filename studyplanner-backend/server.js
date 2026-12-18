
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb+srv://vidyabadvelu19_db_user:t8QVjofvh51HhAup@cluster0.in8mcwg.mongodb.net/SmartStudyPlannerDB")
    .then(() => console.log("MongoDB Atlas Connected Successfully"))
    .catch(err => console.log("MongoDB Error:", err.message));

// USER SCHEMA
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model("User", userSchema, "users");

// STUDY SESSION SCHEMA
const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    studyDate: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    reminderTime: Date,
    status: {
        type: String,
        enum: ["Pending", "Completed"],
        default: "Pending"
    }
});

const StudySession = mongoose.model(
    "StudySession",
    sessionSchema,
    "studysessions"
);

// AUTHENTICATION MIDDLEWARE
const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Login required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.userId = decoded.id;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
};

// HOME API
app.get("/", (req, res) => {
    res.send("Smart Study Planner Backend Running");
});

// REGISTER API
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({
                message: "Enter valid details. Password must have at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword
        });

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// LOGIN API
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ADD STUDY SESSION API
app.post("/api/sessions", auth, async (req, res) => {
    try {
        const {
            subject,
            topic,
            studyDate,
            duration,
            reminderTime
        } = req.body;

        if (!subject || !topic || !studyDate || duration == null) {
            return res.status(400).json({
                message: "Please enter all required fields"
            });
        }

        const session = await StudySession.create({
            user: req.userId,
            subject,
            topic,
            studyDate,
            duration,
            reminderTime
        });

        res.status(201).json({
            message: "Study session added successfully",
            session
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// VIEW STUDY SESSIONS API
app.get("/api/sessions", auth, async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.userId
        }).sort({ studyDate: 1 });

        res.json(sessions);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE STUDY SESSION API
app.put("/api/sessions/:id", auth, async (req, res) => {
    try {
        const session = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        res.json({
            message: "Session updated successfully",
            session
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE STUDY SESSION API
app.delete("/api/sessions/:id", auth, async (req, res) => {
    try {
        const session = await StudySession.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        res.json({
            message: "Session deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// REMINDERS API
app.get("/api/reminders", auth, async (req, res) => {
    try {
        const now = new Date();

        const reminders = await StudySession.find({
            user: req.userId,
            status: "Pending",
            reminderTime: {
                $ne: null,
                $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000)
            }
        }).sort({ reminderTime: 1 });

        res.json(reminders);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DASHBOARD API
app.get("/api/dashboard", auth, async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.userId
        });

        const completed = sessions.filter(
            s => s.status === "Completed"
        );

        res.json({
            totalSessions: sessions.length,
            completedSessions: completed.length,
            pendingSessions: sessions.length - completed.length,
            completedMinutes: completed.reduce(
                (sum, s) => sum + s.duration,
                0
            )
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
