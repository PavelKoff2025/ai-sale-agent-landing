/* ============================================
   AI Sale Agent — Main JavaScript
   ============================================ */

(function() {
    'use strict';

    /* --- DOM Elements --- */
    const header = document.getElementById('header');
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const scrollTopBtn = document.getElementById('scrollTop');
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const successMessage = document.getElementById('successMessage');

    /* ==========================================
       YANDEX METRIKA GOALS
       ========================================== */
    var METRIKA_ID = 112267706;

    function reachGoal(goalId) {
        if (typeof ym === 'function') {
            ym(METRIKA_ID, 'reachGoal', goalId);
        }
    }

    // Goal: view_pricing — pricing block first enters viewport (once)
    var pricingSection = document.getElementById('pricing');
    if (pricingSection && 'IntersectionObserver' in window) {
        var pricingObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    reachGoal('view_pricing');
                    pricingObserver.disconnect();
                }
            });
        }, { threshold: 0.3 });
        pricingObserver.observe(pricingSection);
    }

    // Goal: click_telegram — any Telegram link clicked
    document.querySelectorAll('a[href*="t.me"]').forEach(function(link) {
        link.addEventListener('click', function() {
            reachGoal('click_telegram');
        });
    });

    // Goal: form_start — first interaction with the lead form (once)
    var formGoalFired = false;
    contactForm.addEventListener('focusin', function() {
        if (!formGoalFired) {
            formGoalFired = true;
            reachGoal('form_start');
        }
    });

    /* ==========================================
       BURGER MENU
       ========================================== */
    burger.addEventListener('click', function() {
        this.classList.toggle('active');
        nav.classList.toggle('active');
        document.body.classList.toggle('scroll-lock');
    });

    // Close menu on nav link click
    nav.querySelectorAll('.nav__link').forEach(function(link) {
        link.addEventListener('click', function() {
            burger.classList.remove('active');
            nav.classList.remove('active');
            document.body.classList.remove('scroll-lock');
        });
    });

    /* ==========================================
       HEADER SCROLL EFFECT
       ========================================== */
    var scrollThreshold = 50;

    window.addEventListener('scroll', function() {
        if (window.scrollY > scrollThreshold) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }
    });

    /* ==========================================
       SCROLL TO TOP BUTTON
       ========================================== */
    var scrollTopThreshold = 400;

    window.addEventListener('scroll', function() {
        if (window.scrollY > scrollTopThreshold) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /* ==========================================
       SMOOTH SCROLL FOR ANCHOR LINKS
       ========================================== */
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;

            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                var headerHeight = header.offsetHeight;
                var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });

    /* ==========================================
       INTERSECTION OBSERVER — SCROLL ANIMATIONS
       ========================================== */
    var animatedElements = document.querySelectorAll(
        '.card, .metric, .pricing-card, .tech__block, .solution__content, .contact__form-wrapper, .hero__content, .hero__visual'
    );

    animatedElements.forEach(function(el) {
        el.classList.add('animate-on-scroll');
    });

    var observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(function(el) {
        observer.observe(el);
    });

    /* ==========================================
       METRIC COUNTER ANIMATION
       ========================================== */
    var metrics = document.querySelectorAll('.metric__value');

    var metricObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                metricObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    metrics.forEach(function(metric) {
        metricObserver.observe(metric);
    });

    function animateCounter(el) {
        var target = parseInt(el.getAttribute('data-count'));
        var prefix = el.textContent.indexOf('+') === 0 ? '+' : '';
        var suffix = el.textContent.replace(/[0-9+%]/g, '').trim();
        var duration = 1500;
        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease-out function
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.floor(eased * target);
            el.textContent = prefix + current + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = prefix + target + suffix;
            }
        }

        requestAnimationFrame(step);
    }

    /* ==========================================
       FORM VALIDATION & SUBMISSION
       ========================================== */
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var nameInput = document.getElementById('name');
    var phoneInput = document.getElementById('phone');
    var emailInput = document.getElementById('email');
    var consentInput = document.getElementById('consent');
    var nameError = document.getElementById('nameError');
    var phoneError = document.getElementById('phoneError');
    var emailError = document.getElementById('emailError');
    var consentError = document.getElementById('consentError');

    function validateName() {
        var value = nameInput.value.trim();
        if (value.length < 2) {
            nameInput.classList.add('error');
            nameError.textContent = 'Введите ваше имя (минимум 2 символа)';
            return false;
        }
        nameInput.classList.remove('error');
        nameError.textContent = '';
        return true;
    }

    function validatePhone() {
        var digits = phoneInput.value.replace(/\D/g, '');
        if (digits.length < 11) {
            phoneInput.classList.add('error');
            phoneError.textContent = 'Введите корректный номер телефона';
            return false;
        }
        phoneInput.classList.remove('error');
        phoneError.textContent = '';
        return true;
    }

    function validateEmail() {
        var value = emailInput.value.trim();
        if (!emailRegex.test(value)) {
            emailInput.classList.add('error');
            emailError.textContent = 'Введите корректный email';
            return false;
        }
        emailInput.classList.remove('error');
        emailError.textContent = '';
        return true;
    }

    function validateConsent() {
        if (!consentInput.checked) {
            consentError.textContent = 'Необходимо дать согласие';
            return false;
        }
        consentError.textContent = '';
        return true;
    }

    /* Phone mask: +7 000 000 00 00 */
    phoneInput.addEventListener('input', function(e) {
        var value = e.target.value.replace(/\D/g, '');
        var formatted = '+7';
        if (value.length > 1) {
            formatted += ' ' + value.substring(1, 4);
        }
        if (value.length > 4) {
            formatted += ' ' + value.substring(4, 7);
        }
        if (value.length > 7) {
            formatted += ' ' + value.substring(7, 9);
        }
        if (value.length > 9) {
            formatted += ' ' + value.substring(9, 11);
        }
        e.target.value = formatted;
    });

    phoneInput.addEventListener('focus', function(e) {
        if (!e.target.value) {
            e.target.value = '+7';
        }
    });

    phoneInput.addEventListener('blur', function(e) {
        if (e.target.value === '+7' || !e.target.value.replace(/\D/g, '').length) {
            e.target.value = '';
        }
    });

    nameInput.addEventListener('blur', validateName);
    phoneInput.addEventListener('blur', validatePhone);
    emailInput.addEventListener('blur', validateEmail);

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        var isNameValid = validateName();
        var isPhoneValid = validatePhone();
        var isEmailValid = validateEmail();
        var isConsentValid = validateConsent();

        if (!isNameValid || !isPhoneValid || !isEmailValid || !isConsentValid) {
            return;
        }

        submitBtn.disabled = true;
        var btnText = submitBtn.querySelector('.btn__text');
        var btnLoader = submitBtn.querySelector('.btn__loader');
        btnText.style.display = 'none';
        btnLoader.removeAttribute('hidden');

        var formData = {
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            niche: document.getElementById('niche').value.trim(),
            comment: document.getElementById('comment').value.trim()
        };

        fetch('/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Ошибка сервера');
        })
        .then(function(data) {
            reachGoal('lead_sent');
            contactForm.style.display = 'none';
            successMessage.removeAttribute('hidden');
        })
        .catch(function(error) {
            emailError.textContent = 'Произошла ошибка. Попробуйте ещё раз.';
            submitBtn.disabled = false;
            btnText.style.display = '';
            btnLoader.setAttribute('hidden', '');
        });
    });

    /* ==========================================
       CERTIFICATES LIGHTBOX
       ========================================== */
    var certImages = document.querySelectorAll('.cert-image');

    function closeLightbox() {
        var lightbox = document.querySelector('.lightbox');
        if (lightbox) {
            lightbox.remove();
        }
        document.body.classList.remove('scroll-lock');
    }

    certImages.forEach(function(img) {
        img.addEventListener('click', function() {
            var lightbox = document.createElement('div');
            lightbox.className = 'lightbox';

            var fullImg = document.createElement('img');
            fullImg.src = img.src;
            fullImg.alt = img.alt;

            var caption = document.createElement('div');
            caption.className = 'lightbox__caption';
            caption.textContent = img.alt;

            var closeBtn = document.createElement('button');
            closeBtn.className = 'lightbox__close';
            closeBtn.type = 'button';
            closeBtn.setAttribute('aria-label', 'Закрыть');
            closeBtn.textContent = '×';

            lightbox.appendChild(fullImg);
            lightbox.appendChild(caption);
            lightbox.appendChild(closeBtn);
            document.body.appendChild(lightbox);
            document.body.classList.add('scroll-lock');

            closeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                closeLightbox();
            });

            lightbox.addEventListener('click', function(e) {
                if (e.target === lightbox) {
                    closeLightbox();
                }
            });
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    });

})();
