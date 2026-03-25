// ==================== PROFIT CALCULATOR MODULE ====================
// Advanced financial calculator with real-time updates, charting, and keyboard support

class ProfitCalculator {
  constructor() {
    // DOM Elements
    this.elements = {
      productCost: document.getElementById('productCost'),
      sellingPrice: document.getElementById('sellingPrice'),
      shippingCost: document.getElementById('shippingCost'),
      platformFee: document.getElementById('platformFee'),
      marketingCost: document.getElementById('marketingCost'),
      unitsSold: document.getElementById('unitsSold'),
      profitPerUnit: document.getElementById('profitPerUnit'),
      grossMargin: document.getElementById('grossMargin'),
      roi: document.getElementById('roi'),
      totalProfit: document.getElementById('totalProfit'),
      breakEven: document.getElementById('breakEven'),
      marginBadge: document.getElementById('marginBadge'),
      unitsDisplay: document.getElementById('unitsDisplay')
    };
    
    this.chart = null;
    this.currentInputIndex = 0;
    this.inputFields = [
      this.elements.productCost,
      this.elements.sellingPrice,
      this.elements.shippingCost,
      this.elements.platformFee,
      this.elements.marketingCost,
      this.elements.unitsSold
    ];
    
    this.init();
  }
  
  // Calculate total cost per unit
  calculateTotalCostPerUnit() {
    const productCost = this.getNumber(this.elements.productCost.value);
    const shippingCost = this.getNumber(this.elements.shippingCost.value);
    const marketingCost = this.getNumber(this.elements.marketingCost.value);
    const platformFeePercent = this.getNumber(this.elements.platformFee.value);
    const sellingPrice = this.getNumber(this.elements.sellingPrice.value);
    
    const platformFeeAmount = (sellingPrice * platformFeePercent) / 100;
    return productCost + shippingCost + marketingCost + platformFeeAmount;
  }
  
  // Calculate profit per unit
  calculateProfitPerUnit() {
    const sellingPrice = this.getNumber(this.elements.sellingPrice.value);
    const totalCost = this.calculateTotalCostPerUnit();
    return sellingPrice - totalCost;
  }
  
  // Calculate gross margin percentage
  calculateGrossMargin() {
    const profitPerUnit = this.calculateProfitPerUnit();
    const sellingPrice = this.getNumber(this.elements.sellingPrice.value);
    if (sellingPrice === 0) return 0;
    return (profitPerUnit / sellingPrice) * 100;
  }
  
  // Calculate ROI
  calculateROI() {
    const profitPerUnit = this.calculateProfitPerUnit();
    const totalCostPerUnit = this.calculateTotalCostPerUnit();
    const units = this.getNumber(this.elements.unitsSold.value);
    const totalProfit = profitPerUnit * units;
    const totalInvestment = totalCostPerUnit * units;
    if (totalInvestment === 0) return 0;
    return (totalProfit / totalInvestment) * 100;
  }
  
  // Calculate total profit
  calculateTotalProfit() {
    const profitPerUnit = this.calculateProfitPerUnit();
    const units = this.getNumber(this.elements.unitsSold.value);
    return profitPerUnit * units;
  }
  
  // Calculate break-even point
  calculateBreakEven() {
    const profitPerUnit = this.calculateProfitPerUnit();
    const totalCostPerUnit = this.calculateTotalCostPerUnit();
    const productCost = this.getNumber(this.elements.productCost.value);
    const shippingCost = this.getNumber(this.elements.shippingCost.value);
    const marketingCost = this.getNumber(this.elements.marketingCost.value);
    const platformFeePercent = this.getNumber(this.elements.platformFee.value);
    const sellingPrice = this.getNumber(this.elements.sellingPrice.value);
    
    const platformFeeAmount = (sellingPrice * platformFeePercent) / 100;
    const fixedCosts = productCost + shippingCost + marketingCost + platformFeeAmount;
    
    if (profitPerUnit <= 0) return Infinity;
    return Math.ceil(fixedCosts / profitPerUnit);
  }
  
