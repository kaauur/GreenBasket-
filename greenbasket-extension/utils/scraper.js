// More sophisticated product data extraction
export function scrapeProductData() {
  const url = window.location.href;
  
  if (url.includes('amazon.com')) {
    return {
      title: document.querySelector('#productTitle')?.textContent?.trim(),
      price: document.querySelector('.a-price-whole')?.textContent,
      materials: extractMaterials(),
      brand: document.querySelector('#bylineInfo')?.textContent?.trim(),
      description: document.querySelector('#productDescription')?.textContent?.trim(),
      url: url
    };
  }
  
  // Add other e-commerce sites here
  return null;
}

function extractMaterials() {
  // Check product description
  const description = document.querySelector('#productDescription')?.textContent?.toLowerCase() || '';
  
  // Check technical details table if available
  const techDetails = Array.from(document.querySelectorAll('#productDetails_techSpec_section_1 th, #productDetails_techSpec_section_1 td'))
    .map(el => el.textContent.toLowerCase())
    .join(' ');
  
  // Check bullet points
  const bulletPoints = Array.from(document.querySelectorAll('#feature-bullets li'))
    .map(el => el.textContent.toLowerCase())
    .join(' ');
  
  const combinedText = `${description} ${techDetails} ${bulletPoints}`;
  
  const materialKeywords = [
    'organic', 'recycled', 'cotton', 'plastic', 'bamboo', 
    'wood', 'metal', 'polyester', 'nylon', 'silk',
    'wool', 'glass', 'ceramic', 'paper', 'compostable',
    'biodegradable', 'natural', 'synthetic'
  ];
  
  return materialKeywords.filter(keyword => 
    combinedText.includes(keyword)
  );
}