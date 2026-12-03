
const express = require("express");
const path = require("path");

const db = require("./config/database");
const certificateRoutes = require("./routes/certificateRoutes");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// API routes
app.use("/api", certificateRoutes);

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Start server
app.listen(PORT, () => {
    console.log(`CertiTrust server running at http://localhost:${PORT}`);
});
