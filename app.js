class SlidePresentation {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 12;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.slideCounter = document.getElementById('slideCounter');
        
        this.init();
    }
    
    init() {
        this.updateSlideDisplay();
        this.updateNavigation();
        this.bindEvents();
        
        // Afficher la première slide
        this.showSlide(1);
    }
    
    bindEvents() {
        // Navigation avec boutons
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Navigation avec clavier
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    this.previousSlide();
                    break;
                case 'ArrowRight':
                case 'ArrowDown':
                case ' ': // Barre d'espace
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToSlide(1);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToSlide(this.totalSlides);
                    break;
                case 'Escape':
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;
            }
        });
        
        // Navigation tactile/swipe pour mobile
        let startX = 0;
        let startY = 0;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Détecter swipe horizontal
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > 50) { // Seuil minimum pour le swipe
                    if (diffX > 0) {
                        this.nextSlide();
                    } else {
                        this.previousSlide();
                    }
                }
            }
            
            startX = 0;
            startY = 0;
        });
        
        // Gestion du redimensionnement
        window.addEventListener('resize', () => this.handleResize());
    }
    
    showSlide(slideNumber) {
        if (slideNumber < 1 || slideNumber > this.totalSlides) return;
        
        // Cacher toutes les slides
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            
            if (index + 1 === slideNumber) {
                slide.classList.add('active');
            } else if (index + 1 < slideNumber) {
                slide.classList.add('prev');
            }
        });
        
        this.currentSlide = slideNumber;
        this.updateSlideDisplay();
        this.updateNavigation();
        
        // Animation d'entrée pour certains éléments
        this.animateSlideContent();
    }
    
    animateSlideContent() {
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        
        // Animation pour les éléments de la grille
        const gridItems = currentSlideElement.querySelectorAll(
            '.feature-item, .integration-item, .plan-item, .stat-item'
        );
        
        gridItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, index * 100);
        });
        
        // Animation pour les éléments de code
        const codeBlocks = currentSlideElement.querySelectorAll('pre, .code-example');
        codeBlocks.forEach((block, index) => {
            block.style.opacity = '0';
            block.style.transform = 'translateX(20px)';
            
            setTimeout(() => {
                block.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                block.style.opacity = '1';
                block.style.transform = 'translateX(0)';
            }, 200 + index * 150);
        });
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.showSlide(this.currentSlide + 1);
        }
    }
    
    previousSlide() {
        if (this.currentSlide > 1) {
            this.showSlide(this.currentSlide - 1);
        }
    }
    
    goToSlide(slideNumber) {
        this.showSlide(slideNumber);
    }
    
    updateSlideDisplay() {
        this.slideCounter.textContent = `${this.currentSlide} / ${this.totalSlides}`;
    }
    
    updateNavigation() {
        this.prevBtn.disabled = this.currentSlide === 1;
        this.nextBtn.disabled = this.currentSlide === this.totalSlides;
        
        // Changer le texte du dernier bouton
        if (this.currentSlide === this.totalSlides) {
            this.nextBtn.textContent = 'Fin';
        } else {
            this.nextBtn.textContent = 'Suivant ❯';
        }
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Fullscreen non supporté:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    handleResize() {
        // Ajuster la taille des éléments si nécessaire
        clearTimeout(this.resizeTimeout);
        this.resizeTimeout = setTimeout(() => {
            this.animateSlideContent();
        }, 250);
    }
    
    // Méthodes utilitaires pour le contrôle externe
    getCurrentSlide() {
        return this.currentSlide;
    }
    
    getTotalSlides() {
        return this.totalSlides;
    }
    
    getProgress() {
        return (this.currentSlide / this.totalSlides) * 100;
    }
}

// Classe pour gérer les interactions spécifiques
class PresentationInteractions {
    constructor(presentation) {
        this.presentation = presentation;
        this.init();
    }
    
    init() {
        this.setupImageZoom();
        this.setupCodeHighlighting();
        this.setupTooltips();
        this.setupProgressTracking();
    }
    
