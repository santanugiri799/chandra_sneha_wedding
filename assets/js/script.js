document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    /* ==========================================================================
       0. WEDDING CONFIG  (change details here — everything below uses this)
       ========================================================================== */
    const WEDDING = {
        // বিবাহ লগ্ন: রাত্রি ০১.২৮ – ০৫.২৮ (বৃহস্পতিবার ২৮ জানুয়ারির রাত,
        // অর্থাৎ ঘড়ি অনুযায়ী শুক্রবার ২৯ জানুয়ারি ২০২৭, রাত ১:২৮)
        // যদি ঘড়ির ২৮ জানুয়ারি রাত ১:২৮ হয়, তাহলে নিচের তারিখ 2027-01-28 করুন।
        countdownTarget: '2027-01-29T01:28:00+05:30',
        lagnaStartUTC: '20270128T195800Z',   // 29 Jan 01:28 IST
        lagnaEndUTC: '20270128T235800Z',     // 29 Jan 05:28 IST
        venueName: 'নিজ বাসভবন',
        address: 'দেউলবাড়, মারিশদা, পূর্ব মেদিনীপুর, পশ্চিমবঙ্গ, ৭২১৪২৭',
        addressEn: 'Deulbar, Marishda, Purba Medinipur, West Bengal 721427',
        title: 'চন্দ্র ও স্নেহার শুভ বিবাহ'
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==========================================================================
       1. SMOOTH LIVE COUNTDOWN (Bengali digits, one single timer)
       ========================================================================== */
    (function initCountdown() {
        const section = document.getElementById('countdown');
        const target = new Date(
            (section && section.dataset.weddingDate) || WEDDING.countdownTarget
        ).getTime();

        const els = {
            days: document.getElementById('days'),
            hours: document.getElementById('hours'),
            minutes: document.getElementById('minutes'),
            seconds: document.getElementById('seconds')
        };
        if (!els.days) return;

        const toBn = (v) => String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
        const lastShown = {};

        // Only touches the DOM when a value really changes, and rolls the digit in smoothly.
        function setValue(key, value) {
            const el = els[key];
            if (!el || lastShown[key] === value) return;
            const isFirst = lastShown[key] === undefined;
            lastShown[key] = value;
            el.textContent = value;
            el.style.display = 'inline-block';
            el.style.fontVariantNumeric = 'tabular-nums';
            if (!isFirst && !prefersReducedMotion && el.animate) {
                el.animate(
                    [
                        { opacity: 0.15, transform: 'translateY(-30%) scale(0.94)' },
                        { opacity: 1, transform: 'translateY(0) scale(1)' }
                    ],
                    { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
            }
        }

        function render(totalSeconds) {
            const d = Math.floor(totalSeconds / 86400);
            const h = Math.floor((totalSeconds % 86400) / 3600);
            const m = Math.floor((totalSeconds % 3600) / 60);
            const s = totalSeconds % 60;
            setValue('days', toBn(String(d).padStart(3, '0')));
            setValue('hours', toBn(String(h).padStart(2, '0')));
            setValue('minutes', toBn(String(m).padStart(2, '0')));
            setValue('seconds', toBn(String(s).padStart(2, '0')));
        }

        let lastSecond = -1;
        function frame() {
            const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
            if (remaining !== lastSecond) {
                lastSecond = remaining;
                render(remaining);
            }
            if (remaining > 0) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);

        // Re-sync instantly when the tab becomes visible again
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                lastSecond = -1;
                requestAnimationFrame(frame);
            }
        });
    })();

    /* ==========================================================================
       2. SCROLL REVEAL (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    revealElements.forEach(el => revealObserver.observe(el));

    /* ==========================================================================
       3. TOAST UTILITY
       ========================================================================== */
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    let toastTimer;
    function showToast(message) {
        if (!toast || !toastMsg) return;
        toastMsg.innerText = message;
        toast.classList.add('active');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('active'), 3000);
    }

    /* ==========================================================================
       4. FLOWER SPRITES: marigold, rose, jasmine, lotus, tuberose (+ leaf)
       Drawn once on offscreen canvases, then reused for fast animation.
       ========================================================================== */
    let spriteCache = null;

    function getFlowerSprites() {
        if (spriteCache) return spriteCache;

        const SIZE = 128;
        const make = (draw) => {
            const c = document.createElement('canvas');
            c.width = c.height = SIZE;
            const x = c.getContext('2d');
            x.translate(SIZE / 2, SIZE / 2);
            x.scale(SIZE / 100, SIZE / 100);
            draw(x);
            return c;
        };
        const petal = (x, len, w) => {
            x.beginPath();
            x.moveTo(0, 0);
            x.bezierCurveTo(w, -len * 0.25, w * 0.9, -len * 0.85, 0, -len);
            x.bezierCurveTo(-w * 0.9, -len * 0.85, -w, -len * 0.25, 0, 0);
            x.closePath();
        };
        const ring = (x, n, offset, fn) => {
            for (let i = 0; i < n; i++) {
                x.save();
                x.rotate(offset + (i * 2 * Math.PI) / n);
                fn(i);
                x.restore();
            }
        };

        // Marigold (গাঁদা): dense, ruffled, layered orange petals
        const marigold = (outer, mid, inner) => make((x) => {
            const layers = [
                { n: 18, len: 46, w: 9, c: outer },
                { n: 15, len: 38, w: 9, c: mid },
                { n: 12, len: 30, w: 8, c: inner },
                { n: 9, len: 22, w: 7, c: mid },
                { n: 6, len: 14, w: 6, c: outer }
            ];
            layers.forEach((L, li) => {
                ring(x, L.n, li * 0.25, () => {
                    petal(x, L.len, L.w);
                    x.fillStyle = L.c;
                    x.fill();
                    x.strokeStyle = 'rgba(150,60,0,0.35)';
                    x.lineWidth = 0.6;
                    x.stroke();
                });
            });
            x.beginPath();
            x.arc(0, 0, 3.5, 0, Math.PI * 2);
            x.fillStyle = '#8D3B00';
            x.fill();
        });

        // Rose (গোলাপ): overlapping rounded petals with a spiral heart
        const rose = (light, base, dark) => make((x) => {
            const layer = (n, dist, r, color, off) => ring(x, n, off, () => {
                x.beginPath();
                x.arc(0, -dist, r, 0, Math.PI * 2);
                x.fillStyle = color;
                x.fill();
                x.strokeStyle = dark;
                x.lineWidth = 0.8;
                x.stroke();
            });
            layer(7, 27, 19, light, 0);
            layer(6, 19, 15, base, 0.3);
            layer(5, 12, 11, base, 0.6);
            layer(4, 6, 8, dark, 0.2);
            x.beginPath();
            for (let t = 0; t < Math.PI * 4; t += 0.15) {
                const r = 1 + t * 0.9;
                const px = Math.cos(t) * r;
                const py = Math.sin(t) * r;
                if (t === 0) x.moveTo(px, py); else x.lineTo(px, py);
            }
            x.strokeStyle = 'rgba(90,0,20,0.55)';
            x.lineWidth = 1.1;
            x.stroke();
        });

        // Jasmine (মোগরা): small, white, slender star petals, golden centre
        const jasmine = () => make((x) => {
            x.shadowColor = 'rgba(0,0,0,0.25)';
            x.shadowBlur = 4;
            [
                { n: 8, len: 40, w: 8, off: 0, c: '#FFFFFF' },
                { n: 8, len: 30, w: 7, off: Math.PI / 8, c: '#FFFDF4' }
            ].forEach((L) => ring(x, L.n, L.off, () => {
                petal(x, L.len, L.w);
                x.fillStyle = L.c;
                x.fill();
                x.shadowColor = 'transparent';
                x.strokeStyle = '#E6DFC8';
                x.lineWidth = 0.7;
                x.stroke();
            }));
            x.shadowColor = 'transparent';
            x.beginPath();
            x.arc(0, 0, 4, 0, Math.PI * 2);
            x.fillStyle = '#F4D35E';
            x.fill();
        });

        // Lotus (পদ্ম): pointed, layered petals fading from pale base to deep pink tips
        const lotus = (tip, base) => make((x) => {
            [
                { n: 8, len: 46, w: 13, off: Math.PI / 8 },
                { n: 8, len: 38, w: 13, off: 0 },
                { n: 6, len: 28, w: 11, off: 0.3 }
            ].forEach((L) => ring(x, L.n, L.off, () => {
                const g = x.createLinearGradient(0, 0, 0, -L.len);
                g.addColorStop(0, base);
                g.addColorStop(1, tip);
                petal(x, L.len, L.w);
                x.fillStyle = g;
                x.fill();
                x.strokeStyle = 'rgba(160,40,90,0.35)';
                x.lineWidth = 0.7;
                x.stroke();
            }));
            x.beginPath();
            x.arc(0, 0, 7, 0, Math.PI * 2);
            x.fillStyle = '#FBC02D';
            x.fill();
            ring(x, 8, 0, () => {
                x.beginPath();
                x.arc(0, -4.5, 1, 0, Math.PI * 2);
                x.fillStyle = '#8D6E00';
                x.fill();
            });
        });

        // Tuberose (রজনীগন্ধা): waxy white 6-petal floret with a soft blush edge
        const tuberose = () => make((x) => {
            x.shadowColor = 'rgba(0,0,0,0.22)';
            x.shadowBlur = 4;
            [
                { n: 6, len: 44, w: 14, off: 0 },
                { n: 6, len: 32, w: 12, off: Math.PI / 6 }
            ].forEach((L) => ring(x, L.n, L.off, () => {
                const g = x.createLinearGradient(0, 0, 0, -L.len);
                g.addColorStop(0, '#FFFFFF');
                g.addColorStop(0.75, '#FFFFFF');
                g.addColorStop(1, '#FBE3EC');
                petal(x, L.len, L.w);
                x.fillStyle = g;
                x.fill();
                x.shadowColor = 'transparent';
                x.strokeStyle = '#EADFD2';
                x.lineWidth = 0.7;
                x.stroke();
                x.beginPath();
                x.moveTo(0, -4);
                x.lineTo(0, -L.len * 0.7);
                x.strokeStyle = 'rgba(200,180,150,0.5)';
                x.stroke();
            }));
            x.shadowColor = 'transparent';
            x.beginPath();
            x.arc(0, 0, 4.5, 0, Math.PI * 2);
            x.fillStyle = '#F3E3A0';
            x.fill();
        });

        const leaf = (c1, c2) => make((x) => {
            x.rotate(-Math.PI / 2);
            const g = x.createLinearGradient(0, 0, 0, -46);
            g.addColorStop(0, c1);
            g.addColorStop(1, c2);
            x.rotate(Math.PI / 2);
            x.translate(0, 22);
            petal(x, 44, 14);
            x.fillStyle = g;
            x.fill();
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(0, -40);
            x.strokeStyle = 'rgba(255,255,255,0.4)';
            x.lineWidth = 1;
            x.stroke();
        });

        spriteCache = {
            flowers: [
                marigold('#FFA000', '#FB8C00', '#FFB300'),
                marigold('#FFB300', '#FFA000', '#FFC947'),
                rose('#EF5350', '#D32F2F', '#8E0E1E'),
                rose('#F48FB1', '#EC407A', '#A0174F'),
                jasmine(),
                jasmine(),
                lotus('#E91E8C', '#FFF1F6'),
                lotus('#F06292', '#FFFFFF'),
                tuberose(),
                tuberose()
            ],
            leaves: [leaf('#2E7D32', '#66BB6A'), leaf('#1B5E20', '#43A047')]
        };
        return spriteCache;
    }

    const pickSprite = (sprites) =>
        Math.random() < 0.12
            ? sprites.leaves[Math.floor(Math.random() * sprites.leaves.length)]
            : sprites.flowers[Math.floor(Math.random() * sprites.flowers.length)];

    /* ==========================================================================
       5. LIGHTBOX (kept for future gallery items)
       ========================================================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let visibleGalleryItems = Array.from(galleryItems);
    let currentIndex = 0;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            visibleGalleryItems = [];
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    visibleGalleryItems.push(item);
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    function openLightbox(index) {
        currentIndex = index;
        const item = visibleGalleryItems[currentIndex];
        if (!item) return;
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-overlay span');
        lightboxImg.src = img.src;
        lightboxCaption.innerText = caption ? caption.innerText : img.alt;
        lightbox.classList.add('active');
    }

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            const index = visibleGalleryItems.indexOf(item);
            if (index !== -1) openLightbox(index);
        });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', () => lightbox.classList.remove('active'));
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => {
            if (!visibleGalleryItems.length) return;
            openLightbox((currentIndex - 1 + visibleGalleryItems.length) % visibleGalleryItems.length);
        });
    }
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => {
            if (!visibleGalleryItems.length) return;
            openLightbox((currentIndex + 1) % visibleGalleryItems.length);
        });
    }
    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') lightbox.classList.remove('active');
        if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
        if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
    });

    /* ==========================================================================
       6. RSVP FORM + CONFETTI
       ========================================================================== */
    const rsvpForm = document.getElementById('wedding-rsvp-form');
    const rsvpThankYou = document.getElementById('rsvp-thankyou');
    const rsvpSummary = document.getElementById('submitted-details-summary');

    if (rsvpForm) {
        rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const fullName = document.getElementById('fullName').value.trim();
            const email = document.getElementById('emailAddress').value.trim();
            const attendance = rsvpForm.querySelector('input[name="attendance"]:checked').value;
            const guestCount = document.getElementById('guestCount').value;
            const dietary = document.getElementById('dietary').value;
            const events = Array.from(rsvpForm.querySelectorAll('input[name="attendingEvents"]:checked'))
                .map(cb => cb.value);
            const blessing = document.getElementById('songBlessing').value.trim();

            if (rsvpSummary) {
                const rows = [
                    ['নাম', fullName],
                    ['উপস্থিতি', attendance === 'উপস্থিত থাকব' ? 'উপস্থিত থাকবেন 🎉' : 'উপস্থিত থাকতে পারবেন না'],
                    ['অতিথি সংখ্যা', guestCount],
                    ['খাদ্যাভ্যাস', dietary]
                ];
                rsvpSummary.innerHTML = '';
                rows.forEach(([label, value]) => {
                    const p = document.createElement('p');
                    const strong = document.createElement('strong');
                    strong.textContent = label + ': ';
                    p.appendChild(strong);
                    p.appendChild(document.createTextNode(value)); // textContent-safe
                    rsvpSummary.appendChild(p);
                });
            }

            rsvpForm.style.display = 'none';
            rsvpThankYou.classList.add('active');

            try {
                const savedRSVPs = JSON.parse(localStorage.getItem('wedding_rsvps') || '[]');
                savedRSVPs.push({
                    fullName, email, attendance, guestCount, dietary, events, blessing,
                    date: new Date().toISOString()
                });
                localStorage.setItem('wedding_rsvps', JSON.stringify(savedRSVPs));
            } catch (err) {
                console.warn('Unable to save RSVP to localStorage:', err);
            }

            triggerConfetti();
        });
    }

    function triggerConfetti() {
        const confettiCanvas = document.createElement('canvas');
        Object.assign(confettiCanvas.style, {
            position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
            pointerEvents: 'none', zIndex: '500'
        });
        document.body.appendChild(confettiCanvas);

        const ctx = confettiCanvas.getContext('2d');
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;

        const pieces = [];
        const colors = ['#7A1C1C', '#D4AF37', '#0F4C3A', '#E89A9A', '#FFD700'];
        for (let i = 0; i < 100; i++) {
            pieces.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                speedY: Math.random() * 4 + 2,
                speedX: Math.random() * 2 - 1,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 10 - 5
            });
        }

        let opacity = 1;
        function renderConfetti() {
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            ctx.globalAlpha = opacity;
            pieces.forEach(p => {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            });
            opacity -= 0.008;
            if (opacity > 0) requestAnimationFrame(renderConfetti);
            else confettiCanvas.remove();
        }
        renderConfetti();
    }

    /* ==========================================================================
       7. BLESSINGS WALL, MODAL & FLOWER SHOWER
       ========================================================================== */
    const wishForm = document.getElementById('wish-form');
    const wishesContainer = document.getElementById('wishes-container');
    const wishesCountText = document.getElementById('wishes-count-text');
    const openBlessingModalBtn = document.getElementById('open-blessing-modal-btn');
    const closeBlessingModalBtn = document.getElementById('close-blessing-modal-btn');
    const blessingModalBackdrop = document.getElementById('blessing-modal-backdrop');
    const blessingModal = document.getElementById('blessing-modal');
    const blessingChips = document.querySelectorAll('.blessing-chip');

    const defaultBlessings = [];

    function getInitials(name) {
        if (!name) return '❤️';
        const cleanName = name.split('(')[0].trim();
        const parts = cleanName.split(' ').filter(p => p.length > 0 && p !== '&');
        if (parts.length === 1) return Array.from(parts[0]).slice(0, 2).join('').toUpperCase();
        if (parts.length >= 2) return (Array.from(parts[0])[0] + Array.from(parts[1])[0]).toUpperCase();
        return '✨';
    }

    function getBadgeIcon(badge) {
        switch (badge) {
            case 'পরিবারের সদস্য':
                return '<i class="fa-solid fa-house-chimney-window"></i> পরিবার';
            case 'বন্ধু':
                return '<i class="fa-solid fa-heart"></i> বন্ধু';
            case 'গুরুজন':
                return '<i class="fa-solid fa-hands-praying"></i> গুরুজন';
            case 'শুভাকাঙ্ক্ষী':
                return '<i class="fa-solid fa-star"></i> শুভাকাঙ্ক্ষী';
            default:
                return '<i class="fa-solid fa-heart"></i> শুভেচ্ছা';
        }
    }

    function openBlessingModal() {
        if (!blessingModal) return;
        blessingModal.classList.add('active');
        blessingModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const authorInput = document.getElementById('wishAuthor');
        if (authorInput) setTimeout(() => authorInput.focus(), 250);
    }

    function closeBlessingModal() {
        if (!blessingModal) return;
        blessingModal.classList.remove('active');
        blessingModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (openBlessingModalBtn) openBlessingModalBtn.addEventListener('click', openBlessingModal);
    if (closeBlessingModalBtn) closeBlessingModalBtn.addEventListener('click', closeBlessingModal);
    if (blessingModalBackdrop) blessingModalBackdrop.addEventListener('click', closeBlessingModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && blessingModal && blessingModal.classList.contains('active')) {
            closeBlessingModal();
        }
    });

    blessingChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const textToInsert = chip.getAttribute('data-text');
            const textInput = document.getElementById('wishText');
            if (textInput && textToInsert) {
                textInput.value = textToInsert;
                textInput.focus();
            }
        });
    });

    /**
     * Full-screen shower of real flowers when a blessing is posted.
     */
    function showerBlessingPetals() {
        const sprites = getFlowerSprites();
        const canvas = document.createElement('canvas');
        canvas.id = 'blessing-petals-canvas';
        Object.assign(canvas.style, {
            position: 'fixed', top: '0', left: '0', width: '100vw', height: '100vh',
            pointerEvents: 'none', zIndex: '10000'
        });
        document.body.appendChild(canvas);

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = window.innerWidth;
        const H = window.innerHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const pieces = [];
        for (let i = 0; i < 70; i++) {
            pieces.push({
                sprite: pickSprite(sprites),
                x: Math.random() * W,
                y: -Math.random() * H * 0.6 - 30,
                size: Math.random() * 26 + 22,
                speedY: Math.random() * 2.5 + 2,
                drift: Math.random() * 1.2 + 0.4,
                phase: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.06,
                flip: Math.random() * Math.PI * 2
            });
        }

        let opacity = 1;
        (function animate() {
            ctx.clearRect(0, 0, W, H);
            ctx.globalAlpha = Math.max(opacity, 0);
            pieces.forEach(p => {
                p.y += p.speedY;
                p.phase += 0.04;
                p.x += Math.sin(p.phase) * p.drift;
                p.rot += p.rotSpeed;
                p.flip += 0.05;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.scale(0.45 + 0.55 * Math.abs(Math.cos(p.flip)), 1);
                ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            });
            opacity -= 0.006;
            if (opacity > 0) requestAnimationFrame(animate);
            else canvas.remove();
        })();
    }

    function loadWishes(highlightId = null) {
        if (!wishesContainer) return;
        wishesContainer.innerHTML = '';

        let localWishes = [];
        let likedWishes = {};
        try {
            localWishes = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
            likedWishes = JSON.parse(localStorage.getItem('wedding_wishes_liked') || '{}');
        } catch (err) {
            console.warn('Unable to read wishes from localStorage:', err);
        }

        const allWishes = [...localWishes, ...defaultBlessings];
        if (wishesCountText && allWishes.length) {
            wishesCountText.textContent = `${allWishes.length}টি আন্তরিক শুভেচ্ছা পাওয়া গেছে`;
        }

        const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

        allWishes.forEach(wish => {
            const isLiked = !!likedWishes[wish.id];
            const displayLikes = (wish.likes || 0) + (isLiked && !String(wish.id).startsWith('user_wish_') ? 1 : 0);
            const card = document.createElement('div');
            card.className = 'wish-card';
            card.setAttribute('data-id', wish.id);
            if (highlightId && wish.id === highlightId) card.classList.add('just-added');

            card.innerHTML = `
                <div class="wish-card-header">
                    <div class="wish-avatar" aria-hidden="true">${esc(getInitials(wish.author))}</div>
                    <div class="wish-meta">
                        <div class="wish-author">${esc(wish.author)}</div>
                        <span class="wish-badge">${getBadgeIcon(wish.badge)}</span>
                    </div>
                </div>
                <p class="wish-text">"${esc(wish.text)}"</p>
                <div class="wish-card-footer">
                    <span class="wish-time"><i class="fa-regular fa-clock"></i> ${esc(wish.time)}</span>
                    <button type="button" class="wish-like-btn ${isLiked ? 'liked' : ''}" data-id="${esc(wish.id)}" aria-label="আশীর্বাদ জানান">
                        <i class="fa-solid fa-heart"></i>
                        <span class="like-num">${displayLikes}</span>
                    </button>
                </div>
            `;

            const likeBtn = card.querySelector('.wish-like-btn');
            if (likeBtn) {
                likeBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    let liked = {};
                    try { liked = JSON.parse(localStorage.getItem('wedding_wishes_liked') || '{}'); } catch (err) { liked = {}; }
                    const numSpan = likeBtn.querySelector('.like-num');
                    const n = parseInt(numSpan.textContent, 10) || 0;
                    if (liked[wish.id]) {
                        delete liked[wish.id];
                        likeBtn.classList.remove('liked');
                        numSpan.textContent = Math.max(0, n - 1);
                    } else {
                        liked[wish.id] = true;
                        likeBtn.classList.add('liked');
                        numSpan.textContent = n + 1;
                        showToast('আপনার ভালোবাসা পৌঁছে গেছে ❤️');
                    }
                    try { localStorage.setItem('wedding_wishes_liked', JSON.stringify(liked)); } catch (err) { /* ignore */ }
                });
            }
            wishesContainer.appendChild(card);
        });
    }

    loadWishes();

    if (wishForm) {
        wishForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const authorInput = document.getElementById('wishAuthor');
            const textInput = document.getElementById('wishText');
            const selectedBadgeEl = document.querySelector('input[name="blessingBadge"]:checked');
            if (!authorInput || !textInput || !authorInput.value.trim() || !textInput.value.trim()) return;

            const newWishId = 'user_wish_' + Date.now();
            const newWish = {
                id: newWishId,
                author: authorInput.value.trim(),
                badge: selectedBadgeEl ? selectedBadgeEl.value : 'পরিবারের সদস্য',
                text: textInput.value.trim(),
                time: 'এইমাত্র',
                likes: 1
            };

            try {
                const localWishes = JSON.parse(localStorage.getItem('wedding_wishes') || '[]');
                localWishes.unshift(newWish);
                localStorage.setItem('wedding_wishes', JSON.stringify(localWishes));
                const liked = JSON.parse(localStorage.getItem('wedding_wishes_liked') || '{}');
                liked[newWishId] = true;
                localStorage.setItem('wedding_wishes_liked', JSON.stringify(liked));
            } catch (err) {
                console.warn('Unable to persist wish to localStorage:', err);
            }

            wishForm.reset();
            closeBlessingModal();
            loadWishes(newWishId);
            showerBlessingPetals();
            showToast('আপনার শুভেচ্ছা পাঠানো হয়েছে 🌸❤️');

            const wallSection = document.getElementById('wishes');
            if (wallSection) wallSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    /* ==========================================================================
       8. BACKGROUND SHEHNAI MUSIC
       Strategy (the only one browsers allow):
         a) try normal autoplay with sound
         b) if blocked, start MUTED (always allowed), then unmute on the
            visitor's first tap / click / key press
       ========================================================================== */
    const audioBtn = document.getElementById('audio-toggle');
    const bgMusic = new Audio('assets/audio/shehnai.mp3');
    bgMusic.loop = true;
    bgMusic.preload = 'auto';

    const TARGET_VOLUME = 0.6;
    let userPaused = false;   // visitor switched the music off themselves
    let fadeTimer = null;
    let hintShown = false;

    function fadeTo(volume, duration = 1500) {
        clearInterval(fadeTimer);
        const steps = 30;
        const start = bgMusic.volume;
        let i = 0;
        fadeTimer = setInterval(() => {
            i++;
            bgMusic.volume = Math.min(1, Math.max(0, start + (volume - start) * (i / steps)));
            if (i >= steps) clearInterval(fadeTimer);
        }, duration / steps);
    }

    // Button shows "playing" only when sound is really audible
    function refreshUI() {
        if (!audioBtn) return;
        const audible = !bgMusic.paused && !bgMusic.muted;
        audioBtn.classList.toggle('playing', audible);
        audioBtn.setAttribute('aria-pressed', String(audible));
    }

    // Unmute (and start if needed) with a gentle fade-in. Must run inside a user gesture.
    function playWithSound() {
        bgMusic.muted = false;
        bgMusic.volume = 0;
        return bgMusic.play()
            .then(() => { fadeTo(TARGET_VOLUME); refreshUI(); return true; })
            .catch(() => false);
    }

    function showTapHint() {
        if (hintShown) return;
        hintShown = true;
        setTimeout(() => {
            if (bgMusic.muted || bgMusic.paused) showToast('🎶 শানাই শুনতে স্ক্রিনে একবার ট্যাপ করুন');
        }, 1200);
    }

    // First real interaction anywhere on the page -> turn the sound on
    function armUnlock() {
        const events = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
        const cleanup = () => events.forEach(ev => document.removeEventListener(ev, handler, true));

        function handler(e) {
            if (userPaused) return cleanup();
            if (audioBtn && audioBtn.contains(e.target)) return cleanup(); // button has its own handler
            playWithSound().then(ok => { if (ok) cleanup(); });
        }

        events.forEach(ev => document.addEventListener(ev, handler, true));
        showTapHint();
    }

    function tryAutoplay() {
        // a) with sound (works if the browser/site allows it)
        bgMusic.muted = false;
        bgMusic.volume = 0;
        bgMusic.play()
            .then(() => { fadeTo(TARGET_VOLUME); refreshUI(); })
            .catch(() => {
                // b) blocked -> start silently, unmute on first interaction
                bgMusic.muted = true;
                bgMusic.volume = TARGET_VOLUME;
                bgMusic.play().catch(() => { /* still blocked: first interaction will start it */ });
                armUnlock();
            });
    }

    // Music button: play with sound / pause
    if (audioBtn) {
        audioBtn.addEventListener('click', () => {
            const audible = !bgMusic.paused && !bgMusic.muted;
            if (audible) {
                userPaused = true;
                bgMusic.pause();
                showToast('সুর বন্ধ করা হয়েছে');
            } else {
                userPaused = false;
                playWithSound().then(ok => showToast(ok ? 'শানাই বাজছে 🎶' : 'অডিও চালানো যায়নি'));
            }
        });
    }

    ['play', 'pause', 'volumechange'].forEach(ev => bgMusic.addEventListener(ev, refreshUI));

    // Helpful message if the file path is wrong
    bgMusic.addEventListener('error', () => {
        console.error('Audio failed to load: assets/audio/shehnai.mp3 (check the file name/path)');
        showToast('অডিও ফাইল পাওয়া যায়নি');
    });

    // Pause when the tab is hidden, resume when it returns (unless the visitor turned it off)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (!bgMusic.paused) {
                bgMusic.pause();
                bgMusic.dataset.resume = '1';
            }
        } else if (bgMusic.dataset.resume === '1' && !userPaused) {
            bgMusic.dataset.resume = '';
            bgMusic.play().catch(() => {});
        }
    });

    tryAutoplay();

    /* ==========================================================================
       9. SHARING LINKS
       ========================================================================== */
    const shareWhatsapp = document.getElementById('share-whatsapp');
    const shareCopy = document.getElementById('share-copy');
    const shareEmail = document.getElementById('share-email');

    if (shareWhatsapp) {
        shareWhatsapp.addEventListener('click', () => {
            const text = encodeURIComponent(`${WEDDING.title} — আপনার সাদর আমন্ত্রণ! বিস্তারিত ও উপস্থিতি জানাতে: ` + window.location.href);
            window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
        });
    }
    if (shareCopy) {
        shareCopy.addEventListener('click', () => {
            navigator.clipboard.writeText(window.location.href).then(() => {
                showToast('লিংক কপি হয়েছে!');
            });
        });
    }
    if (shareEmail) {
        shareEmail.addEventListener('click', () => {
            const subject = encodeURIComponent('বিবাহের আমন্ত্রণ: চন্দ্র ও স্নেহা');
            const body = encodeURIComponent('আমাদের শুভ বিবাহে আপনাকে সাদর আমন্ত্রণ।\n\nবিস্তারিত ও উপস্থিতি জানাতে: ' + window.location.href);
            window.location.href = `mailto:?subject=${subject}&body=${body}`;
        });
    }

    /* ==========================================================================
       10. VENUE ADDRESS COPY
       ========================================================================== */
    const copyVenueBtn = document.getElementById('copy-venue-address');
    if (copyVenueBtn) {
        copyVenueBtn.addEventListener('click', () => {
            const venueAddress = `${WEDDING.venueName}, ${WEDDING.address}`;
            navigator.clipboard.writeText(venueAddress).then(() => {
                const copyText = copyVenueBtn.querySelector('.copy-text');
                const copyIcon = copyVenueBtn.querySelector('i');
                if (copyText) copyText.textContent = 'কপি হয়েছে!';
                if (copyIcon) copyIcon.className = 'fa-solid fa-check';
                copyVenueBtn.classList.add('copied');
                showToast('ঠিকানা কপি হয়েছে!');
                setTimeout(() => {
                    if (copyText) copyText.textContent = 'কপি';
                    if (copyIcon) copyIcon.className = 'fa-regular fa-copy';
                    copyVenueBtn.classList.remove('copied');
                }, 2500);
            }).catch(() => showToast(venueAddress));
        });
    }

    /* ==========================================================================
       11. HERO FLOWER RAIN (marigold, rose, jasmine, lotus, tuberose + sparkles)
       ========================================================================== */
    const petalsCanvas = document.getElementById('hero-petals-canvas');
    if (petalsCanvas && petalsCanvas.parentElement && !prefersReducedMotion) {
        const ctx = petalsCanvas.getContext('2d');
        const sprites = getFlowerSprites();
        let width = 0;
        let height = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = petalsCanvas.parentElement.offsetWidth;
            height = petalsCanvas.parentElement.offsetHeight;
            petalsCanvas.width = width * dpr;
            petalsCanvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        const isMobile = window.innerWidth < 768;
        const flowerCount = isMobile ? 16 : 30;
        const sparkleCount = isMobile ? 8 : 16;
        const particles = [];

        function makeFlower(initial) {
            const depth = Math.random(); // 0 = far (small, slow), 1 = near (big, fast)
            return {
                kind: 'flower',
                sprite: pickSprite(sprites),
                x: Math.random() * width,
                y: initial ? Math.random() * height : -60 - Math.random() * 120,
                size: 20 + depth * 26,
                speedY: 0.45 + depth * 0.95,
                sway: 0.4 + Math.random() * 0.9,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.008 + Math.random() * 0.014,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.02,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 0.01 + Math.random() * 0.02,
                alpha: 0.6 + depth * 0.4
            };
        }

        function makeSparkle(initial) {
            return {
                kind: 'sparkle',
                x: Math.random() * width,
                y: initial ? Math.random() * height : -20,
                size: Math.random() * 2.4 + 1.2,
                speedY: Math.random() * 0.6 + 0.25,
                phase: Math.random() * Math.PI * 2,
                alpha: Math.random() * 0.5 + 0.4
            };
        }

        for (let i = 0; i < flowerCount; i++) particles.push(makeFlower(true));
        for (let i = 0; i < sparkleCount; i++) particles.push(makeSparkle(true));

        let isHeroVisible = true;
        const heroSection = document.getElementById('hero');
        if ('IntersectionObserver' in window && heroSection) {
            new IntersectionObserver((entries) => {
                isHeroVisible = entries[0].isIntersecting;
            }, { threshold: 0.05 }).observe(heroSection);
        }

        let wind = 0;
        function animateFlowers() {
            if (isHeroVisible) {
                ctx.clearRect(0, 0, width, height);
                wind += 0.006;
                const gust = Math.sin(wind) * 0.35;

                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    p.phase += p.phaseSpeed || 0.03;
                    p.y += p.speedY;

                    if (p.kind === 'flower') {
                        p.x += Math.sin(p.phase) * p.sway + gust;
                        p.rot += p.rotSpeed;
                        p.flip += p.flipSpeed;
                        if (p.y > height + 60) Object.assign(p, makeFlower(false));
                        if (p.x > width + 60) p.x = -40;
                        if (p.x < -60) p.x = width + 40;

                        ctx.save();
                        ctx.globalAlpha = p.alpha;
                        ctx.translate(p.x, p.y);
                        ctx.rotate(p.rot);
                        ctx.scale(0.55 + 0.45 * Math.abs(Math.cos(p.flip)), 1);
                        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
                        ctx.restore();
                    } else {
                        p.x += Math.sin(p.phase) * 0.4;
                        if (p.y > height + 10) Object.assign(p, makeSparkle(false));
                        const twinkle = 0.5 + 0.5 * Math.sin(p.phase * 3);
                        ctx.save();
                        ctx.globalAlpha = p.alpha * twinkle;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                        ctx.fillStyle = '#FFD700';
                        ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
                        ctx.shadowBlur = 8;
                        ctx.fill();
                        ctx.restore();
                    }
                }
            }
            requestAnimationFrame(animateFlowers);
        }
        animateFlowers();
    }

    /* ==========================================================================
       12. SAVE THE DATE (GOOGLE CALENDAR + .ICS)
       ========================================================================== */
    const calendarDetails =
        `${WEDDING.title}\n\n` +
        `গাত্রহরিদ্রা: সকাল ১০.৪৩ – ১২.৫৬ (২৮ জানুয়ারি)\n` +
        `প্রীতিভোজ: রাত্রি ৮ ঘটিকায়\n` +
        `বিবাহ লগ্ন: রাত্রি ০১.২৮ – ০৫.২৮\n` +
        `বিবাহ বাসর: ${WEDDING.venueName}, ${WEDDING.address}`;

    const googleCalUrl =
        'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        `&text=${encodeURIComponent(WEDDING.title)}` +
        `&dates=${WEDDING.lagnaStartUTC}/${WEDDING.lagnaEndUTC}` +
        `&details=${encodeURIComponent(calendarDetails)}` +
        `&location=${encodeURIComponent(WEDDING.venueName + ', ' + WEDDING.address)}`;

    function downloadIcs() {
        const escIcs = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
        const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
        const icsData = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Chandra & Sneha Wedding//BN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            'UID:chandra-sneha-wedding-20270128@wedding.local',
            `DTSTAMP:${stamp}`,
            `DTSTART:${WEDDING.lagnaStartUTC}`,
            `DTEND:${WEDDING.lagnaEndUTC}`,
            `SUMMARY:${escIcs(WEDDING.title)}`,
            `DESCRIPTION:${escIcs(calendarDetails)}`,
            `LOCATION:${escIcs(WEDDING.venueName + ', ' + WEDDING.address)}`,
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'Chandra_and_Sneha_Wedding.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        showToast('ক্যালেন্ডারে সংরক্ষণের ফাইল ডাউনলোড হয়েছে 📅');
    }

    const countdownCalToggle = document.getElementById('countdown-cal-toggle');
    const countdownCalDropdown = document.getElementById('countdown-cal-dropdown');
    const countdownCalGoogle = document.getElementById('countdown-cal-google');
    const countdownCalIcs = document.getElementById('countdown-cal-ics');

    if (countdownCalToggle && countdownCalDropdown) {
        countdownCalToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = countdownCalDropdown.classList.toggle('active');
            countdownCalToggle.setAttribute('aria-expanded', String(isOpen));
        });
        document.addEventListener('click', (e) => {
            if (!countdownCalDropdown.contains(e.target)) {
                countdownCalDropdown.classList.remove('active');
                countdownCalToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }
    if (countdownCalGoogle) countdownCalGoogle.href = googleCalUrl;
    if (countdownCalIcs) {
        countdownCalIcs.addEventListener('click', (e) => {
            e.preventDefault();
            downloadIcs();
            if (countdownCalDropdown) countdownCalDropdown.classList.remove('active');
        });
    }

    /* ==========================================================================
       13. HERO CARD SUBTLE 3D TILT (DESKTOP)
       ========================================================================== */
    const heroCard = document.getElementById('hero-card');
    if (heroCard && window.matchMedia('(min-width: 992px)').matches) {
        heroCard.addEventListener('mousemove', (e) => {
            const rect = heroCard.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            const tiltX = (y / (rect.height / 2)) * -2.5;
            const tiltY = (x / (rect.width / 2)) * 2.5;
            heroCard.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
        });
        heroCard.addEventListener('mouseleave', () => {
            heroCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
    }

    /* ==========================================================================
       14. BACK TO TOP
       ========================================================================== */
    const backToTopBtn = document.getElementById('back-to-top');

    const updateBackToTopVisibility = () => {
        if (!backToTopBtn) return;
        const mainSections = document.querySelectorAll('main > section');
        let threshold = 600;
        if (mainSections.length >= 3) {
            threshold = mainSections[2].offsetTop - 120;
        } else if (mainSections.length >= 2) {
            threshold = mainSections[1].offsetTop + mainSections[1].offsetHeight - 120;
        }
        backToTopBtn.classList.toggle('visible', window.scrollY >= threshold);
    };

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
        window.addEventListener('resize', updateBackToTopVisibility, { passive: true });
        updateBackToTopVisibility();
    }
});