  // Get margin badge class
  getMarginBadge(margin) {
    if (margin >= 30) return { text: 'Excellent Margin', class: 'badge-high' };
    if (margin >= 15) return { text: 'Good Margin', class: 'badge-medium' };
    return { text: 'Low Margin', class: 'badge-low' };
  }
  
  // Helper to parse number
  getNumber(value) {
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }
  
  // Format currency (PKR)
  formatCurrency(amount) {
    return `₨ ${amount.toFixed(2)}`;
  }
  
  // Update all UI elements
  updateUI() {
    const profitPerUnit = this.calculateProfitPerUnit();
    const grossMargin = this.calculateGrossMargin();
    const roi = this.calculateROI();
    const totalProfit = this.calculateTotalProfit();
    const breakEven = this.calculateBreakEven();
    const units = this.getNumber(this.elements.unitsSold.value);
    const marginInfo = this.getMarginBadge(grossMargin);
    
    // Update profit per unit display
    if (profitPerUnit >= 0) {
      this.elements.profitPerUnit.innerHTML = this.formatCurrency(profitPerUnit);
      this.elements.profitPerUnit.className = 'result-value positive';
    } else {
      this.elements.profitPerUnit.innerHTML = this.formatCurrency(profitPerUnit);
      this.elements.profitPerUnit.className = 'result-value negative';
    }
    
    // Update gross margin
    this.elements.grossMargin.innerHTML = `${grossMargin.toFixed(2)}%`;
    this.elements.marginBadge.innerHTML = `<span class="badge-profit ${marginInfo.class}">${marginInfo.text}</span>`;
    
    // Update ROI
    if (roi >= 0) {
      this.elements.roi.innerHTML = `${roi.toFixed(2)}%`;
      this.elements.roi.className = 'result-value positive';
    } else {
      this.elements.roi.innerHTML = `${roi.toFixed(2)}%`;
      this.elements.roi.className = 'result-value negative';
    }
    
    // Update total profit
    if (totalProfit >= 0) {
      this.elements.totalProfit.innerHTML = this.formatCurrency(totalProfit);
      this.elements.totalProfit.className = 'result-value positive';
    } else {
      this.elements.totalProfit.innerHTML = this.formatCurrency(totalProfit);
      this.elements.totalProfit.className = 'result-value negative';
    }
    
    // Update break-even
    if (breakEven === Infinity || breakEven > 10000) {
      this.elements.breakEven.innerHTML = 'Not profitable';
    } else {
      this.elements.breakEven.innerHTML = `${breakEven} units`;
    }
    
    // Update units display
    this.elements.unitsDisplay.innerText = units;
    
    // Update chart
    this.updateChart();
  }
  
