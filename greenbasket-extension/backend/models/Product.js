const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  title: String,
  brand: String,
  url: String,
  materials: [String],
  certifications: [String],
  ecoScore: Number,
  carbonFootprint: Number,
  wasteGenerated: Number,
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', ProductSchema);