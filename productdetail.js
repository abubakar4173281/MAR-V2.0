// ---------- GLOBAL STATE ----------
let products = [];         // array of product objects
let editMode = false;
let editProductId = null;

// DOM Elements
const productNameInput = document.getElementById('productName');
const productRatingInput = document.getElementById('productRating');
const productCostInput = document.getElementById('productCost');
const creativeLinkInput = document.getElementById('creativeLink');
const sourcingUrlInput = document.getElementById('sourcingUrl');
const competitorDetailsInput = document.getElementById('competitorDetails');
const addProductBtn = document.getElementById('addProductBtn');
const updateProductBtn = document.getElementById('updateProductBtn');
const resetFormBtn = document.getElementById('resetFormBtn');
const productForm = document.getElementById('productForm');
const productTableBody = document.getElementById('productTableBody');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const sortByNameAsc = document.getElementById('sortByNameAsc');
const sortByRatingDesc = document.getElementById('sortByRatingDesc');
const sortByCostAsc = document.getElementById('sortByCostAsc');
const productCountBadge = document.getElementById('productCountBadge');
const totalProductsFooter = document.getElementById('totalProductsFooter');
const ratingValuePreview = document.getElementById('ratingValuePreview');

// Star preview update
function updateStarPreview() {
  let ratingVal = parseFloat(productRatingInput.value);
  if (isNaN(ratingVal)) ratingVal = 0;
  ratingVal = Math.min(5, Math.max(0, ratingVal));
  const fullStars = Math.floor(ratingVal);
  const hasHalf = (ratingVal - fullStars) >= 0.5;
  let starHtml = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) starHtml += '<i class="fas fa-star" style="color:#f5b342;"></i>';
    else if (i === fullStars+1 && hasHalf) starHtml += '<i class="fas fa-star-half-alt" style="color:#f5b342;"></i>';
    else starHtml += '<i class="far fa-star" style="color:#ccc;"></i>';
  }
  const starContainer = document.querySelector('#starPreview .star-icon');
  if(starContainer) starContainer.innerHTML = starHtml;
  if(ratingValuePreview) ratingValuePreview.innerText = ratingVal.toFixed(1);
}

productRatingInput.addEventListener('input', updateStarPreview);

// Sort state
let currentSort = { field: 'name', order: 'asc' };

// Filter + Search + Sort core logic
function getFilteredAndSearchedProducts() {
  let filtered = [...products];
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filterVal = filterSelect.value;
  
  if (searchTerm !== '') {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchTerm) || 
      (p.competitorDetails && p.competitorDetails.toLowerCase().includes(searchTerm))
    );
  }
  
  // Filter logic (cost thresholds in PKR)
  switch(filterVal) {
    case 'rating-high':
      filtered = filtered.filter(p => p.rating >= 4.0);
      break;
    case 'rating-low':
      filtered = filtered.filter(p => p.rating <= 2.5);
      break;
    case 'cost-low':
      filtered = filtered.filter(p => p.cost < 2500);
      break;
    case 'cost-high':
      filtered = filtered.filter(p => p.cost > 8000);
      break;
    default: break;
  }
  
  // Apply current sort
  filtered.sort((a,b) => {
    let aVal, bVal;
    if (currentSort.field === 'name') { 
      aVal = a.name.toLowerCase(); 
      bVal = b.name.toLowerCase(); 
    } else if (currentSort.field === 'rating') { 
      aVal = a.rating; 
      bVal = b.rating; 
    } else if (currentSort.field === 'cost') { 
      aVal = a.cost; 
      bVal = b.cost; 
    }
    if (currentSort.order === 'asc') return aVal > bVal ? 1 : -1;
    else return aVal < bVal ? 1 : -1;
  });
  return filtered;
}

// Escape HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Render table
function updateUI() {
  const filteredProducts = getFilteredAndSearchedProducts();
  if (filteredProducts.length === 0) {
    productTableBody.innerHTML = `<tr class="empty-row-message"><td colspan="7"><div class="empty-state"><i class="fas fa-database"></i> No matching products found. Add new or adjust filters.</div></tr>`;
  } else {
    let rows = '';
    filteredProducts.forEach(product => {
      const compShort = product.competitorDetails && product.competitorDetails.length > 60 
        ? product.competitorDetails.substring(0,57)+'...' 
        : (product.competitorDetails || '');
      rows += `
        <tr data-id="${product.id}">
          <td class="product-name-cell"><strong>${escapeHtml(product.name)}</strong></td>
          <td class="rating-cell"><span class="rating-badge">${product.rating.toFixed(1)} <i class="fas fa-star"></i></span></td>
          <td class="cost-cell"><span class="pkr-badge"><i class="fas fa-rupee-sign"></i> ${product.cost.toFixed(2)}</span></td>
          <td class="link-cell">${product.creativeLink ? `<a href="${product.creativeLink}" target="_blank" rel="noopener noreferrer"><i class="fas fa-play-circle"></i> Preview</a>` : '—'}</td>
          <td class="link-cell">${product.sourcingUrl ? `<a href="${product.sourcingUrl}" target="_blank" rel="noopener noreferrer"><i class="fas fa-link"></i> Source</a>` : '—'}</td>
          <td class="competitor-cell" title="${escapeHtml(product.competitorDetails || '')}">${escapeHtml(compShort) || '—'}</td>
          <td class="actions-cell">
            <button class="action-btn edit-btn" data-id="${product.id}"><i class="fas fa-edit"></i> Edit</button>
            <button class="action-btn delete-btn" data-id="${product.id}"><i class="fas fa-trash-alt"></i> Delete</button>
          </td>
        </tr>
      `;
    });
    productTableBody.innerHTML = rows;
    
    // Attach event listeners to dynamic buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.getAttribute('data-id'));
        handleEditProduct(id);
      });
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.getAttribute('data-id'));
        handleDeleteProduct(id);
      });
    });
  }
  const total = products.length;
  productCountBadge.innerText = `(${total} item${total !== 1 ? 's' : ''})`;
  totalProductsFooter.innerText = total;
}

