/* ============================================
   FILM: clips play only while on screen, and the photo viewer.
   Loaded by the homepage (Film tab) and /film/.
   ============================================ */

(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clips = document.querySelectorAll('video[data-inview]');

    // A clip inside a hidden tab never intersects, so opening the tab starts it.
    const seen = new IntersectionObserver(entries => {
        entries.forEach(({ target: v, isIntersecting }) => {
            if (isIntersecting && !still && !v.dataset.held) v.play().catch(() => {});
            else v.pause();
        });
    }, { threshold: 0.35 });

    clips.forEach(v => {
        v.muted = true;
        seen.observe(v);
        if (v.closest('a')) return;

        v.addEventListener('click', () => {
            if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); }
            else { v.dataset.held = '1'; v.pause(); }
        });
    });

    const shots = [...document.querySelectorAll('.photo-wall a')];
    if (!shots.length) return;

    const box = document.createElement('div');
    box.className = 'viewer';
    box.hidden = true;
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>' +
        '<button class="viewer-close" aria-label="Close">&times;</button>';
    document.body.appendChild(box);
    const img = box.querySelector('img');
    const cap = box.querySelector('figcaption');
    let at = 0;

    const show = i => {
        at = (i + shots.length) % shots.length;
        const a = shots[at];
        img.src = a.getAttribute('href');
        img.alt = a.querySelector('img').alt;
        cap.textContent = a.dataset.caption || '';
    };
    const close = () => { box.hidden = true; document.body.style.overflow = ''; };

    shots.forEach((a, i) => a.addEventListener('click', e => {
        e.preventDefault();
        show(i);
        box.hidden = false;
        document.body.style.overflow = 'hidden';
    }));
    box.addEventListener('click', e => { if (e.target !== img) close(); });
    document.addEventListener('keydown', e => {
        if (box.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowRight') show(at + 1);
        if (e.key === 'ArrowLeft') show(at - 1);
    });
})();
