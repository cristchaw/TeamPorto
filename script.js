document.addEventListener('DOMContentLoaded', function () {
    sessionStorage.removeItem('openingShown');
    
    initFormValidation();
    initSmoothScroll();
    initIframeLoader();
    initNavActiveState();
    initHamburgerMenu();
    initScrollTrigger();
    hideIframeScrollbar();
});

window.addEventListener('beforeunload', function() {
    sessionStorage.removeItem('openingShown');
});

function initFormValidation() {
    const contactForm = document.getElementById('contactForm');
    const successMessage = document.getElementById('successMessage');

    if (!contactForm) return;

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErrors();

        const isValid = validateForm();
        if (isValid) {
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            
            const formData = getFormData();
            sendToWhatsApp(formData);
            setTimeout(() => {
                successMessage.style.display = 'flex';
                contactForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setTimeout(() => {
                    contactForm.reset();
                    document.querySelectorAll('.radio-option.selected, .checkbox-option.selected').forEach(el => {
                        el.classList.remove('selected');
                    });
                    setTimeout(() => {
                        successMessage.style.display = 'none';
                    }, 5000);
                }, 1000);
                
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }, 1000);
        }
    });

    const inputs = contactForm.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('blur', function () {
            validateField(this);
        });
        
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });
    });
    
    const radioOptions = document.querySelectorAll('.radio-option');
    const checkboxOptions = document.querySelectorAll('.checkbox-option');
    
    radioOptions.forEach(option => {
        option.addEventListener('click', function() {
            const radioName = this.querySelector('input[type="radio"]').name;
            document.querySelectorAll(`input[name="${radioName}"]`).forEach(radio => {
                radio.parentElement.classList.remove('selected');
            });
            this.classList.add('selected');
        });
    });
    
    checkboxOptions.forEach(option => {
        option.addEventListener('click', function() {
            this.classList.toggle('selected');
        });
    });
}

function validateForm() {
    let isValid = true;

    const fullname = document.getElementById('fullname');
    if (fullname.value.trim().length < 3) {
        showError('nameError', 'Name must be at least 3 characters');
        isValid = false;
    }

    const email = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        showError('emailError', 'Invalid email format');
        isValid = false;
    }

    const password = document.getElementById('password');
    if (password.value && password.value.length < 6) {
        showError('passwordError', 'Password must be at least 6 characters');
        isValid = false;
    }

    const projectType = document.querySelector('input[name="projectType"]:checked');
    if (!projectType) {
        showError('projectTypeError', 'Please select a project type');
        isValid = false;
    }

    const budget = document.getElementById('budget');
    if (!budget.value) {
        showError('budgetError', 'Please select a project budget');
        isValid = false;
    }

    const message = document.getElementById('message');
    if (message.value.trim().length < 10) {
        showError('messageError', 'Project details must be at least 10 characters');
        isValid = false;
    }

    return isValid;
}

function showError(id, message) {
    const element = document.getElementById(id);
    if (element) {
        element.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        element.style.display = 'flex';
    }
}

function hideError(id) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = '';
        element.style.display = 'none';
    }
}

function clearErrors() {
    const errors = document.querySelectorAll('.error');
    errors.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}

function validateField(field) {
    const id = field.id;
    const value = field.value.trim();

    switch (id) {
        case 'fullname':
            value.length < 3 ? showError('nameError', 'Name must be at least 3 characters') : hideError('nameError');
            break;
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            !emailRegex.test(value) ? showError('emailError', 'Invalid email format') : hideError('emailError');
            break;
        case 'password':
            (value && value.length < 6) ? showError('passwordError', 'Password must be at least 6 characters') : hideError('passwordError');
            break;
        case 'message':
            value.length < 10 ? showError('messageError', 'Project details must be at least 10 characters') : hideError('messageError');
            break;
    }
}

