// Configuration
const API_ENDPOINT = 'http://localhost:5000/api/eco-score/calculate';
const FALLBACK_SCORE = 50;
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes cache

// Product cache
const productCache = new Map();

// Service Worker Lifecycle
chrome.runtime.onInstalled.addListener(() => {
  console.log('GreenBasket installed');
});

// Message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getEcoScore") {
    handleEcoScoreRequest(request, sendResponse);
    return true; // Required for async response
  }
});

// Handle score calculation
// background.js - Improved Scoring
async function handleEcoScoreRequest(request, sendResponse) {
  try {
    if (!request.productData?.title) {
      return sendResponse({ ecoScore: 50 });
    }

    const { title, brand, materials = [], certifications = [] } = request.productData;

    // Calculate base score (0-100)
    let score = 50; // Neutral starting point

    // Material adjustments
    const materialScores = {
      'organic': 20,
      'recycled': 20,
      'bamboo': 15,
      'cotton': 10,
      'wood': 10,
      'glass': 10,
      'metal': 5,
      'plastic': -15,
      'polyester': -10,
      'nylon': -10
    };

    materials.forEach(material => {
      score += materialScores[material.toLowerCase()] || 0;
    });

    // Certification bonuses
    if (certifications.length > 0) {
      score += certifications.length * 10;
    }

    // Brand reputation
    const ecoBrands = ['patagonia', 'tentree', 'allbirds', 'ecofriendly', 'green'];
    const isEcoBrand = ecoBrands.some(eb => brand.toLowerCase().includes(eb));
    if (isEcoBrand) score += 15;

    // Ensure score is between 0-100
    score = Math.max(0, Math.min(100, score));

    // Round to nearest 5 for cleaner display
    score = Math.round(score / 5) * 5;

    sendResponse({ ecoScore: score });
    
  } catch (error) {
    console.error('Scoring error:', error);
    sendResponse({ ecoScore: 50 });
  }
}
// Helper functions
function generateCacheKey(productData) {
  return `${productData.title}-${productData.url}`;
}

// Cache cleanup
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of productCache.entries()) {
    if (now - entry.timestamp > CACHE_TTL) {
      productCache.delete(key);
    }
  }
}, 1000 * 60 * 60); // Run hourly