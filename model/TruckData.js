const mongoose = require("mongoose");

const TruckDataSchema = new mongoose.Schema({
  deviceId: String,
  truckId: String,
  lat: Number,
  lng: Number,
  speed: Number,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("TruckData", TruckDataSchema);