function getFormData() {
    const fullname = document.getElementById('fullname').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const projectType = document.querySelector('input[name="projectType"]:checked')?.value || '';
    const budget = document.getElementById('budget').value;
    const message = document.getElementById('message').value;
    
    const services = [];
    document.querySelectorAll('input[name="services"]:checked').forEach(checkbox => {
        services.push(checkbox.value);
    });
    
    return {
        fullname,
        email,
        password,
        projectType,
        budget,
        message,
        services
    };
}

function sendToWhatsApp(data) {
    const phoneNumber = '6281280022251'; 
    
    let budgetText = '';
    switch(data.budget) {
        case '5-10':
            budgetText = 'IDR 5–10 Million';
            break;
        case '10-25':
            budgetText = 'IDR 10–25 Million';
            break;
        case '25-50':
            budgetText = 'IDR 25–50 Million';
            break;
        case '50+':
            budgetText = 'IDR 50 Million+';
            break;
        default:
            budgetText = 'Not specified';
    }
    
    let projectTypeText = '';
    switch(data.projectType) {
        case 'web':
            projectTypeText = 'Web Development';
            break;
        case 'mobile':
            projectTypeText = 'Mobile App';
            break;
        case 'branding':
            projectTypeText = 'Branding';
            break;
        default:
            projectTypeText = 'Not specified';
    }
    
    const servicesText = data.services.length > 0 ? data.services.join(', ') : 'None';
    const whatsappMessage = `*New Project Inquiry - Group1 Agency*%0A%0A` +
        `*Name:* ${data.fullname}%0A` +
        `*Email:* ${data.email}%0A` +
        `${data.password ? `*Password:* ${data.password}%0A` : ''}` +
        `*Project Type:* ${projectTypeText}%0A` +
        `*Budget:* ${budgetText}%0A` +
        `*Additional Services:* ${servicesText}%0A` +
        `*Project Details:* ${data.message}%0A%0A` +
        `*Date:* ${new Date().toLocaleString()}`;
    
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${whatsappMessage}`;
    window.open(whatsappURL, '_blank');
}

function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function initIframeLoader() {
    const iframe = document.querySelector('iframe[name="mainFrame"]');
    const loader = document.getElementById('loader');
    const navLinks = document.querySelectorAll('nav a');

    if (!iframe) return;

    iframe.style.opacity = '0';
    iframe.style.transition = 'opacity 0.3s ease';

    iframe.addEventListener('load', () => {
        if (loader) loader.style.display = 'none';
        iframe.style.opacity = '1';
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (loader) loader.style.display = 'block';
            iframe.style.opacity = '0';
        });
    });
}

function initNavActiveState() {
    const navLinks = document.querySelectorAll('nav a');

    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function initHamburgerMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('nav ul');
    
    if (!hamburger || !navMenu) return;
    
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    document.addEventListener('click', function(event) {
        const isClickInsideNav = nav.contains(event.target);
        const isClickOnHamburger = hamburger.contains(event.target);
        
        if (!isClickInsideNav && !isClickOnHamburger) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

// background slider
const bgSlider = document.querySelector('header .bg-slider');
const slides = bgSlider.children;
const totalSlides = slides.length;
let currentIndex = 0;

function showSlide(index) {
    for (let i = 0; i < totalSlides; i++) {
        slides[i].classList.remove('active');
    }
    slides[index].classList.add('active');
}

function slideBackground() {
    currentIndex = (currentIndex + 1) % totalSlides;
    showSlide(currentIndex);
}
showSlide(currentIndex);
setInterval(slideBackground, 3000);

function initScrollTrigger() {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to(".logo", {
        scrollTrigger: {
            trigger: ".logo",
            start: "top center",
            end: "bottom top",
            scrub: 1,
            toggleActions: "play reverse play reverse"
        },
        y: -50,
        opacity: 0.8,
        scale: 0.9,
        ease: "power2.inOut"
    });
    
    gsap.to(".tagline", {
        scrollTrigger: {
            trigger: ".tagline",
            start: "top center",
            end: "bottom top",
            scrub: 1,
            toggleActions: "play reverse play reverse"
        },
        y: -30,
        opacity: 0.7,
        ease: "power2.inOut"
    });
    
    gsap.to("nav", {
        scrollTrigger: {
            trigger: "nav",
            start: "top top",
            end: "200px top",
            scrub: 1,
            toggleActions: "play reverse play reverse"
        },
        backgroundColor: "#4a2f0d",
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        ease: "power2.inOut"
    });
    
    gsap.from(".main-frame", {
        scrollTrigger: {
            trigger: ".main-frame",
            start: "top 80%",
            end: "top 20%",
            scrub: 1,
            toggleActions: "play none none reverse"
        },
        y: 100,
        opacity: 0,
        scale: 0.95,
        ease: "power2.out"
    });
    
    gsap.from("footer", {
        scrollTrigger: {
            trigger: "footer",
            start: "top 95%",
            end: "top 85%",
            scrub: 0.5,
            toggleActions: "play none none reverse",
            onEnter: () => {
                gsap.set("footer", { opacity: 1, visibility: "visible" });
            }
        },
        y: 20,
        opacity: 0.3,
        ease: "power1.out"
    });
    
    gsap.set("footer", { opacity: 1, visibility: "visible" });
    gsap.to(".bg-slider img", {
        scrollTrigger: {
            trigger: "header",
            start: "top top",
            end: "bottom top",
            scrub: 2
        },
        yPercent: -30,
        ease: "none"
    });
    
    const navLinks = document.querySelectorAll("nav a");
    navLinks.forEach((link, index) => {
        gsap.from(link, {
            scrollTrigger: {
                trigger: "nav",
                start: "top bottom",
                end: "top 20%",
                scrub: 1,
                toggleActions: "play none none reverse"
            },
            y: -20,
            opacity: 0,
            delay: index * 0.1,
            ease: "power2.out"
        });
    });
    
    gsap.from(".hamburger", {
        scrollTrigger: {
            trigger: "nav",
            start: "top bottom",
            end: "top 20%",
            scrub: 1,
            toggleActions: "play none none reverse"
        },
        x: 50,
        opacity: 0,
        ease: "power2.out"
    });
}

function hideIframeScrollbar() {
    const iframe = document.querySelector('iframe[name="mainFrame"]');
    
    if (!iframe) return;
    
    const injectCSS = () => {
        try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            const style = iframeDoc.createElement('style');
            style.textContent = `
                /* Hide scrollbar for all browsers */
                ::-webkit-scrollbar {
                    display: none !important;
                    width: 0 !important;
                    height: 0 !important;
                }
                
                * {
                    scrollbar-width: none !important;
                    -ms-overflow-style: none !important;
                }
                
                html, body {
                    overflow-x: hidden !important;
                }
                
                /* Hide all scrollbar parts */
                ::-webkit-scrollbar-track,
                ::-webkit-scrollbar-thumb,
                ::-webkit-scrollbar-button,
                ::-webkit-scrollbar-corner {
                    display: none !important;
                }
            `;
            if (iframeDoc.head) {
                iframeDoc.head.appendChild(style);
            }
            if (iframeDoc.documentElement) {
                iframeDoc.documentElement.style.overflow = 'auto';
                iframeDoc.documentElement.style.scrollbarWidth = 'none';
                iframeDoc.documentElement.style.msOverflowStyle = 'none';
            }
            if (iframeDoc.body) {
                iframeDoc.body.style.overflow = 'auto';
                iframeDoc.body.style.scrollbarWidth = 'none';
                iframeDoc.body.style.msOverflowStyle = 'none';
            }
            
        } catch (e) {
            console.log('Cannot access iframe content due to same-origin policy');
        }
    };
    
    injectCSS();
    
    iframe.addEventListener('load', injectCSS);

    setTimeout(injectCSS, 1000);
    setTimeout(injectCSS, 3000);
}
