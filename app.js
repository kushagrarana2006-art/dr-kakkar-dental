/* Ethos Dental - Shared Application JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Management (Light / Dark Mode)
    initTheme();

    // 2. Inject Reusable Shared DOM Elements (Mobile Menu & Booking Modal)
    injectGlobalMarkup();

    // 3. Navigation Scroll Effects
    initScrollNav();

    // 4. Scroll-Reveal Intersection Observer
    initScrollReveal();

    // 5. Booking Modal Logic
    initBookingModal();

    // 6. Mobile Drawer Logic
    initMobileDrawer();

    // 7. Page Specific Features
    initPageSpecifics();
});

// Theme Logic
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }

    // Connect theme toggle button if it exists in the nav
    setupThemeToggleListener();
}

function setupThemeToggleListener() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.documentElement.classList.toggle('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }
}

// Nav Scroll Shrink Effect
function initScrollNav() {
    const nav = document.querySelector('nav, header#global-nav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.remove('scale-95');
            nav.classList.add('scale-100', 'shadow-md');
        } else {
            nav.classList.remove('scale-100', 'shadow-md');
            nav.classList.add('scale-95');
        }
    });
}

// Scroll Reveal Observer
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (revealElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Unobserve after animating once
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}

// Inject Modal and Drawer Markup dynamically to keep pages DRY
function injectGlobalMarkup() {
    // Check if drawer already exists
    if (!document.getElementById('mobile-drawer')) {
        const drawerHTML = `
        <div id="mobile-drawer" class="fixed inset-0 z-[100] hidden bg-black/60 backdrop-blur-sm transition-opacity duration-300 opacity-0">
            <div class="drawer-panel absolute right-0 top-0 bottom-0 w-80 bg-surface dark:bg-surface-container-high p-8 flex flex-col gap-8 shadow-2xl">
                <div class="flex justify-between items-center">
                    <span class="font-label-caps text-label-caps text-primary dark:text-primary-fixed uppercase tracking-wider">Navigation</span>
                    <button id="mobile-close-btn" class="text-on-surface-variant dark:text-surface-variant hover:text-primary p-2">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
                <nav class="flex flex-col gap-6 text-lg font-medium">
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../home_dr._kakkar_s_dental_care_centre/code.html">Home</a>
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../about_us_dr._kakkar_s_dental_care_centre/code.html">About</a>
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../home_dr._kakkar_s_dental_care_centre/code.html#services">Services</a>
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../our_team_dr._kakkar_s_dental_care_centre/code.html">Team</a>
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../home_dr._kakkar_s_dental_care_centre/code.html#testimonials">Testimonials</a>
                    <a class="text-on-surface-variant dark:text-surface-variant hover:text-primary pb-2 border-b border-outline-variant/20" href="../contact_us_dr._kakkar_s_dental_care_centre/code.html">Contact</a>
                </nav>
                <button class="book-appointment-btn bg-primary text-on-primary dark:bg-primary-container dark:text-on-primary-container font-label-caps text-label-caps px-6 py-4 rounded-full hover:opacity-90 transition-all mt-auto tracking-widest uppercase">
                    Book Appointment
                </button>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', drawerHTML);
    }

    // Check if appointment modal already exists
    if (!document.getElementById('appointment-modal')) {
        const modalHTML = `
        <div id="appointment-modal" class="fixed inset-0 z-[110] hidden bg-black/70 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300 opacity-0">
            <div class="modal-panel bg-surface dark:bg-surface-container-high border border-outline-variant dark:border-outline w-full max-w-xl rounded-display overflow-hidden shadow-2xl relative">
                <!-- Header -->
                <div class="px-8 py-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low dark:bg-surface-container-highest">
                    <div>
                        <h3 class="font-headline-md text-2xl text-primary dark:text-primary-fixed">Book Appointment</h3>
                        <p class="font-body-md text-xs text-on-surface-variant dark:text-surface-variant mt-1">Ethical, comfortable treatment for healthy smiles</p>
                    </div>
                    <button id="modal-close-btn" class="text-on-surface-variant hover:text-primary dark:hover:text-primary-fixed p-2 rounded-full hover:bg-surface-variant/50 transition-colors">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
                
                <!-- Progress Indicator -->
                <div class="h-1 bg-surface-container dark:bg-surface-container-low">
                    <div id="progress-bar" class="h-full bg-primary dark:bg-primary-fixed w-1/4 transition-all duration-300"></div>
                </div>
                
                <!-- Form Content -->
                <div class="p-8 max-h-[60vh] overflow-y-auto">
                    <form id="appointment-form" class="space-y-6">
                        <!-- Step 1: Services & Dentist -->
                        <div id="step-1" class="step space-y-6">
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant">Select Treatment</label>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="service" value="General Dentistry" checked class="text-primary focus:ring-primary">
                                        <span class="font-body-md text-on-surface dark:text-surface-bright">General Dentistry</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="service" value="Root Canal Treatment" class="text-primary focus:ring-primary">
                                        <span class="font-body-md text-on-surface dark:text-surface-bright">Root Canal</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="service" value="Dental Implants" class="text-primary focus:ring-primary">
                                        <span class="font-body-md text-on-surface dark:text-surface-bright">Dental Implants</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="service" value="Braces / Orthodontic Care" class="text-primary focus:ring-primary">
                                        <span class="font-body-md text-on-surface dark:text-surface-bright">Adult Braces</span>
                                    </label>
                                </div>
                            </div>
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant">Select Doctor</label>
                                <select name="doctor" class="w-full bg-transparent border border-outline-variant dark:border-outline rounded-xl px-4 py-3 focus:ring-0 focus:border-primary dark:focus:border-primary-fixed text-body-md text-on-surface dark:text-surface-bright">
                                    <option value="Dr. Anupam Kakkar">Dr. Anupam Kakkar (BDS)</option>
                                    <option value="Dr. Preeti Kakkar">Dr. Preeti Kakkar (Dental Surgeon)</option>
                                    <option value="Dr. Subhash Chantar">Dr. Subhash Chantar (Consultant)</option>
                                </select>
                            </div>
                        </div>

                        <!-- Step 2: Date & Time -->
                        <div id="step-2" class="step space-y-6 hidden">
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant" for="appointment-date">Select Date</label>
                                <input type="date" id="appointment-date" name="date" required class="w-full bg-transparent border border-outline-variant dark:border-outline rounded-xl px-4 py-3 focus:ring-0 focus:border-primary dark:focus:border-primary-fixed text-body-md text-on-surface dark:text-surface-bright">
                            </div>
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant">Available Slot</label>
                                <div class="grid grid-cols-2 gap-3" id="time-slots-container">
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-3 text-center cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="time" value="10:00 AM" checked class="sr-only">
                                        <span class="font-body-md block text-on-surface dark:text-surface-bright">10:00 AM</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-3 text-center cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="time" value="11:30 AM" class="sr-only">
                                        <span class="font-body-md block text-on-surface dark:text-surface-bright">11:30 AM</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-3 text-center cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="time" value="03:00 PM" class="sr-only">
                                        <span class="font-body-md block text-on-surface dark:text-surface-bright">03:00 PM</span>
                                    </label>
                                    <label class="border border-outline-variant dark:border-outline rounded-xl p-3 text-center cursor-pointer hover:border-primary dark:hover:border-primary-fixed transition-all select-none">
                                        <input type="radio" name="time" value="05:30 PM" class="sr-only">
                                        <span class="font-body-md block text-on-surface dark:text-surface-bright">05:30 PM</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Step 3: Contact Info -->
                        <div id="step-3" class="step space-y-6 hidden">
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant" for="appt-name">Full Name</label>
                                <input type="text" id="appt-name" name="name" required placeholder="Jane Doe" class="w-full bg-transparent border border-outline-variant dark:border-outline rounded-xl px-4 py-3 focus:ring-0 focus:border-primary dark:focus:border-primary-fixed text-body-md text-on-surface dark:text-surface-bright">
                            </div>
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant" for="appt-phone">Phone Number</label>
                                <input type="tel" id="appt-phone" name="phone" required placeholder="094171 73817" class="w-full bg-transparent border border-outline-variant dark:border-outline rounded-xl px-4 py-3 focus:ring-0 focus:border-primary dark:focus:border-primary-fixed text-body-md text-on-surface dark:text-surface-bright">
                            </div>
                            <div class="space-y-2">
                                <label class="font-label-caps text-label-caps text-on-surface-variant dark:text-surface-variant" for="appt-email">Email Address</label>
                                <input type="email" id="appt-email" name="email" required placeholder="jane@example.com" class="w-full bg-transparent border border-outline-variant dark:border-outline rounded-xl px-4 py-3 focus:ring-0 focus:border-primary dark:focus:border-primary-fixed text-body-md text-on-surface dark:text-surface-bright">
                            </div>
                        </div>

                        <!-- Step 4: Success View -->
                        <div id="step-4" class="step space-y-6 hidden text-center py-8">
                            <div class="flex justify-center">
                                <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center scale-0 transition-transform duration-500" id="success-checkmark">
                                    <span class="material-symbols-outlined text-4xl">check_circle</span>
                                </div>
                            </div>
                            <h4 class="font-headline-md text-2xl text-primary dark:text-primary-fixed">Appointment Requested!</h4>
                            <p class="font-body-md text-on-surface-variant dark:text-surface-variant max-w-sm mx-auto">
                                Thank you, <span id="summary-name" class="font-semibold text-on-surface dark:text-surface-bright">Patient</span>. Your request for <span id="summary-service" class="font-semibold text-on-surface dark:text-surface-bright">Treatment</span> with <span id="summary-doctor" class="font-semibold text-on-surface dark:text-surface-bright">Dr. Anupam Kakkar</span> on <span id="summary-datetime" class="font-semibold text-on-surface dark:text-surface-bright">Date/Time</span> has been received. We will contact you shortly to confirm.
                            </p>
                        </div>
                    </form>
                </div>
                
                <!-- Footer Buttons -->
                <div id="modal-footer" class="px-8 py-6 border-t border-outline-variant/20 flex justify-between items-center bg-surface-container-low dark:bg-surface-container-highest">
                    <button id="modal-prev-btn" class="border border-outline-variant dark:border-outline text-on-surface dark:text-surface-bright font-label-caps text-label-caps px-6 py-3 rounded-full hover:bg-surface-variant/20 transition-all invisible">Back</button>
                    <button id="modal-next-btn" class="bg-primary text-on-primary dark:bg-primary-container dark:text-on-primary-container font-label-caps text-label-caps px-6 py-3 rounded-full hover:opacity-90 transition-all">Next</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }
}

// Mobile Drawer Action
function initMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const openBtns = document.querySelectorAll('button:has(.material-symbols-outlined:contains("menu")), button:contains("menu"), #mobile-menu-btn');
    const closeBtn = document.getElementById('mobile-close-btn');

    if (!drawer) return;

    const openDrawer = () => {
        drawer.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        setTimeout(() => {
            drawer.classList.add('active');
        }, 50);
    };

    const closeDrawer = () => {
        drawer.classList.remove('active');
        document.body.classList.remove('overflow-hidden');
        setTimeout(() => {
            drawer.classList.add('hidden');
        }, 300);
    };

    openBtns.forEach(btn => btn.addEventListener('click', openDrawer));
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    
    // Also wire Hamburger Menu button (if standard button name format exists)
    const hamburgerBtn = document.querySelector('.md\\:hidden button, button.md\\:hidden');
    if (hamburgerBtn) hamburgerBtn.addEventListener('click', openDrawer);

    // Dynamic delegation of book appointment in mobile drawer
    drawer.addEventListener('click', (e) => {
        if (e.target.classList.contains('book-appointment-btn')) {
            closeDrawer();
            openBookingModal();
        } else if (e.target === drawer) {
            closeDrawer();
        }
    });
}

// Booking Modal Step Actions
let modalCurrentStep = 1;
function initBookingModal() {
    const modal = document.getElementById('appointment-modal');
    const modalClose = document.getElementById('modal-close-btn');
    const modalPrev = document.getElementById('modal-prev-btn');
    const modalNext = document.getElementById('modal-next-btn');
    const progressBar = document.getElementById('progress-bar');
    const modalFooter = document.getElementById('modal-footer');
    const successCheckmark = document.getElementById('success-checkmark');

    if (!modal) return;

    // Time slots selection visual highlight
    const timeSlots = document.querySelectorAll('#time-slots-container label');
    timeSlots.forEach(slot => {
        slot.addEventListener('click', () => {
            timeSlots.forEach(s => s.classList.remove('border-primary', 'bg-primary-container/20'));
            slot.classList.add('border-primary', 'bg-primary-container/20');
        });
    });

    const updateStep = () => {
        modal.querySelectorAll('.step').forEach(step => step.classList.add('hidden'));
        const activeStep = modal.querySelector(`#step-${modalCurrentStep}`);
        if (activeStep) activeStep.classList.remove('hidden');

        progressBar.style.width = `${(modalCurrentStep / 4) * 100}%`;

        if (modalCurrentStep === 1) {
            modalPrev.classList.add('invisible');
        } else {
            modalPrev.classList.remove('invisible');
        }

        if (modalCurrentStep === 3) {
            modalNext.innerText = 'Confirm Booking';
        } else if (modalCurrentStep === 4) {
            modalFooter.classList.add('hidden');
            setTimeout(() => {
                successCheckmark.classList.remove('scale-0');
                successCheckmark.classList.add('scale-100');
            }, 100);
        } else {
            modalNext.innerText = 'Next';
        }
    };

    const openBookingModal = () => {
        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        
        // Date minimum restriction (can't select past dates)
        const dateInput = document.getElementById('appointment-date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }

        setTimeout(() => {
            modal.classList.add('active');
        }, 50);
    };

    const closeBookingModal = () => {
        modal.classList.remove('active');
        document.body.classList.remove('overflow-hidden');
        setTimeout(() => {
            modal.classList.add('hidden');
            modalCurrentStep = 1;
            modalFooter.classList.remove('hidden');
            successCheckmark.classList.add('scale-0');
            successCheckmark.classList.remove('scale-100');
            updateStep();
        }, 300);
    };

    // Global listener setup
    document.querySelectorAll('.book-appointment-btn, a[href="#book"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openBookingModal();
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeBookingModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeBookingModal();
    });

    if (modalPrev) {
        modalPrev.addEventListener('click', () => {
            if (modalCurrentStep > 1) {
                modalCurrentStep--;
                updateStep();
            }
        });
    }

    if (modalNext) {
        modalNext.addEventListener('click', () => {
            if (modalCurrentStep < 4) {
                // Validation Step 2
                if (modalCurrentStep === 2) {
                    const dateVal = document.getElementById('appointment-date').value;
                    if (!dateVal) {
                        alert('Please select an appointment date.');
                        return;
                    }
                }
                
                // Validation Step 3
                if (modalCurrentStep === 3) {
                    const nameVal = document.getElementById('appt-name').value;
                    const phoneVal = document.getElementById('appt-phone').value;
                    const emailVal = document.getElementById('appt-email').value;
                    
                    if (!nameVal.trim() || !phoneVal.trim() || !emailVal.trim()) {
                        alert('Please fill out your name, phone and email.');
                        return;
                    }

                    // Populate summary
                    const form = document.getElementById('appointment-form');
                    const formData = new FormData(form);
                    document.getElementById('summary-name').innerText = formData.get('name');
                    document.getElementById('summary-service').innerText = formData.get('service');
                    document.getElementById('summary-doctor').innerText = formData.get('doctor');
                    document.getElementById('summary-datetime').innerText = `${formData.get('date')} at ${formData.get('time')}`;
                }

                modalCurrentStep++;
                updateStep();
            }
        });
    }

    // Expose open function globally
    window.openBookingModal = openBookingModal;
}

// Page Specific interactive setups
function initPageSpecifics() {
    // 1. Home Page Services switcher, Testimonials slider, FAQ accordions
    initHomeSpecifics();

    // 2. Team filter system
    initTeamSpecifics();

    // 3. Contact page form submission
    initContactSpecifics();
}

function initHomeSpecifics() {
    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const header = item.querySelector('.faq-header');
        header.addEventListener('click', () => {
            const isActive = item.classList.contains('accordion-active');
            
            // Close other items
            faqItems.forEach(i => i.classList.remove('accordion-active'));
            
            // Toggle active item
            if (!isActive) {
                item.classList.add('accordion-active');
            }
        });
    });

    // Interactive Services Accordion / Tab switcher (if present)
    const serviceTabBtns = document.querySelectorAll('.service-tab-btn');
    const servicePanels = document.querySelectorAll('.service-panel');
    if (serviceTabBtns.length > 0) {
        serviceTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const serviceId = btn.dataset.service;
                
                serviceTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                servicePanels.forEach(p => {
                    if (p.id === `service-${serviceId}`) {
                        p.classList.remove('hidden');
                        p.classList.add('reveal-fade', 'reveal-on-scroll', 'active');
                    } else {
                        p.classList.add('hidden');
                    }
                });
            });
        });
    }

    // Testimonials Carousel Slider
    const testimonialContainer = document.getElementById('testimonials-slider');
    if (testimonialContainer) {
        const slides = testimonialContainer.querySelectorAll('.testimonial-slide');
        const prevBtn = document.getElementById('testimonial-prev');
        const nextBtn = document.getElementById('testimonial-next');
        let currentSlide = 0;

        const showSlide = (idx) => {
            slides.forEach((slide, sIdx) => {
                slide.classList.add('hidden', 'opacity-0');
                if (sIdx === idx) {
                    slide.classList.remove('hidden');
                    setTimeout(() => {
                        slide.classList.remove('opacity-0');
                    }, 50);
                }
            });
        };

        if (slides.length > 0) {
            showSlide(currentSlide);
            
            if (prevBtn && nextBtn) {
                prevBtn.addEventListener('click', () => {
                    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                    showSlide(currentSlide);
                });
                
                nextBtn.addEventListener('click', () => {
                    currentSlide = (currentSlide + 1) % slides.length;
                    showSlide(currentSlide);
                });
            }

            // Auto-advance every 5 seconds
            setInterval(() => {
                currentSlide = (currentSlide + 1) % slides.length;
                showSlide(currentSlide);
            }, 6000);
        }
    }
}

function initTeamSpecifics() {
    const filterBtns = document.querySelectorAll('.team-filter-btn');
    const teamCards = document.querySelectorAll('.team-card');
    
    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                
                filterBtns.forEach(b => b.classList.remove('bg-primary', 'text-on-primary', 'dark:bg-primary-container', 'dark:text-on-primary-container'));
                btn.classList.add('bg-primary', 'text-on-primary', 'dark:bg-primary-container', 'dark:text-on-primary-container');

                teamCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.classList.remove('hidden');
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            card.classList.add('hidden');
                        }, 200);
                    }
                });
            });
        });
    }
}

function initContactSpecifics() {
    const contactForm = document.querySelector('main form');
    if (contactForm && !contactForm.id) { // Ensure it's the contact page form, not the modal form
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simple validation
            const name = contactForm.querySelector('#fullName').value;
            const phone = contactForm.querySelector('#phone').value;
            const email = contactForm.querySelector('#email').value;
            const message = contactForm.querySelector('#message').value;

            if (!name.trim() || !phone.trim() || !email.trim() || !message.trim()) {
                alert('Please fill in all the details.');
                return;
            }

            // Success state replacement
            const formContainer = contactForm.parentElement;
            formContainer.style.opacity = '0';
            
            setTimeout(() => {
                formContainer.innerHTML = `
                    <div class="text-center py-12 space-y-6">
                        <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto scale-100 transition-transform duration-500">
                            <span class="material-symbols-outlined text-4xl">check_circle</span>
                        </div>
                        <h2 class="font-headline-md text-2xl text-primary dark:text-primary-fixed">Message Received!</h2>
                        <p class="font-body-md text-on-surface-variant dark:text-surface-variant max-w-sm mx-auto">
                            Thank you, <span class="font-semibold text-on-surface dark:text-surface-bright">${name}</span>. We've received your request and inquiry. Our team will get back to you within 24 hours.
                        </p>
                    </div>
                `;
                formContainer.style.opacity = '1';
            }, 300);
        });
    }
}
