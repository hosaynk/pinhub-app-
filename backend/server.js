const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const User = require("./models/User");
const Post = require("./models/Post");

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err.message));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

// CORS Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

// Middleware
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// AUTH APIs
app.post("/api/register", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json({ success: true, users });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POSTS APIs
app.get("/api/posts", async (req, res) => {
  try {
    const posts = await Post.find();
    res.json({ success: true, posts });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// UPLOAD API WITH FILE UPLOAD
app.post("/api/upload", upload.single("image"), async (req, res) => {
  try {
    const { title, description, userId } = req.body;
    
    const post = new Post({
      userId: userId || "anonymous",
      caption: title,
      imageUrl: "/uploads/" + req.file.filename,
      likes: 0,
      comments: []
    });

    await post.save();
    res.json({ 
      success: true, 
      post,
      message: "Upload successful!" 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Test route
app.get("/api", (req, res) => {
  res.json({ message: "Backend is working! 🚀" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