    setupImageZoom() {
        const images = document.querySelectorAll('.architecture-diagram, .auth-diagram');
        
        images.forEach(img => {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', (e) => {
                this.showImageModal(e.target);
            });
        });
    }
    
    showImageModal(img) {
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <img src="${img.src}" alt="${img.alt}" style="max-width: 90vw; max-height: 90vh;">
                    <button class="modal-close">✕</button>
                </div>
            </div>
        `;
        
        // Styles pour le modal
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.cssText = `
            position: relative;
            background: var(--color-surface);
            padding: var(--space-20);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
        `;
        
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.style.cssText = `
            position: absolute;
            top: var(--space-8);
            right: var(--space-8);
            background: var(--color-error);
            color: white;
            border: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            cursor: pointer;
            font-size: var(--font-size-lg);
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        document.body.appendChild(modal);
        
        // Animation d'entrée
        setTimeout(() => {
            modal.style.opacity = '1';
        }, 10);
        
        // Fermeture du modal
        const closeModal = () => {
            modal.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
        };
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        }, { once: true });
    }
    
    setupCodeHighlighting() {
        const codeBlocks = document.querySelectorAll('pre code');
        
        codeBlocks.forEach(block => {
            // Simple syntax highlighting pour JSON
            let content = block.innerHTML;
            
            // Colorer les propriétés JSON
            content = content.replace(/"([^"]+)":/g, '<span style="color: var(--color-primary);">"$1":</span>');
            
            // Colorer les valeurs string
            content = content.replace(/:\s*"([^"]+)"/g, ': <span style="color: var(--color-success);">"$1"</span>');
            
            // Colorer les nombres
            content = content.replace(/:\s*(\d+)/g, ': <span style="color: var(--color-warning);">$1</span>');
            
            // Colorer les méthodes HTTP
            content = content.replace(/(GET|POST|PUT|DELETE)/g, '<span style="color: var(--color-error); font-weight: bold;">$1</span>');
            
            block.innerHTML = content;
        });
    }
    
    setupTooltips() {
        const tooltipElements = document.querySelectorAll('[title]');
        
        tooltipElements.forEach(element => {
            const title = element.getAttribute('title');
            element.removeAttribute('title');
            
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, title);
            });
            
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }
    
    showTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-tooltip';
        tooltip.textContent = text;
        
        tooltip.style.cssText = `
            position: absolute;
            background: var(--color-charcoal-800);
            color: var(--color-white);
            padding: var(--space-8) var(--space-12);
            border-radius: var(--radius-base);
            font-size: var(--font-size-sm);
            pointer-events: none;
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.2s ease;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.top = (rect.top - tooltip.offsetHeight - 8) + 'px';
        tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
        
        setTimeout(() => tooltip.style.opacity = '1', 10);
    }
    
    hideTooltip() {
        const tooltip = document.querySelector('.custom-tooltip');
        if (tooltip) {
            tooltip.style.opacity = '0';
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 200);
        }
    }
    
    setupProgressTracking() {
        // Créer une barre de progression discrète
        const progressBar = document.createElement('div');
        progressBar.className = 'progress-bar';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 3px;
            background: var(--color-primary);
            z-index: 9999;
            transition: width 0.3s ease;
            width: ${this.presentation.getProgress()}%;
        `;
        
        document.body.appendChild(progressBar);
        
        // Mettre à jour la barre lors du changement de slide
        const originalShowSlide = this.presentation.showSlide.bind(this.presentation);
        this.presentation.showSlide = (slideNumber) => {
            originalShowSlide(slideNumber);
            progressBar.style.width = this.presentation.getProgress() + '%';
        };
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', () => {
    const presentation = new SlidePresentation();
    const interactions = new PresentationInteractions(presentation);
    
    // Afficher des informations de debug en mode développement
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.log('🎯 Présentation Redmine initialisée');
        console.log('📊 Slides:', presentation.getTotalSlides());
        console.log('⌨️ Raccourcis clavier:');
        console.log('  ← → : Navigation');
        console.log('  Home/End : Première/Dernière slide');
        console.log('  Esc : Plein écran');
        console.log('  Espace : Slide suivante');
        
        // Exposer l'objet presentation pour les tests
        window.presentation = presentation;
    }
    
    // Message de bienvenue
    setTimeout(() => {
        console.log('✨ Présentation prête ! Utilisez les flèches ou les boutons pour naviguer.');
    }, 1000);
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur dans la présentation:', e.error);
});

// Optimisations de performance
window.addEventListener('beforeunload', () => {
    // Cleanup si nécessaire
    const tooltips = document.querySelectorAll('.custom-tooltip');
    tooltips.forEach(tooltip => {
        if (tooltip.parentNode) {
            tooltip.parentNode.removeChild(tooltip);
        }
    });
});

// Export pour tests (si nécessaire)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SlidePresentation, PresentationInteractions };
}