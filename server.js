const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGO_URI);

async function start() {
  try {
    await client.connect();

    console.log("✅ Connected to MongoDB");

    const db = client.db("truck_monitoring");
    const trips = db.collection("trip_history");

    app.post("/api/trips", async (req, res) => {
      const apiKey = req.headers["x-api-key"];

      if (apiKey !== process.env.API_KEY) {
        return res.status(401).json({
          success: false,
          message: "Invalid API Key"
        });
      }

      await trips.insertOne(req.body);

      res.json({
        success: true,
        message: "Trip stored successfully"
      });
    });

    app.get("/", (req, res) => {
      res.send("DiagnoX Truck API Running 🚚");
    });

    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });

  } catch (err) {
    console.error(err);
  }
}

start();