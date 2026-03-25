// ==================== PDF REPORT GENERATOR MODULE ====================
// Professional PDF report generation for all dashboard pages
// Supports multi-page export, high-quality rendering, and customizable reports

class PDFReportGenerator {
  constructor() {
    this.isGenerating = false;
    this.reportHistory = [];
    this.loadHistory();
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.injectPDFStyles();
    console.log('PDF Report Generator initialized');
  }

  setupEventListeners() {
    // Add PDF generation buttons to all pages
    const pdfButtons = document.querySelectorAll('.pdf-generate-btn, #navExportPdfBtn, #exportPdfBtnInline');
    pdfButtons.forEach(btn => {
      btn.addEventListener('click', (e) => this.generateFullReport(e));
    });

    // Add custom report options if needed
    const customReportBtn = document.getElementById('customReportBtn');
    if (customReportBtn) {
      customReportBtn.addEventListener('click', () => this.showReportOptions());
    }
  }

  // Generate complete report of current page
  async generateFullReport(event) {
    if (event) event.preventDefault();
    
    if (this.isGenerating) {
      this.showToast('Report generation in progress...', 'warning');
      return;
    }

    this.isGenerating = true;
    const btn = event?.target?.closest('button');
    const originalText = btn ? btn.innerHTML : 'Generate PDF';
    
    if (btn) {
      btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Generating Report...';
      btn.disabled = true;
    }

    try {
      // Get the main content to capture
      const elementToCapture = this.getMainContentElement();
      if (!elementToCapture) {
        throw new Error('No content to capture');
      }

      // Add temporary class for PDF optimization
      elementToCapture.classList.add('pdf-capture-mode');
      
      // Wait for fonts and images to load
      await this.waitForFontsAndImages(elementToCapture);
      
      // Capture with high quality
      const canvas = await html2canvas(elementToCapture, {
        scale: 2.5,
        logging: false,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        windowWidth: elementToCapture.scrollWidth,
        windowHeight: elementToCapture.scrollHeight,
        onclone: (clonedDoc, element) => {
          // Ensure charts are rendered properly in clone
          this.optimizeClonedElement(element);
        }
      });
      
      // Remove temporary class
      elementToCapture.classList.remove('pdf-capture-mode');
      
      // Generate PDF
      const pdf = new jspdf.jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });
      
      const imgWidth = 190; // A4 width in mm with margins
      const pageHeight = 277; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let position = 10;
      let heightLeft = imgHeight;
      
      // Add header with page info
      this.addPDFHeader(pdf);
      
