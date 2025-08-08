// Basic scoring algorithm - expand with more criteria
export function calculateEcoScore(productData) {
  if (!productData) return 50;
  
  let score = 50; // Base score
  
  // Material adjustments
  const materials = productData.materials || [];
  if (materials.includes('organic')) score += 15;
  if (materials.includes('recycled')) score += 20;
  if (materials.includes('bamboo')) score += 10;
  if (materials.includes('compostable') || materials.includes('biodegradable')) score += 15;
  
  // Negative adjustments
  if (materials.includes('plastic')) score -= 10;
  if (materials.includes('polyester')) score -= 5;
  
  // Brand reputation (mock)
  const ecoBrands = ['patagonia', 'tentree', 'thesus', 'allbirds'];
  if (productData.brand && ecoBrands.some(b => productData.brand.toLowerCase().includes(b))) {
    score += 10;
  }
  
  // Ensure score is between 1-100
  return Math.min(Math.max(score, 1), 100);
}