  // Update chart visualization
  updateChart() {
    const productCost = this.getNumber(this.elements.productCost.value);
    const shippingCost = this.getNumber(this.elements.shippingCost.value);
    const marketingCost = this.getNumber(this.elements.marketingCost.value);
    const platformFeePercent = this.getNumber(this.elements.platformFee.value);
    const sellingPrice = this.getNumber(this.elements.sellingPrice.value);
    const platformFeeAmount = (sellingPrice * platformFeePercent) / 100;
    const profitPerUnit = this.calculateProfitPerUnit();
    
    const data = {
      labels: ['Product Cost', 'Shipping', 'Marketing', 'Platform Fee', 'Profit'],
      datasets: [{
        label: 'Cost Breakdown (PKR)',
        data: [productCost, shippingCost, marketingCost, platformFeeAmount, Math.max(0, profitPerUnit)],
        backgroundColor: [
          'rgba(31, 110, 92, 0.8)',
          'rgba(244, 197, 66, 0.8)',
          'rgba(230, 126, 34, 0.8)',
          'rgba(52, 152, 219, 0.8)',
          profitPerUnit >= 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(31, 110, 92)',
          'rgb(244, 197, 66)',
          'rgb(230, 126, 34)',
          'rgb(52, 152, 219)',
          profitPerUnit >= 0 ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'
        ],
        borderWidth: 1
      }]
    };
    
    const config = {
      type: 'bar',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'top', labels: { font: { size: 11 } } },
          tooltip: { callbacks: { label: (ctx) => `₨ ${ctx.raw.toFixed(2)}` } }
        },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: 'Amount (PKR)', font: { size: 11 } } },
          x: { ticks: { font: { size: 10 } } }
        }
      }
    };
    
    if (this.chart) {
      this.chart.destroy();
    }
    const ctx = document.getElementById('profitChart').getContext('2d');
    this.chart = new Chart(ctx, config);
  }
  
  // Apply preset values
  applyPreset(preset) {
    switch(preset) {
      case 'low':
        this.elements.productCost.value = 2000;
        this.elements.sellingPrice.value = 2500;
        this.elements.shippingCost.value = 200;
        this.elements.platformFee.value = 5;
        this.elements.marketingCost.value = 300;
        this.elements.unitsSold.value = 50;
        break;
      case 'medium':
        this.elements.productCost.value = 1500;
        this.elements.sellingPrice.value = 3000;
        this.elements.shippingCost.value = 150;
        this.elements.platformFee.value = 5;
        this.elements.marketingCost.value = 200;
        this.elements.unitsSold.value = 100;
        break;
      case 'high':
        this.elements.productCost.value = 800;
        this.elements.sellingPrice.value = 3500;
        this.elements.shippingCost.value = 100;
        this.elements.platformFee.value = 5;
        this.elements.marketingCost.value = 150;
        this.elements.unitsSold.value = 200;
        break;
    }
    this.updateUI();
  }
  
  // Reset all fields to default
  resetCalculator() {
    this.elements.productCost.value = 1000;
    this.elements.sellingPrice.value = 2500;
    this.elements.shippingCost.value = 150;
    this.elements.platformFee.value = 5;
    this.elements.marketingCost.value = 200;
    this.elements.unitsSold.value = 100;
    this.updateUI();
  }
  
  // Keyboard navigation and shortcuts
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Enter key - calculate (already real-time, but force update)
      if (e.key === 'Enter') {
        e.preventDefault();
        this.updateUI();
        this.showToast('Calculation updated!', 'success');
      }
      
      // R key - reset
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.resetCalculator();
        this.showToast('Calculator reset to default values', 'info');
      }
      
      // Escape - clear current focused field
      if (e.key === 'Escape') {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT') {
          activeElement.value = '';
          this.updateUI();
          this.showToast('Field cleared', 'info');
        }
      }
      
      // Arrow up/down for input navigation
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.currentInputIndex = (this.currentInputIndex - 1 + this.inputFields.length) % this.inputFields.length;
        this.inputFields[this.currentInputIndex].focus();
      }
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.currentInputIndex = (this.currentInputIndex + 1) % this.inputFields.length;
        this.inputFields[this.currentInputIndex].focus();
      }
    });
  }
  
  // Simple toast notification
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
      color: white;
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }
  
  // Add CSS animations for toast
  addToastStyles() {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Setup event listeners for real-time calculation
  setupEventListeners() {
    const inputs = [
      this.elements.productCost,
      this.elements.sellingPrice,
      this.elements.shippingCost,
      this.elements.platformFee,
      this.elements.marketingCost,
      this.elements.unitsSold
    ];
    
    inputs.forEach(input => {
      input.addEventListener('input', () => this.updateUI());
      input.addEventListener('change', () => this.updateUI());
    });
    
    // Preset buttons
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const preset = btn.getAttribute('data-preset');
        this.applyPreset(preset);
      });
    });
    
    // Reset button
    document.getElementById('resetCalculator').addEventListener('click', () => this.resetCalculator());
    
    // Export PDF button
    document.getElementById('navExportPdfBtn')?.addEventListener('click', () => this.exportToPDF());
  }
  
  // Export calculator data to PDF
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
      pdf.save('profit_calculation_report.pdf');
      this.showToast('PDF exported successfully!', 'success');
    } catch (err) {
      console.error(err);
      this.showToast('Error exporting PDF', 'error');
    } finally {
      exportBtn.innerHTML = originalText;
      exportBtn.disabled = false;
    }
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
  
  // Initialize the calculator
  init() {
    this.addToastStyles();
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
    this.initMobileMenu();
    this.updateUI();
    this.showToast('Profit Calculator Ready! Use keyboard shortcuts for faster calculations', 'info');
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new ProfitCalculator();
});