      // Add main content
      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      // Add additional pages if content overflows
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        this.addPDFHeader(pdf);
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Add footer to all pages
      const pageCount = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        this.addPDFFooter(pdf, i, pageCount);
      }
      
      // Generate filename with timestamp
      const filename = this.generateFilename();
      pdf.save(filename);
      
      // Save to history
      this.saveToHistory({
        filename: filename,
        timestamp: new Date().toISOString(),
        page: this.getCurrentPageName(),
        dataCount: this.getDataCount()
      });
      
      this.showToast('Report generated successfully!', 'success');
      
    } catch (error) {
      console.error('PDF Generation Error:', error);
      this.showToast('Error generating report. Please try again.', 'error');
    } finally {
      this.isGenerating = false;
      if (btn) {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }
    }
  }

  // Get the main content element to capture
  getMainContentElement() {
    // Try to get dashboard-main first
    let element = document.querySelector('.dashboard-main');
    if (element && element.children.length > 0) {
      return element;
    }
    
    // Fallback to main content
    element = document.querySelector('main');
    if (element) return element;
    
    // Fallback to app container
    return document.querySelector('.app-container');
  }

  // Get current page name
  getCurrentPageName() {
    const title = document.querySelector('title');
    if (title) {
      const pageName = title.innerText.replace(' | MAR Research Suite', '');
      return pageName;
    }
    
    // Check URL
    if (window.location.pathname.includes('profit')) return 'Profit Calculator';
    if (window.location.pathname.includes('competitor')) return 'Competitor Analyzer';
    if (window.location.pathname.includes('about')) return 'About Us';
    return 'Product Dashboard';
  }

  // Get data count for report metadata
  getDataCount() {
    // Try to get product count
    const productCount = document.getElementById('productCountBadge');
    if (productCount) {
      const match = productCount.innerText.match(/\d+/);
      if (match) return `${match[0]} products`;
    }
    
    // Try to get competitor count
    const competitorCount = document.getElementById('competitorCount');
    if (competitorCount) {
      return `${competitorCount.innerText} competitors`;
    }
    
    return 'Various data';
  }

  // Generate filename with timestamp
  generateFilename() {
    const date = new Date();
    const timestamp = date.toISOString().slice(0, 19).replace(/:/g, '-');
    const pageName = this.getCurrentPageName().toLowerCase().replace(/\s+/g, '_');
    return `MAR_${pageName}_report_${timestamp}.pdf`;
  }

  // Add professional header to PDF
  addPDFHeader(pdf) {
    const pageWidth = pdf.internal.pageSize.getWidth();
    
    // Add logo area
    pdf.setFontSize(10);
    pdf.setTextColor(31, 110, 92);
    pdf.setFont('helvetica', 'bold');
    pdf.text('MAR Intelligence Suite', 10, 15);
    
    pdf.setFontSize(8);
    pdf.setTextColor(86, 126, 116);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Winning Product Research & Analytics', 10, 21);
    
    // Add separator line
    pdf.setDrawColor(238, 242, 247);
    pdf.setLineWidth(0.5);
    pdf.line(10, 25, pageWidth - 10, 25);
    
    // Add report title
    const pageName = this.getCurrentPageName();
    pdf.setFontSize(14);
    pdf.setTextColor(11, 43, 38);
    pdf.setFont('helvetica', 'bold');
    pdf.text(pageName, 10, 35);
    
    // Add date
    const dateStr = new Date().toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.setFontSize(8);
    pdf.setTextColor(86, 126, 116);
    pdf.text(`Generated: ${dateStr}`, pageWidth - 50, 35);
  }

  // Add professional footer to PDF
  addPDFFooter(pdf, pageNum, totalPages) {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    pdf.setDrawColor(238, 242, 247);
    pdf.setLineWidth(0.5);
    pdf.line(10, pageHeight - 15, pageWidth - 10, pageHeight - 15);
    
    pdf.setFontSize(7);
    pdf.setTextColor(86, 126, 116);
    pdf.setFont('helvetica', 'normal');
    pdf.text('© MAR (Muhammad Abubakr Rashid) - All Rights Reserved', 10, pageHeight - 8);
    pdf.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 25, pageHeight - 8);
  }

  // Optimize cloned element for PDF rendering
  optimizeClonedElement(element) {
    if (!element) return;
    
    // Ensure all charts are properly sized
    const charts = element.querySelectorAll('canvas');
    charts.forEach(chart => {
      if (chart.width > 0 && chart.height > 0) {
        chart.style.width = '100%';
        chart.style.height = 'auto';
      }
    });
    
    // Fix any broken images
    const images = element.querySelectorAll('img');
    images.forEach(img => {
      if (!img.complete || img.naturalWidth === 0) {
        img.style.display = 'none';
      }
    });
    
    // Ensure proper text rendering
    const textElements = element.querySelectorAll('p, h1, h2, h3, span, div');
    textElements.forEach(el => {
      if (el.innerText && el.innerText.trim()) {
        el.style.fontSmoothing = 'antialiased';
      }
    });
  }

  // Wait for fonts and images to load
  async waitForFontsAndImages(element) {
    // Wait for images
    const images = element.querySelectorAll('img');
    const imagePromises = Array.from(images).map(img => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    });
    
    // Wait for fonts
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    
    await Promise.all(imagePromises);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Inject PDF-specific styles
  injectPDFStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .pdf-capture-mode {
        padding: 20px !important;
        background: white !important;
      }
      
      .pdf-capture-mode .card {
        break-inside: avoid;
        page-break-inside: avoid;
        margin-bottom: 20px !important;
      }
      
      .pdf-capture-mode canvas,
      .pdf-capture-mode img {
        max-width: 100%;
        height: auto;
      }
      
      @media print {
        body {
          padding: 0;
          margin: 0;
        }
        
        .main-header,
        .mobile-welcome,
        .navbar,
        .mobile-menu-btn,
        .keyboard-hint {
          display: none !important;
        }
        
        .card {
          break-inside: avoid;
          page-break-inside: avoid;
          box-shadow: none;
          border: 1px solid #eef2f7;
        }
        
        .dashboard-footer {
          position: fixed;
          bottom: 0;
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Generate selective report (specific sections only)
  async generateSelectiveReport(sections) {
    if (!sections || sections.length === 0) {
      this.showToast('Please select sections to include', 'warning');
      return;
    }
    
    this.isGenerating = true;
    
    try {
      const pdf = new jspdf.jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      let isFirstPage = true;
      
      for (const sectionId of sections) {
        const section = document.getElementById(sectionId);
        if (!section) continue;
        
        section.classList.add('pdf-capture-mode');
        await this.waitForFontsAndImages(section);
        
        const canvas = await html2canvas(section, {
          scale: 2,
          logging: false,
          backgroundColor: '#ffffff'
        });
        
        section.classList.remove('pdf-capture-mode');
        
        const imgWidth = 190;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const imgData = canvas.toDataURL('image/png');
        
        if (!isFirstPage) {
          pdf.addPage();
        }
        
        this.addPDFHeader(pdf);
        pdf.addImage(imgData, 'PNG', 10, 40, imgWidth, imgHeight);
        this.addPDFFooter(pdf, pdf.internal.getNumberOfPages(), sections.length);
        
        isFirstPage = false;
      }
      
      const filename = `MAR_selective_report_${Date.now()}.pdf`;
      pdf.save(filename);
      this.showToast('Selective report generated!', 'success');
      
    } catch (error) {
      console.error('Selective PDF Error:', error);
      this.showToast('Error generating selective report', 'error');
    } finally {
      this.isGenerating = false;
    }
  }

  // Show report options modal
  showReportOptions() {
    const modal = document.createElement('div');
    modal.className = 'pdf-modal-overlay';
    modal.innerHTML = `
      <div class="pdf-modal">
        <div class="pdf-modal-header">
          <h3><i class="fas fa-file-pdf"></i> Report Options</h3>
          <button class="pdf-modal-close">&times;</button>
        </div>
        <div class="pdf-modal-body">
          <p>Select sections to include in your report:</p>
          <div class="pdf-section-list">
            ${this.getSectionCheckboxes()}
          </div>
          <div class="pdf-options">
            <label>
              <input type="checkbox" id="includeHeader" checked> Include Header
            </label>
            <label>
              <input type="checkbox" id="includeFooter" checked> Include Footer
            </label>
            <label>
              <input type="checkbox" id="includeCharts" checked> Include Charts
            </label>
          </div>
        </div>
        <div class="pdf-modal-footer">
          <button class="btn btn-secondary" id="cancelPdfModal">Cancel</button>
          <button class="btn btn-primary" id="generateCustomReport">Generate Report</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeBtn = modal.querySelector('.pdf-modal-close');
    const cancelBtn = modal.querySelector('#cancelPdfModal');
    const generateBtn = modal.querySelector('#generateCustomReport');
    
    const closeModal = () => modal.remove();
    
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    generateBtn.addEventListener('click', async () => {
      const selectedSections = Array.from(
        modal.querySelectorAll('.pdf-section-checkbox:checked')
      ).map(cb => cb.value);
      
      closeModal();
      await this.generateSelectiveReport(selectedSections);
    });
  }

  // Get section checkboxes for modal
  getSectionCheckboxes() {
    const sections = document.querySelectorAll('.card');
    if (sections.length === 0) {
      return '<p>No sections found on this page.</p>';
    }
    
    let html = '';
    sections.forEach((section, index) => {
      const title = section.querySelector('.card-header h2')?.innerText || `Section ${index + 1}`;
      const id = section.id || `section-${index}`;
      if (!section.id) section.id = id;
      html += `
        <label class="pdf-checkbox-label">
          <input type="checkbox" class="pdf-section-checkbox" value="${id}" checked>
          <span>${title}</span>
        </label>
      `;
    });
    
    return html;
  }

  // Save report to history
  saveToHistory(report) {
    this.reportHistory.unshift(report);
    if (this.reportHistory.length > 20) {
      this.reportHistory.pop();
    }
    localStorage.setItem('pdfReportHistory', JSON.stringify(this.reportHistory));
  }

  // Load report history
  loadHistory() {
    const saved = localStorage.getItem('pdfReportHistory');
    if (saved) {
      try {
        this.reportHistory = JSON.parse(saved);
      } catch (e) {
        this.reportHistory = [];
      }
    }
  }

  // Show report history
  showReportHistory() {
    if (this.reportHistory.length === 0) {
      this.showToast('No report history found', 'info');
      return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'pdf-modal-overlay';
    modal.innerHTML = `
      <div class="pdf-modal pdf-modal-large">
        <div class="pdf-modal-header">
          <h3><i class="fas fa-history"></i> Report History</h3>
          <button class="pdf-modal-close">&times;</button>
        </div>
        <div class="pdf-modal-body">
          <div class="pdf-history-list">
            ${this.reportHistory.map(report => `
              <div class="pdf-history-item">
                <div>
                  <strong>${report.filename}</strong>
                  <small>${new Date(report.timestamp).toLocaleString()}</small>
                  <span class="history-badge">${report.page} | ${report.dataCount}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="pdf-modal-footer">
          <button class="btn btn-secondary" id="closeHistoryModal">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeBtn = modal.querySelector('.pdf-modal-close');
    const closeModalBtn = modal.querySelector('#closeHistoryModal');
    const closeModal = () => modal.remove();
    
    closeBtn.addEventListener('click', closeModal);
    closeModalBtn.addEventListener('click', closeModal);
  }

  // Toast notification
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
      z-index: 10000;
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
}

// Initialize PDF Report Generator when DOM is ready
let pdfGenerator;

document.addEventListener('DOMContentLoaded', () => {
  pdfGenerator = new PDFReportGenerator();
  
  // Add global access for console debugging
  window.pdfGenerator = pdfGenerator;
  
  // Add history button if needed
  const historyBtn = document.getElementById('reportHistoryBtn');
  if (historyBtn) {
    historyBtn.addEventListener('click', () => pdfGenerator.showReportHistory());
  }
});