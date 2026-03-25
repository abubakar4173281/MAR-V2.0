// ==================== ABOUT PAGE JAVASCRIPT ====================
// Interactive features for About Us page

class AboutPage {
  constructor() {
    this.init();
  }

  init() {
    this.setupAnimations();
    this.setupCounterAnimation();
    this.setupMobileMenu();
    this.setupContactForm();
    this.setupPDFExport();
    console.log('✅ About Page Loaded | MAR Intelligence Agency');
  }

  // Setup scroll animations
  setupAnimations() {
    const cards = document.querySelectorAll('.service-card, .mv-card, .achievement-item, .contact-item');
    
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    
    cards.forEach((card, index) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
      card.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
      observer.observe(card);
    });
  }

  // Counter animation for statistics
  setupCounterAnimation() {
    const counters = document.querySelectorAll('.stat .number, .achievement-item h3');
    
    const animateNumber = (element, target) => {
      let current = 0;
      const increment = target / 50;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          element.textContent = target.toString().includes('+') ? target : this.formatNumber(Math.floor(target));
          clearInterval(timer);
        } else {
          element.textContent = this.formatNumber(Math.floor(current));
        }
      }, 20);
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const element = entry.target;
          let targetValue = element.textContent;
          
          // Parse target value
          if (targetValue.includes('+')) {
            targetValue = parseInt(targetValue.replace(/[^0-9]/g, ''));
          } else if (targetValue.includes('B')) {
            targetValue = parseFloat(targetValue) * 1000;
          } else {
            targetValue = parseInt(targetValue.replace(/[^0-9]/g, ''));
          }
          
          if (!isNaN(targetValue) && targetValue > 0) {
            animateNumber(element, targetValue);
          }
          observer.unobserve(element);
        }
      });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => observer.observe(counter));
  }

  // Format number with commas
  formatNumber(num) {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  }

  // Mobile menu toggle
  setupMobileMenu() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navbar = document.getElementById('navbar');
    
    if (mobileBtn && navbar) {
      mobileBtn.addEventListener('click', () => {
        navbar.classList.toggle('show');
      });
    }
  }

  // Contact form handling
  setupContactForm() {
    const contactItems = document.querySelectorAll('.contact-item');
    
    contactItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const link = item.querySelector('a');
        if (link && link.href) {
          // Don't prevent default, just show toast
          this.showToast('Opening contact link...', 'info');
        }
      });
    });
  }

  // PDF Export functionality
  setupPDFExport() {
    const exportBtn = document.getElementById('navExportPdfBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        await this.exportToPDF();
      });
    }
  }

  async exportToPDF() {
    const element = document.querySelector('.dashboard-main');
    if (!element) return;
    
    const exportBtn = document.getElementById('navExportPdfBtn');
    const originalText = exportBtn.innerHTML;
    exportBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Generating PDF...';
    exportBtn.disabled = true;
    
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save('MAR_Intelligence_About_Us.pdf');
      
      this.showToast('PDF exported successfully!', 'success');
    } catch (error) {
      console.error('PDF Error:', error);
      this.showToast('Error generating PDF', 'error');
    } finally {
      exportBtn.innerHTML = originalText;
      exportBtn.disabled = false;
    }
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
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      info: '#3b82f6',
      warning: '#f59e0b'
    };
    
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${colors[type]};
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

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.aboutPage = new AboutPage();
});