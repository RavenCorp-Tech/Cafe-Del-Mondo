// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Navigation Hamburger Menu
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navLinksItems = document.querySelectorAll('.nav-links a');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = hamburger.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close menu when a link is clicked
    navLinksItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = hamburger.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });

    // Navbar scroll effect
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Load Gallery Images dynamically with high-res images
    const galleryTrack = document.querySelector('.gallery-track');
    
    // Choose some of the most dynamic / eye-catching ones to match the premium feel
    const selectedImages = [3, 5, 8, 9, 12, 14, 15, 17, 18, 20, 22, 25]; 
    
    selectedImages.forEach((imgNum, index) => { 
        const div = document.createElement('div');
        div.className = 'gallery-item fade-in';
        // Stagger the animation delay so they pop up one by one
        div.style.transitionDelay = (index * 0.1) + 's';
        div.innerHTML = `<img src="assets/img${imgNum}.jpg" alt="Café Del Mondo Gallery Image" loading="lazy" onerror="this.onerror=null; this.src='assets/logo.jpg';">
            <div class="gallery-overlay">
                <i class="fab fa-instagram"></i>
            </div>`;
        galleryTrack.appendChild(div);
    });

    // Scroll Animation Observer (Reveal effects)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Elements to animate
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .section-title');
    
    // Auto-stagger menu items for a cascade effect
    const menuCategories = document.querySelectorAll('.menu-category');
    menuCategories.forEach((card, index) => {
        card.style.transitionDelay = ((index % 3) * 0.15) + 's';
    });

    animatedElements.forEach(el => {
        observer.observe(el);
    });
});
