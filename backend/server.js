const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const analysisRoutes = require("./routes/analysis");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api", analysisRoutes);

const staticPath = path.join(__dirname, "../frontend");
app.use(express.static(staticPath));
app.get("/", (req, res) => res.sendFile(path.join(staticPath, "index.html")));

app.use(errorHandler);

if (process.env.MONGO_URI) {
  connectDB(process.env.MONGO_URI);
} else {
  console.warn("MONGO_URI is not configured. The app will start without database persistence.");
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
