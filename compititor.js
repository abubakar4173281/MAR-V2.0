// ==================== COMPETITOR ANALYZER MODULE ====================
// Advanced competitor analysis with market gap detection, recommendations, and visualizations

class CompetitorAnalyzer {
  constructor() {
    // State
    this.competitors = [];
    this.editMode = false;
    this.editId = null;
    this.priceChart = null;
    this.nextId = 1;
    
    // DOM Elements
    this.elements = {
      compName: document.getElementById('compName'),
      compProduct: document.getElementById('compProduct'),
      compPrice: document.getElementById('compPrice'),
      compRating: document.getElementById('compRating'),
      compMarketShare: document.getElementById('compMarketShare'),
      compStrengths: document.getElementById('compStrengths'),
      compWeaknesses: document.getElementById('compWeaknesses'),
      addBtn: document.getElementById('addCompetitorBtn'),
      resetBtn: document.getElementById('resetCompFormBtn'),
      clearAllBtn: document.getElementById('clearAllCompetitors'),
      competitorsList: document.getElementById('competitorsList'),
      competitorCount: document.getElementById('competitorCount'),
      opportunityScore: document.getElementById('opportunityScore'),
      opportunityBar: document.getElementById('opportunityBar'),
      marketInsight: document.getElementById('marketInsight'),
      recommendationsList: document.getElementById('recommendationsList')
    };
    
    // Load saved data from localStorage
    this.loadFromStorage();
    this.init();
  }
  
  // Initialize the analyzer
  init() {
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
    this.renderCompetitors();
    this.updateAnalysis();
    this.updatePriceChart();
    this.showToast('Competitor Analyzer Ready! Add competitors to get market insights', 'info');
  }
  