// Form data extractor
function getFormData() {
  return {
    name: productNameInput.value.trim(),
    rating: parseFloat(productRatingInput.value),
    cost: parseFloat(productCostInput.value),
    creativeLink: creativeLinkInput.value.trim(),
    sourcingUrl: sourcingUrlInput.value.trim(),
    competitorDetails: competitorDetailsInput.value.trim()
  };
}

function isValidUrl(string) {
  if (!string) return true; // optional field
  try { new URL(string); return true; } catch (_) { return false; }
}

function validateForm(data) {
  if (!data.name || data.name.length < 2) { alert("Product name required (min 2 chars)"); return false; }
  if (isNaN(data.rating) || data.rating < 0 || data.rating > 5) { alert("Rating must be between 0 and 5"); return false; }
  if (isNaN(data.cost) || data.cost < 0) { alert("Cost must be a positive number (PKR)"); return false; }
  if (data.creativeLink && !isValidUrl(data.creativeLink)) { alert("Creative Link must be a valid URL (http/https)"); return false; }
  if (data.sourcingUrl && !isValidUrl(data.sourcingUrl)) { alert("Sourcing URL must be a valid URL"); return false; }
  return true;
}

function resetFormToDefault() {
  productForm.reset();
  editMode = false;
  editProductId = null;
  addProductBtn.style.display = 'inline-flex';
  updateProductBtn.style.display = 'none';
  productNameInput.value = '';
  productRatingInput.value = '';
  productCostInput.value = '';
  creativeLinkInput.value = '';
  sourcingUrlInput.value = '';
  competitorDetailsInput.value = '';
  updateStarPreview();
}

// Add product
function handleAddProduct(event) {
  event.preventDefault();
  const data = getFormData();
  if (!validateForm(data)) return;
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  const newProduct = { id: newId, ...data };
  products.push(newProduct);
  resetFormToDefault();
  updateUI();
}

// Edit product (populate form)
function handleEditProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  productNameInput.value = product.name;
  productRatingInput.value = product.rating;
  productCostInput.value = product.cost;
  creativeLinkInput.value = product.creativeLink || '';
  sourcingUrlInput.value = product.sourcingUrl || '';
  competitorDetailsInput.value = product.competitorDetails || '';
  editMode = true;
  editProductId = id;
  addProductBtn.style.display = 'none';
  updateProductBtn.style.display = 'inline-flex';
  updateStarPreview();
  document.getElementById('productFormSection').scrollIntoView({ behavior: 'smooth' });
}

// Update existing product
function handleUpdateProduct() {
  if (!editMode || editProductId === null) return;
  const data = getFormData();
  if (!validateForm(data)) return;
  const index = products.findIndex(p => p.id === editProductId);
  if (index !== -1) {
    products[index] = { ...products[index], ...data };
  }
  resetFormToDefault();
  updateUI();
}

// Delete product
function handleDeleteProduct(id) {
  if (confirm("Permanently delete this winning product?")) {
    products = products.filter(p => p.id !== id);
    if (editMode && editProductId === id) resetFormToDefault();
    updateUI();
  }
}

// Sort listeners
sortByNameAsc.addEventListener('click', () => { currentSort = { field: 'name', order: 'asc' }; updateUI(); });
sortByRatingDesc.addEventListener('click', () => { currentSort = { field: 'rating', order: 'desc' }; updateUI(); });
sortByCostAsc.addEventListener('click', () => { currentSort = { field: 'cost', order: 'asc' }; updateUI(); });
searchInput.addEventListener('input', () => updateUI());
filterSelect.addEventListener('change', () => updateUI());

// Form event binding
addProductBtn.addEventListener('click', handleAddProduct);
updateProductBtn.addEventListener('click', handleUpdateProduct);
resetFormBtn.addEventListener('click', (e) => { resetFormToDefault(); updateUI(); });
productForm.addEventListener('submit', (e) => e.preventDefault());

// PDF Export using html2canvas + jsPDF
async function exportToPDF() {
  const elementToCapture = document.querySelector('.dashboard-main');
  if (!elementToCapture) return;
  const exportBtn = document.getElementById('exportPdfBtnInline');
  const originalText = exportBtn.innerHTML;
  exportBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Generating PDF...';
  exportBtn.disabled = true;
  try {
    const canvas = await html2canvas(elementToCapture, { scale: 2, logging: false, useCORS: false });
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 190;
    const pageHeight = 277;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let position = 10;
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    let heightLeft = imgHeight;
    while (heightLeft > pageHeight) {
      position = heightLeft - pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, -position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    pdf.save('winning_products_report.pdf');
  } catch (err) {
    console.error('PDF error:', err);
    alert('Error generating PDF.');
  } finally {
    exportBtn.innerHTML = originalText;
    exportBtn.disabled = false;
  }
}

document.getElementById('exportPdfBtnInline').addEventListener('click', exportToPDF);
document.getElementById('navExportPdfBtn').addEventListener('click', exportToPDF);

// Navigation buttons
document.getElementById('navHomeBtn').addEventListener('click', () => {
  document.querySelector('.dashboard-main').scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('navAddBtn').addEventListener('click', () => {
  document.getElementById('productFormSection').scrollIntoView({ behavior: 'smooth' });
});
