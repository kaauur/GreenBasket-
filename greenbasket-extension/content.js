// Main content script
function main() {
  console.log('GreenBasket content script loaded');
  
  // Extract and display product data
  const productData = extractProductData();
  if (productData?.title) {
    chrome.runtime.sendMessage(
      { action: "getEcoScore", productData },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error('Background error:', chrome.runtime.lastError);
          displayEcoScore(50, productData);
        } else {
          displayEcoScore(response?.ecoScore || 50, productData);
        }
      }
    );
  }

  // Message handler for popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getProductData") {
      const currentData = extractProductData();
      sendResponse({
        productData: currentData,
        ecoScore: currentData ? 75 : 50 // Mock response for now
      });
    }
  });
}

// content.js - Improved Version
function extractProductData() {
  try {
    const url = window.location.href;
    if (!url.includes('amazon.com')) return null;

    // Get product title
    const title = document.querySelector('#productTitle')?.textContent?.trim() || '';

    // Get brand (works for most Amazon pages)
    let brand = document.querySelector('#bylineInfo')?.textContent?.trim() || '';
    brand = brand.replace('Brand: ', '').replace('Visit the ', '').replace(' Store', '');

    // Extract materials from multiple sections
    const description = document.querySelector('#productDescription')?.textContent?.toLowerCase() || '';
    const details = document.querySelector('#detailBullets_feature_div')?.textContent?.toLowerCase() || '';
    const techDetails = document.querySelector('#productDetails_techSpec_section_1')?.textContent?.toLowerCase() || '';
    const bulletPoints = document.querySelector('#feature-bullets')?.textContent?.toLowerCase() || '';

    const combinedText = `${description} ${details} ${techDetails} ${bulletPoints}`;

    // Material keywords with weights
    const materialKeywords = {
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

    // Certification keywords
    const certKeywords = [
      'organic certified',
      'usda organic',
      'fsc certified',
      'energy star',
      'eco-friendly',
      'biodegradable',
      'compostable'
    ];

    // Find materials and certifications
    const materials = [];
    const certifications = [];
    
    // Check for materials
    Object.keys(materialKeywords).forEach(key => {
      if (combinedText.includes(key)) {
        materials.push(key);
      }
    });

    // Check for certifications
    certKeywords.forEach(cert => {
      if (combinedText.includes(cert.toLowerCase())) {
        certifications.push(cert);
      }
    });

    return {
      title,
      brand,
      url,
      materials,
      certifications,
      description: combinedText.substring(0, 200) + '...' // First 200 chars
    };
  } catch (error) {
    console.error('Extraction error:', error);
    return null;
  }
}



function displayEcoScore(score, productData) {
  const existing = document.getElementById('greenbasket-score');
  if (existing) existing.remove();

  const scoreElement = document.createElement('div');
  scoreElement.id = 'greenbasket-score';
  scoreElement.innerHTML = `
    <div style="position: fixed; bottom: 20px; right: 20px; z-index: 9999;
                background: white; padding: 15px; border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1); border: 1px solid #e0e0e0;">
      <h3 style="margin: 0 0 8px 0; color: #2e8b57; font-size: 16px;">
        GreenBasket
      </h3>
      <div style="display: flex; align-items: center;">
        <div style="width: 40px; height: 40px; border-radius: 50%;
                    background: ${getScoreColor(score)};
                    display: flex; align-items: center; justify-content: center;
                    color: white; font-weight: bold; margin-right: 10px;
                    font-size: 16px;">
          ${score}
        </div>
        <div>
          <div style="font-size: 14px; font-weight: 500;">Eco Score</div>
          <div style="font-size: 12px; color: #666;">${getScoreDescription(score)}</div>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(scoreElement);
}

function getScoreColor(score) {
  if (score >= 75) return '#2e8b57';
  if (score >= 50) return '#ffa500';
  return '#ff4500';
}

function getScoreDescription(score) {
  if (score >= 75) return 'Very sustainable!';
  if (score >= 50) return 'Moderately sustainable';
  return 'Not very sustainable';
}

// Start the script
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}