  // Setup event listeners
  setupEventListeners() {
    this.elements.addBtn.addEventListener('click', () => this.addOrUpdateCompetitor());
    this.elements.resetBtn.addEventListener('click', () => this.resetForm());
    this.elements.clearAllBtn.addEventListener('click', () => this.clearAllCompetitors());
    
    // Real-time analysis on input change
    ['compPrice', 'compRating', 'compMarketShare'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => this.updateAnalysis());
    });
  }
  
  // Keyboard shortcuts
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl + N: New competitor (focus on name field)
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        this.resetForm();
        this.elements.compName.focus();
        this.showToast('Ready to add new competitor', 'info');
      }
      
      // Ctrl + R: Reset form
      if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        this.resetForm();
        this.showToast('Form reset', 'info');
      }
      
      // Enter: Add competitor (when form fields are focused)
      if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT') {
          e.preventDefault();
          this.addOrUpdateCompetitor();
        }
      }
    });
  }
  
  // Add or update competitor
  addOrUpdateCompetitor() {
    const data = this.getFormData();
    
    if (!this.validateForm(data)) return;
    
    if (this.editMode && this.editId !== null) {
      // Update existing competitor
      const index = this.competitors.findIndex(c => c.id === this.editId);
      if (index !== -1) {
        this.competitors[index] = { ...this.competitors[index], ...data, id: this.editId };
        this.showToast(`${data.name} updated successfully!`, 'success');
      }
      this.editMode = false;
      this.editId = null;
      this.elements.addBtn.innerHTML = '<i class="fas fa-save"></i> Add Competitor';
      this.elements.addBtn.classList.remove('btn-warning');
      this.elements.addBtn.classList.add('btn-primary');
    } else {
      // Add new competitor
      const newCompetitor = {
        id: this.nextId++,
        ...data,
        createdAt: new Date().toISOString()
      };
      this.competitors.push(newCompetitor);
      this.showToast(`${data.name} added to analysis!`, 'success');
    }
    
    this.resetForm();
    this.saveToStorage();
    this.renderCompetitors();
    this.updateAnalysis();
    this.updatePriceChart();
  }
  
  // Get form data
  getFormData() {
    return {
      name: this.elements.compName.value.trim(),
      product: this.elements.compProduct.value.trim(),
      price: parseFloat(this.elements.compPrice.value) || 0,
      rating: parseFloat(this.elements.compRating.value) || 0,
      marketShare: parseFloat(this.elements.compMarketShare.value) || 0,
      strengths: this.elements.compStrengths.value.trim(),
      weaknesses: this.elements.compWeaknesses.value.trim()
    };
  }
  
  // Validate form data
  validateForm(data) {
    if (!data.name) {
      this.showToast('Please enter competitor name', 'error');
      return false;
    }
    if (data.price < 0) {
      this.showToast('Price must be a positive number', 'error');
      return false;
    }
    if (data.rating < 0 || data.rating > 5) {
      this.showToast('Rating must be between 0 and 5', 'error');
      return false;
    }
    if (data.marketShare < 0 || data.marketShare > 100) {
      this.showToast('Market share must be between 0 and 100', 'error');
      return false;
    }
    return true;
  }
  
  // Reset form
  resetForm() {
    this.elements.compName.value = '';
    this.elements.compProduct.value = '';
    this.elements.compPrice.value = '';
    this.elements.compRating.value = '';
    this.elements.compMarketShare.value = '';
    this.elements.compStrengths.value = '';
    this.elements.compWeaknesses.value = '';
    this.editMode = false;
    this.editId = null;
    this.elements.addBtn.innerHTML = '<i class="fas fa-save"></i> Add Competitor';
    this.elements.addBtn.classList.remove('btn-warning');
    this.elements.addBtn.classList.add('btn-primary');
  }
  
  // Edit competitor
  editCompetitor(id) {
    const competitor = this.competitors.find(c => c.id === id);
    if (!competitor) return;
    
    this.elements.compName.value = competitor.name;
    this.elements.compProduct.value = competitor.product || '';
    this.elements.compPrice.value = competitor.price;
    this.elements.compRating.value = competitor.rating;
    this.elements.compMarketShare.value = competitor.marketShare;
    this.elements.compStrengths.value = competitor.strengths || '';
    this.elements.compWeaknesses.value = competitor.weaknesses || '';
    
    this.editMode = true;
    this.editId = id;
    this.elements.addBtn.innerHTML = '<i class="fas fa-pen-alt"></i> Update Competitor';
    this.elements.addBtn.classList.remove('btn-primary');
    this.elements.addBtn.classList.add('btn-warning');
    
    this.elements.compName.scrollIntoView({ behavior: 'smooth' });
    this.showToast(`Editing ${competitor.name}`, 'info');
  }
  
  // Delete competitor
  deleteCompetitor(id) {
    const competitor = this.competitors.find(c => c.id === id);
    if (confirm(`Remove ${competitor?.name} from analysis?`)) {
      this.competitors = this.competitors.filter(c => c.id !== id);
      this.saveToStorage();
      this.renderCompetitors();
      this.updateAnalysis();
      this.updatePriceChart();
      this.showToast(`${competitor?.name} removed`, 'success');
    }
  }
  
  // Clear all competitors
  clearAllCompetitors() {
    if (this.competitors.length === 0) return;
    if (confirm(`Remove all ${this.competitors.length} competitors? This action cannot be undone.`)) {
      this.competitors = [];
      this.saveToStorage();
      this.renderCompetitors();
      this.updateAnalysis();
      this.updatePriceChart();
      this.showToast('All competitors cleared', 'success');
    }
  }
  
  // Render competitors list
  renderCompetitors() {
    if (this.competitors.length === 0) {
      this.elements.competitorsList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-chart-simple"></i>
          <p>No competitors added. Add your first competitor to start analysis!</p>
        </div>
      `;
      this.elements.competitorCount.innerText = '0';
      return;
    }
    
    // Sort by market share (highest first)
    const sorted = [...this.competitors].sort((a, b) => b.marketShare - a.marketShare);
    
    let html = '';
    sorted.forEach(comp => {
      const ratingStars = this.getRatingStars(comp.rating);
      html += `
        <div class="competitor-item" data-id="${comp.id}">
          <div class="competitor-header">
            <span class="competitor-name"><i class="fas fa-building"></i> ${this.escapeHtml(comp.name)}</span>
            <span class="competitor-price"><i class="fas fa-rupee-sign"></i> ${comp.price.toFixed(2)}</span>
          </div>
          <div style="font-size: 0.8rem; color: var(--text-light); margin-bottom: 8px;">
            ${comp.product ? `<i class="fas fa-box"></i> ${this.escapeHtml(comp.product)} | ` : ''}
            <i class="fas fa-star"></i> ${ratingStars} (${comp.rating.toFixed(1)})
          </div>
          <div style="font-size: 0.75rem; margin-bottom: 8px;">
            <span class="strength-badge"><i class="fas fa-check"></i> ${this.escapeHtml(comp.strengths || 'No strengths listed')}</span>
            <span class="weakness-badge" style="margin-left: 8px;"><i class="fas fa-exclamation"></i> ${this.escapeHtml(comp.weaknesses || 'No weaknesses listed')}</span>
          </div>
          <div class="price-comparison">
            <div class="price-bar">
              <div class="price-fill" style="width: ${Math.min(100, (comp.marketShare || 0))}%"></div>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 0.7rem;">
              <span>Market Share: ${comp.marketShare}%</span>
            </div>
          </div>
          <div class="action-buttons">
            <button class="icon-btn edit-btn" onclick="window.competitorAnalyzer.editCompetitor(${comp.id})">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button class="icon-btn delete-btn" onclick="window.competitorAnalyzer.deleteCompetitor(${comp.id})">
              <i class="fas fa-trash-alt"></i> Delete
            </button>
          </div>
        </div>
      `;
    });
    
    this.elements.competitorsList.innerHTML = html;
    this.elements.competitorCount.innerText = this.competitors.length;
  }
  
  // Get rating stars HTML
  getRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) stars += '<i class="fas fa-star" style="color:#f5b342;"></i>';
      else if (i === fullStars + 1 && hasHalf) stars += '<i class="fas fa-star-half-alt" style="color:#f5b342;"></i>';
      else stars += '<i class="far fa-star" style="color:#ccc;"></i>';
    }
    return stars;
  }
  
  // Update market gap analysis
  updateAnalysis() {
    if (this.competitors.length === 0) {
      this.elements.opportunityScore.innerText = '0';
      this.elements.opportunityBar.style.width = '0%';
      this.elements.marketInsight.innerHTML = 'Add competitors to see market gap analysis';
      this.updateRecommendations();
      return;
    }
    
    // Calculate average metrics
    const avgPrice = this.competitors.reduce((sum, c) => sum + c.price, 0) / this.competitors.length;
    const avgRating = this.competitors.reduce((sum, c) => sum + c.rating, 0) / this.competitors.length;
    const totalMarketShare = this.competitors.reduce((sum, c) => sum + c.marketShare, 0);
    
    // Calculate opportunity score
    // Higher opportunity = low avg price + high avg rating + low market concentration
    let opportunityScore = 0;
    
    // Price factor: lower prices = higher opportunity (max 40 points)
    const priceFactor = Math.min(40, Math.max(0, (1 - (avgPrice / (avgPrice + 5000))) * 40));
    
    // Rating factor: higher ratings = higher opportunity (max 30 points)
    const ratingFactor = (avgRating / 5) * 30;
    
    // Market concentration factor: lower concentration = higher opportunity (max 30 points)
    const concentration = totalMarketShare / this.competitors.length;
    const concentrationFactor = Math.min(30, Math.max(0, (1 - (concentration / 50)) * 30));
    
    opportunityScore = Math.round(priceFactor + ratingFactor + concentrationFactor);
    
    // Update UI
    this.elements.opportunityScore.innerText = opportunityScore;
    this.elements.opportunityBar.style.width = `${opportunityScore}%`;
    
    // Generate market insight
    let insight = '';
    if (opportunityScore >= 70) {
      insight = '🚀 Excellent market opportunity! Low competition and high demand potential. Consider entering this market segment now.';
    } else if (opportunityScore >= 50) {
      insight = '📈 Good market opportunity with moderate competition. Differentiate through quality or unique features.';
    } else if (opportunityScore >= 30) {
      insight = '⚠️ Moderate opportunity. High competition present. Focus on niche segments or value-added services.';
    } else {
      insight = '🔴 Challenging market with strong competition. Consider alternative market segments or innovative approaches.';
    }
    
    this.elements.marketInsight.innerHTML = insight;
    
    this.updateRecommendations();
  }
  
  // Generate strategic recommendations
  updateRecommendations() {
    if (this.competitors.length === 0) {
      this.elements.recommendationsList.innerHTML = '<li><i class="fas fa-plus-circle"></i> Add competitors to see recommendations</li>';
      return;
    }
    
    const recommendations = [];
    
    // Find cheapest competitor
    const cheapest = this.competitors.reduce((min, c) => c.price < min.price ? c : min, this.competitors[0]);
    // Find highest rated competitor
    const highestRated = this.competitors.reduce((max, c) => c.rating > max.rating ? c : max, this.competitors[0]);
    // Find competitor with largest market share
    const marketLeader = this.competitors.reduce((max, c) => c.marketShare > max.marketShare ? c : max, this.competitors[0]);
    
    // Price-based recommendation
    if (cheapest.price > 0) {
      recommendations.push({
        icon: 'fa-tag',
        text: `Consider pricing below ₨ ${(cheapest.price * 0.9).toFixed(0)} to undercut ${cheapest.name}`
      });
    }
    
    // Quality-based recommendation
    if (highestRated.rating < 4.5) {
      recommendations.push({
        icon: 'fa-star',
        text: 'Focus on product quality - current competitors have rating gaps of up to 0.5 stars'
      });
    }
    
    // Market share gap recommendation
    const remainingShare = 100 - this.competitors.reduce((sum, c) => sum + c.marketShare, 0);
    if (remainingShare > 30) {
      recommendations.push({
        icon: 'fa-chart-line',
        text: `${remainingShare}% market share available for new entrants - excellent opportunity!`
      });
    } else {
      recommendations.push({
        icon: 'fa-chart-line',
        text: 'Market is concentrated. Differentiate through unique features or superior customer service.'
      });
    }
    
    // Strength/weakness analysis
    const allStrengths = this.competitors.flatMap(c => c.strengths?.toLowerCase().split(',') || []);
    const allWeaknesses = this.competitors.flatMap(c => c.weaknesses?.toLowerCase().split(',') || []);
    
    if (allWeaknesses.includes('expensive') || allWeaknesses.includes('high price')) {
      recommendations.push({
        icon: 'fa-rupee-sign',
        text: 'Competitors have pricing weaknesses - position yourself as a value-for-money alternative.'
      });
    }
    
    if (allWeaknesses.includes('poor customer service') || allWeaknesses.includes('bad support')) {
      recommendations.push({
        icon: 'fa-headset',
        text: 'Customer service gap identified - excellent opportunity to differentiate through support quality.'
      });
    }
    
    // Add market leader strategy
    recommendations.push({
      icon: 'fa-chart-simple',
      text: `${marketLeader.name} leads with ${marketLeader.marketShare}% market share. Study their success factors.`
    });
    
    // Render recommendations
    let html = '';
    recommendations.slice(0, 5).forEach(rec => {
      html += `<li><i class="fas ${rec.icon}"></i> ${this.escapeHtml(rec.text)}</li>`;
    });
    
    this.elements.recommendationsList.innerHTML = html;
  }
  
  // Update price comparison chart
  updatePriceChart() {
    if (this.competitors.length === 0) {
      if (this.priceChart) {
        this.priceChart.destroy();
        this.priceChart = null;
      }
      return;
    }
    
    const labels = this.competitors.map(c => c.name);
    const prices = this.competitors.map(c => c.price);
    const ratings = this.competitors.map(c => c.rating * 100); // Scale for visibility
    
    const ctx = document.getElementById('priceChart').getContext('2d');
    
    if (this.priceChart) {
      this.priceChart.destroy();
    }
    
    this.priceChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Price (PKR)',
            data: prices,
            backgroundColor: 'rgba(31, 110, 92, 0.8)',
            borderColor: 'rgb(31, 110, 92)',
            borderWidth: 1,
            yAxisID: 'y'
          },
          {
            label: 'Rating Score (scaled)',
            data: ratings,
            backgroundColor: 'rgba(244, 197, 66, 0.8)',
            borderColor: 'rgb(244, 197, 66)',
            borderWidth: 1,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'top', labels: { font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                if (ctx.dataset.label === 'Price (PKR)') {
                  return `Price: ₨ ${ctx.raw.toFixed(2)}`;
                }
                return `Rating: ${(ctx.raw / 100).toFixed(1)} ★`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Price (PKR)', font: { size: 11 } }
          },
          y1: {
            position: 'right',
            beginAtZero: true,
            max: 500,
            title: { display: true, text: 'Rating (0-5)', font: { size: 11 } },
            ticks: {
              callback: (val) => (val / 100).toFixed(1)
            }
          }
        }
      }
    });
  }
  
  // Save to localStorage
  saveToStorage() {
    const data = {
      competitors: this.competitors,
      nextId: this.nextId
    };
    localStorage.setItem('competitorAnalyzerData', JSON.stringify(data));
  }
  
  // Load from localStorage
  loadFromStorage() {
    const saved = localStorage.getItem('competitorAnalyzerData');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.competitors = data.competitors || [];
        this.nextId = data.nextId || Math.max(1, ...this.competitors.map(c => c.id), 0) + 1;
      } catch (e) {
        console.error('Failed to load saved data', e);
      }
    }
    
    // Add sample data if empty
    if (this.competitors.length === 0) {
      this.competitors = [
        {
          id: 1,
          name: 'GlowTech',
          product: 'LED Face Mask',
          price: 6999,
          rating: 4.5,
          marketShare: 35,
          strengths: 'Premium quality, Fast delivery',
          weaknesses: 'Expensive, Limited colors'
        },
        {
          id: 2,
          name: 'SkinPro',
          product: 'LED Therapy Mask',
          price: 5499,
          rating: 4.2,
          marketShare: 28,
          strengths: 'Affordable, Good customer service',
          weaknesses: 'Lower quality materials'
        },
        {
          id: 3,
          name: 'Lumina Beauty',
          product: 'Light Therapy Mask',
          price: 7999,
          rating: 4.7,
          marketShare: 22,
          strengths: 'High quality, Multiple light modes',
          weaknesses: 'Very expensive, Heavy'
        }
      ];
      this.nextId = 4;
      this.saveToStorage();
    }
  }
  
  // Show toast notification
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      info: 'fa-info-circle',
      warning: 'fa-exclamation-triangle'
    };
    
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
      color: white;
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 10px;
    `;
    toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
  
  // Escape HTML
  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }
  
  // Initialize mobile menu
  initMobileMenu() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navbar = document.getElementById('navbar');
    if (mobileBtn && navbar) {
      mobileBtn.addEventListener('click', () => {
        navbar.classList.toggle('show');
      });
    }
  }
  
  // Export to PDF
  async exportToPDF() {
    const element = document.querySelector('.card');
    if (!element) return;
    
    const exportBtn = document.getElementById('navExportPdfBtn');
    const originalText = exportBtn.innerHTML;
    exportBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Generating...';
    exportBtn.disabled = true;
    
    try {
      const canvas = await html2canvas(element, { scale: 2, logging: false });
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save('competitor_analysis_report.pdf');
      this.showToast('PDF exported successfully!', 'success');
    } catch (err) {
      console.error(err);
      this.showToast('Error exporting PDF', 'error');
    } finally {
      exportBtn.innerHTML = originalText;
      exportBtn.disabled = false;
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.competitorAnalyzer = new CompetitorAnalyzer();
  window.competitorAnalyzer.initMobileMenu();
  
  // Export PDF button
  const exportBtn = document.getElementById('navExportPdfBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => window.competitorAnalyzer.exportToPDF());
  }
});