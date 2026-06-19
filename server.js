const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGO_URI);

console.log("MONGO_URI exists:", !!process.env.MONGO_URI);
console.log("API_KEY exists:", !!process.env.API_KEY);

async function start() {
  try {
    await client.connect();

    console.log("✅ Connected to MongoDB");

    const db = client.db("truck_monitoring");
    const trips = db.collection("trip_history");

    // ✅ POST API (your truck data receiver)
    app.post("/api/trips", async (req, res) => {
      try {
        const apiKey = req.headers["x-api-key"];

        if (apiKey !== process.env.API_KEY) {
          return res.status(401).json({
            success: false,
            message: "Invalid API Key"
          });
        }

        const data = {
          deviceId: req.body.deviceId,
          truckId: req.body.truckId,
          lat: req.body.lat,
          lng: req.body.lng,
          speed: req.body.speed,
          timestamp: req.body.timestamp || new Date()
        };

        await trips.insertOne(data);

        res.json({
          success: true,
          message: "Trip stored successfully"
        });

      } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
      }
    });

    // ✅ basic test route
    app.get("/", (req, res) => {
      res.send("DiagnoX Truck API Running 🚚");
    });

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("MongoDB error:", err);
  }
}

start();