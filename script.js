const menuButton = document.querySelector('#burger');
const navLinks = document.querySelector('#links');

menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    navLinks?.classList.toggle('open', !open);
});

navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        menuButton?.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
    });
});

document.querySelectorAll('.service').forEach((service) => {
    service.addEventListener('click', () => {
        const open = service.getAttribute('aria-expanded') === 'true';
        service.setAttribute('aria-expanded', String(!open));
    });
});

const budget = document.querySelector('#budget');
const budgetValue = document.querySelector('#bv');
const leads = document.querySelector('#leads');
const bars = document.querySelector('#bars');
const channelChips = document.querySelectorAll('#chips .chip');

function updateEstimate() {
    if (!budget || !budgetValue || !leads || !bars) return;

    const amount = Number(budget.value);
    const multiplier = [...channelChips]
        .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
        .reduce((total, chip) => total + Number(chip.dataset.m), 0);

    budgetValue.textContent = `₹${amount.toLocaleString('en-IN')}`;
    const estimate = Math.round((amount / 1500) * Math.max(multiplier, 0.5));
    leads.textContent = estimate.toLocaleString('en-IN');

    bars.replaceChildren();
    for (let index = 0; index < 6; index += 1) {
        const bar = document.createElement('i');
        bar.style.height = `${18 + Math.min(82, estimate * (index + 2) / 18)}%`;
        bars.appendChild(bar);
    }
}

channelChips.forEach((chip) => {
    chip.addEventListener('click', () => {
        const active = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', String(!active));
        updateEstimate();
    });
});

budget?.addEventListener('input', updateEstimate);
updateEstimate();

const filterButtons = document.querySelectorAll('#filters .chip');
const projects = document.querySelectorAll('#projs .proj');

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        filterButtons.forEach((item) => item.setAttribute('aria-pressed', 'false'));
        button.setAttribute('aria-pressed', 'true');

        const filter = button.dataset.f;
        projects.forEach((project) => {
            project.hidden = filter !== 'all' && project.dataset.c !== filter;
        });
    });
});

const quoteBox = document.querySelector('#quote');
const dotsBox = document.querySelector('#dots');

function showTestimonial(index) {
    if (!quoteBox || !dotsBox) return;
    const item = testimonials[index];
    quoteBox.innerHTML = `<blockquote>“${item.quote}”</blockquote><p class="small"><strong>${item.name}</strong><br>${item.role}</p>`;
    dotsBox.querySelectorAll('button').forEach((dot, dotIndex) => {
        dot.setAttribute('aria-current', dotIndex === index ? 'true' : 'false');
    });
}

testimonials.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show testimonial ${index + 1}`);
    dot.addEventListener('click', () => showTestimonial(index));
    dotsBox?.appendChild(dot);
});
showTestimonial(0);

const stats = document.querySelectorAll('[data-n]');
const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        const target = Number(element.dataset.n);
        const suffix = element.dataset.s || '';
        const start = performance.now();
        const duration = 900;

        function count(now) {
            const progress = Math.min((now - start) / duration, 1);
            element.textContent = `${Math.round(target * progress)}${suffix}`;
            if (progress < 1) requestAnimationFrame(count);
        }

        requestAnimationFrame(count);
        observer.unobserve(element);
    });
}, { threshold: 0.5 });

stats.forEach((stat) => counterObserver.observe(stat));

const testimonials = [];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealSelectors = [
    '#hero .hero-tag',
    '#hero .hero-title',
    '#hero .hero-desc',
    '#hero .hero-stats',
    '.page-intro .wrap > *',
    '.page-section .wrap > *',
    '.services-heading',
    '.service-card',
    '.company-highlight-grid > *',
    '.home-reviews-grid > *',
    '.home-contact-grid > *',
    '.home-registration .wrap > *',
    '.card',
    '.company-fact',
    '.split form',
    '.home-registration form'
];

const revealElements = [];
revealSelectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element, index) => {
        if (!element.classList.contains('rise')) element.classList.add('reveal');
        if (index > 0) element.style.setProperty('--reveal-delay', `${Math.min(index * 80, 320)}ms`);
        revealElements.push(element);
    });
});

document.querySelectorAll('.rise').forEach((element) => {
    if (!revealElements.includes(element)) revealElements.push(element);
});

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('in'));
} else {
    const riseObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px'
    });

    revealElements.forEach((element) => riseObserver.observe(element));
}

const form = document.querySelector('#form');
const toast = document.querySelector('#toast');

form?.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.querySelector('#name');
    const email = document.querySelector('#email');
    const message = document.querySelector('#msg');
    const phone = document.querySelector('#phone');
    const website = document.querySelector('#website');

    const setError = (field, text) => {
        const error = document.querySelector(`[data-e="${field}"]`);
        const input = document.querySelector(`#${field}`);
        if (error) error.textContent = text;
        if (text) input?.setAttribute('aria-invalid', 'true');
        else input?.removeAttribute('aria-invalid');
    };

    setError('name', name?.value.trim() ? '' : 'Please enter your name.');
    setError('email', email?.validity.valid ? '' : 'Please enter a valid email.');
    setError('phone', phone ? (phone.value.trim() ? '' : 'Please enter your phone number.') : '');
    setError('website', website?.value.trim() && !website.validity.valid ? 'Please enter a valid website URL.' : '');
    setError('msg', message?.value.trim() ? '' : 'Please tell us how we can help.');

    const valid = Boolean(
        name?.value.trim() &&
        email?.validity.valid &&
        (!phone || phone.value.trim()) &&
        (!website?.value.trim() || website.validity.valid) &&
        message?.value.trim()
    );
    if (!valid) return;

    if (form.dataset.submitMode === 'confirmation') {
        form.reset();
        toast?.classList.add('show');
        if (toast) toast.textContent = 'Thanks! Your project details have been received.';
        window.setTimeout(() => toast?.classList.remove('show'), 3500);
        return;
    }

    toast?.classList.add('show');
    if (toast) toast.textContent = 'Opening your email app to send this enquiry.';
    window.setTimeout(() => toast?.classList.remove('show'), 3500);

    const service = document.querySelector('#svcSel')?.value || 'General enquiry';
    const subject = encodeURIComponent(`Website enquiry from ${name.value.trim()}`);
    const body = encodeURIComponent(
        `Name: ${name.value.trim()}\nEmail: ${email.value.trim()}\nEnquiry type: ${service}\n\n${message.value.trim()}`
    );
    window.location.href = `mailto:uthiracorp@gmail.com?subject=${subject}&body=${body}`;
});