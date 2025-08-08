const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Calculate Eco-Score for a product
router.post('/calculate', async (req, res) => {
  const { title, brand, materials = [], certifications = [] } = req.body;

  // More comprehensive scoring
  let score = 50; // Base score
  
  // Material adjustments
  if (materials.includes('organic')) score += 15;
  if (materials.includes('recycled')) score += 20;
  if (materials.includes('bamboo')) score += 10;
  if (materials.some(m => ['compostable', 'biodegradable'].includes(m))) score += 15;
  
  // Negative adjustments
  if (materials.includes('plastic')) score -= 10;
  if (materials.includes('polyester')) score -= 5;
  
  // Certification bonuses
  if (certifications.includes('organic')) score += 10;
  if (certifications.includes('fsc')) score += 5;
  if (certifications.includes('energy-star')) score += 8;
  
  // Brand reputation
  const ecoBrands = ['patagonia', 'tentree', 'allbirds', 'ecofriendly'];
  if (brand && ecoBrands.some(eb => brand.toLowerCase().includes(eb))) {
    score += 10;
  }

  // Ensure score is between 1-100
  score = Math.min(Math.max(score, 1), 100);

  res.json({ ecoScore: score });
});

module.exports = router;