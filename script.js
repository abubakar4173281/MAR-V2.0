// ==================== COMPLETE HOME PAGE JAVASCRIPT ====================

class HomePage {
  constructor() {
    this.products = [];
    this.editMode = false;
    this.editId = null;
    this.init();
  }

  init() {
    this.setupMobileMenu();
    this.setupDropdownMenu();
    this.setupScrollAnimations();
    this.setupToolCards();
    this.setupButtons();
    this.setupProductForm();
    this.startStatsCounter();
    this.setupScrollEffect();
    this.setupThemeToggle();
    this.loadProducts();
    console.log('✅ Home Page Loaded | MAR Intelligence');
  }

  // Mobile menu toggle
  setupMobileMenu() {
    const mobileTrigger = document.getElementById('mobileMenuTrigger');
    const navbar = document.getElementById('navbarModern');
    
    if (mobileTrigger && navbar) {
      mobileTrigger.addEventListener('click', () => {
        mobileTrigger.classList.toggle('active');
        navbar.classList.toggle('active');
        document.body.style.overflow = navbar.classList.contains('active') ? 'hidden' : '';
      });
      
      document.querySelectorAll('.nav-link, .dropdown-item').forEach(link => {
        link.addEventListener('click', () => {
          mobileTrigger.classList.remove('active');
          navbar.classList.remove('active');
          document.body.style.overflow = '';
        });
      });
      
      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
          mobileTrigger.classList.remove('active');
          navbar.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    }
  }

  // Dropdown Menu Setup
  setupDropdownMenu() {
    const dropdownContainer = document.querySelector('.dropdown-container');
    const dropdownTrigger = document.getElementById('dropdownTrigger');
    
    if (dropdownTrigger && dropdownContainer) {
      dropdownTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdownContainer.classList.toggle('active');
      });
      
      document.addEventListener('click', (e) => {
        if (!dropdownContainer.contains(e.target)) {
          dropdownContainer.classList.remove('active');
        }
      });
      
