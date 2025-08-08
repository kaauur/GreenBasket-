document.addEventListener('DOMContentLoaded', function() {
  // Load saved stats
  chrome.storage.sync.get(['carbonSaved', 'wasteReduced'], (result) => {
    document.getElementById('carbon-saved').textContent = `${result.carbonSaved || 0} kg`;
    document.getElementById('waste-reduced').textContent = `${result.wasteReduced || 0} g`;
  });

  // Get current tab data
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (!tabs.length) return;
    
    const tab = tabs[0];
    if (tab.url.includes('amazon.com') || tab.url.includes('flipkart.com')) {
      chrome.tabs.sendMessage(
        tab.id,
        {action: "getProductData"},
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('Message error:', chrome.runtime.lastError);
            showErrorMessage();
            return;
          }
          
          if (response?.productData) {
            updateProductInfo(response.productData, response.ecoScore);
          } else {
            showNoProductMessage();
          }
        }
      );
    } else {
      showWrongPageMessage();
    }
  });
});

// popup.js - Add this to your updateProductInfo function
function updateProductInfo(productData, ecoScore) {
  const container = document.getElementById('current-product-info');
  
  let materialsHTML = '';
  if (productData.materials.length) {
    materialsHTML = `
      <div style="margin-top: 10px;">
        <strong>Materials:</strong>
        <ul style="margin: 5px 0 0 15px; padding: 0;">
          ${productData.materials.map(m => `<li>${m}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  let certsHTML = '';
  if (productData.certifications.length) {
    certsHTML = `
      <div style="margin-top: 10px;">
        <strong>Certifications:</strong>
        <ul style="margin: 5px 0 0 15px; padding: 0;">
          ${productData.certifications.map(c => `<li>${c}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  container.innerHTML = `
    <p><strong>${productData.title}</strong></p>
    <p style="color: #666; font-size: 0.9em;">${productData.brand}</p>
    <div class="score-display" style="display: flex; align-items: center; margin: 10px 0;">
      <div style="width: 40px; height: 40px; border-radius: 50%;
                  background: ${getScoreColor(ecoScore)};
                  display: flex; align-items: center; justify-content: center;
                  color: white; font-weight: bold; margin-right: 10px;
                  font-size: 16px;">
        ${ecoScore}
      </div>
      <div>
        <div style="font-size: 14px; font-weight: 500;">Eco Score</div>
        <div style="font-size: 12px; color: #666;">${getScoreDescription(ecoScore)}</div>
      </div>
    </div>
    ${materialsHTML}
    ${certsHTML}
  `;
}

// Helper functions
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

function showErrorMessage() {
  document.getElementById('current-product-info').innerHTML = `
    <p style="color: #d32f2f;">Error loading product data</p>
  `;
}

function showNoProductMessage() {
  document.getElementById('current-product-info').innerHTML = `
    <p>No product detected on this page</p>
  `;
}

function showWrongPageMessage() {
  document.getElementById('current-product-info').innerHTML = `
    <p>GreenBasket works on:</p>
    <ul>
      <li>Amazon product pages</li>
      <li>Flipkart product pages</li>
    </ul>
  `;
}