      const dropdownItems = document.querySelectorAll('.dropdown-item');
      dropdownItems.forEach(item => {
        item.addEventListener('click', (e) => {
          const tool = item.getAttribute('data-tool');
          if (item.classList.contains('coming-soon-tool')) {
            e.preventDefault();
            this.showToast(`${item.querySelector('h4')?.innerText || 'This tool'} is coming soon!`, 'info');
            dropdownContainer.classList.remove('active');
            return;
          }
          
          if (tool === 'product') {
            e.preventDefault();
            this.showProductForm();
            dropdownContainer.classList.remove('active');
          } else if (tool === 'profit') {
            window.location.href = 'profit-calculator.html';
          } else if (tool === 'competitor') {
            window.location.href = 'competitor-analyzer.html';
          } else if (tool === 'pdf') {
            e.preventDefault();
            this.showToast('PDF Report Generator coming soon!', 'info');
            dropdownContainer.classList.remove('active');
          }
        });
      });
    }
  }

  // Show product form
  showProductForm() {
    const productForm = document.getElementById('product-form');
    if (productForm) {
      productForm.style.display = 'block';
      productForm.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Scroll animations
  setupScrollAnimations() {
    const elements = document.querySelectorAll('.tool-card, .feature-card, .testimonial-card');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    
    elements.forEach((element, index) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(30px)';
      element.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
      observer.observe(element);
    });
  }

  // Tool cards setup
  setupToolCards() {
    const productLink = document.querySelector('.product-intelligence-link');
    if (productLink) {
      productLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.showProductForm();
      });
    }
    
    const pdfTrigger = document.querySelector('.pdf-trigger');
    if (pdfTrigger) {
      pdfTrigger.addEventListener('click', () => {
        this.showToast('PDF Report Generator coming soon!', 'info');
      });
    }
    
    const comingSoonBtns = document.querySelectorAll('.coming-soon');
    comingSoonBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.showToast('This feature is coming soon! Stay tuned.', 'info');
      });
    });
  }

  // Product form setup
  setupProductForm() {
    const addBtn = document.getElementById('addProductBtn');
    const updateBtn = document.getElementById('updateProductBtn');
    const resetBtn = document.getElementById('resetFormBtn');
    const form = document.getElementById('productForm');
    const ratingInput = document.getElementById('productRating');
    const ratingPreview = document.getElementById('ratingValuePreview');
    
    if (ratingInput) {
      ratingInput.addEventListener('input', () => {
        let val = parseFloat(ratingInput.value) || 0;
        if (ratingPreview) ratingPreview.innerText = val.toFixed(1);
        this.updateStarPreview(val);
      });
    }
    
    if (addBtn) addBtn.addEventListener('click', (e) => this.addProduct(e));
    if (updateBtn) updateBtn.addEventListener('click', () => this.updateProduct());
    if (resetBtn) resetBtn.addEventListener('click', () => this.resetForm());
    if (form) form.addEventListener('submit', (e) => e.preventDefault());
  }

  updateStarPreview(rating) {
    const starContainer = document.querySelector('#starPreview .star-icon');
    if (!starContainer) return;
    
    const fullStars = Math.floor(rating);
    const hasHalf = (rating - fullStars) >= 0.5;
    let starHtml = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) starHtml += '<i class="fas fa-star" style="color:#f5b342;"></i>';
      else if (i === fullStars + 1 && hasHalf) starHtml += '<i class="fas fa-star-half-alt" style="color:#f5b342;"></i>';
      else starHtml += '<i class="far fa-star" style="color:#ccc;"></i>';
    }
    starContainer.innerHTML = starHtml;
  }

  addProduct(event) {
    event.preventDefault();
    const name = document.getElementById('productName')?.value.trim();
    const rating = parseFloat(document.getElementById('productRating')?.value);
    const cost = parseFloat(document.getElementById('productCost')?.value);
    
    if (!name) { this.showToast('Product name required', 'error'); return; }
    if (isNaN(rating) || rating < 0 || rating > 5) { this.showToast('Rating must be 0-5', 'error'); return; }
    if (isNaN(cost) || cost < 0) { this.showToast('Valid cost required', 'error'); return; }
    
    const product = {
      id: Date.now(),
      name, rating, cost,
      creative: document.getElementById('creativeLink')?.value || '',
      sourcing: document.getElementById('sourcingUrl')?.value || '',
      competitor: document.getElementById('competitorDetails')?.value || ''
    };
    
    this.products.push(product);
    this.saveProducts();
    this.resetForm();
    this.showToast('Product added successfully!', 'success');
  }

  updateProduct() {
    if (!this.editMode || !this.editId) return;
    const index = this.products.findIndex(p => p.id === this.editId);
    if (index !== -1) {
      this.products[index] = {
        ...this.products[index],
        name: document.getElementById('productName')?.value.trim(),
        rating: parseFloat(document.getElementById('productRating')?.value),
        cost: parseFloat(document.getElementById('productCost')?.value),
        creative: document.getElementById('creativeLink')?.value || '',
        sourcing: document.getElementById('sourcingUrl')?.value || '',
        competitor: document.getElementById('competitorDetails')?.value || ''
      };
      this.saveProducts();
      this.resetForm();
      this.showToast('Product updated!', 'success');
    }
  }

  resetForm() {
    document.getElementById('productName').value = '';
    document.getElementById('productRating').value = '';
    document.getElementById('productCost').value = '';
    document.getElementById('creativeLink').value = '';
    document.getElementById('sourcingUrl').value = '';
    document.getElementById('competitorDetails').value = '';
    document.getElementById('ratingValuePreview').innerText = '0.0';
    this.updateStarPreview(0);
    
    this.editMode = false;
    this.editId = null;
    const addBtn = document.getElementById('addProductBtn');
    const updateBtn = document.getElementById('updateProductBtn');
    if (addBtn) addBtn.style.display = 'inline-flex';
    if (updateBtn) updateBtn.style.display = 'none';
  }

  loadProducts() {
    const saved = localStorage.getItem('homeProducts');
    if (saved) {
      try {
        this.products = JSON.parse(saved);
      } catch(e) {}
    }
  }

  saveProducts() {
    localStorage.setItem('homeProducts', JSON.stringify(this.products));
  }

  // Buttons setup
  setupButtons() {
    const getStartedBtn = document.getElementById('getStartedNavBtn');
    const watchDemoBtn = document.getElementById('watchDemoBtn');
    const contactSalesBtn = document.getElementById('contactSalesBtn');
    
    if (getStartedBtn) {
      getStartedBtn.addEventListener('click', () => {
        document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
    
    if (watchDemoBtn) {
      watchDemoBtn.addEventListener('click', () => {
        this.showToast('Demo video coming soon!', 'info');
      });
    }
    
    if (contactSalesBtn) {
      contactSalesBtn.addEventListener('click', () => {
        this.showContactModal();
      });
    }
  }

  // Stats counter
  startStatsCounter() {
    const stats = document.querySelectorAll('.hero-stats .stat-number');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const element = entry.target;
          let target = parseInt(element.textContent.replace(/[^0-9]/g, ''));
          if (!isNaN(target)) this.animateNumber(element, target);
          observer.unobserve(element);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(stat => observer.observe(stat));
  }

  animateNumber(element, target) {
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target >= 1000 ? (target/1000).toFixed(1) + 'K' : target.toString();
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current) >= 1000 ? (Math.floor(current)/1000).toFixed(1) + 'K' : Math.floor(current).toString();
      }
    }, 30);
  }

  // Scroll effect
  setupScrollEffect() {
    const header = document.querySelector('.main-header');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) header?.classList.add('scrolled');
      else header?.classList.remove('scrolled');
    });
  }

  // Theme toggle
  setupThemeToggle() {
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') {
        document.body.classList.add('dark-theme');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
      }
      themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
      });
    }
  }

  // Contact modal
  showContactModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3><i class="fas fa-headset"></i> Contact Sales</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <form class="contact-form">
            <div class="form-group"><label>Full Name</label><input type="text" placeholder="Your name" required></div>
            <div class="form-group"><label>Email</label><input type="email" placeholder="your@email.com" required></div>
            <div class="form-group"><label>Message</label><textarea rows="3" placeholder="Tell us about your needs"></textarea></div>
            <button type="submit" class="btn btn-primary">Send Message</button>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.modal-close').onclick = () => modal.remove();
    modal.querySelector('.contact-form').onsubmit = (e) => {
      e.preventDefault();
      this.showToast('Thank you! We\'ll contact you soon.', 'success');
      modal.remove();
    };
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  }

  // Toast notification
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const colors = { success: '#10b981', error: '#ef4444', info: '#3b82f6', warning: '#f59e0b' };
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle', warning: 'fa-exclamation-triangle' };
    toast.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; background: ${colors[type]}; color: white;
      padding: 12px 24px; border-radius: 12px; font-size: 0.85rem; font-weight: 500;
      z-index: 10000; animation: slideIn 0.3s ease; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex; align-items: center; gap: 10px;
    `;
    toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

// Add modal styles
const modalStyles = document.createElement('style');
modalStyles.textContent = `
  .modal-overlay {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center; z-index: 10000;
  }
  .modal {
    background: white; border-radius: 28px; width: 90%; max-width: 500px;
    max-height: 80vh; overflow: auto; animation: slideUp 0.3s ease;
  }
  .modal-header {
    padding: 1.2rem 1.5rem; border-bottom: 1px solid var(--gray-light);
    background: linear-gradient(135deg, var(--primary-dark), var(--primary));
    color: white; border-radius: 28px 28px 0 0;
    display: flex; justify-content: space-between; align-items: center;
  }
  .modal-close {
    background: rgba(255,255,255,0.2); border: none; color: white;
    font-size: 1.5rem; cursor: pointer; width: 32px; height: 32px;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
  }
  .modal-body { padding: 1.5rem; }
  .contact-form .form-group { margin-bottom: 1rem; }
  .contact-form label { display: block; font-weight: 600; margin-bottom: 0.5rem; color: var(--text-medium); }
  .contact-form input, .contact-form textarea {
    width: 100%; padding: 10px 14px; border: 1.5px solid var(--gray-medium);
    border-radius: 12px; font-size: 0.9rem;
  }
  @keyframes slideUp {
    from { transform: translateY(30px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
  body.dark-theme .modal { background: #1f2f2c; }
  body.dark-theme .contact-form input, body.dark-theme .contact-form textarea {
    background: #2a3a37; border-color: rgba(255,255,255,0.1); color: white;
  }
`;
document.head.appendChild(modalStyles);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  window.homePage = new HomePage();
});