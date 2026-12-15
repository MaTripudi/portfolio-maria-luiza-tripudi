document.addEventListener('DOMContentLoaded', () => {
    // 1. Efeito de digitação (Typed.js)
    if (typeof Typed !== 'undefined' && document.querySelector('.multiText')) {
        new Typed('.multiText', {
            strings: ['Dev Web', 'Eng. Computação', 'Programadora', 'Robótica', 'Hardware & IoT'],
            typeSpeed: 100,
            backSpeed: 80,
            loop: true,
            backDelay: 1500
        });
    }

    // 2. Filtro de Projetos (suporta múltiplas categorias + animação a cada clique)
    const filterButtons = document.querySelectorAll('#projetos .filter-btn');
    const projectCards = document.querySelectorAll('#projetos .projects-grid .project-card');

    function animateProjectCards(visibleCards) {
        visibleCards.forEach((card, index) => {
            card.classList.remove('is-entering');
            card.style.animationDelay = '0ms';

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    card.style.animationDelay = `${Math.min(index * 35, 240)}ms`;
                    card.classList.add('is-entering');
                });
            });
        });
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = (btn.getAttribute('data-filter') || 'all').toLowerCase().trim();
            const visibleCards = [];

            projectCards.forEach((card) => {
                const categories = (card.getAttribute('data-category') || '')
                    .toLowerCase()
                    .trim()
                    .split(/\s+/);

                const show =
                    filter === 'all' ||
                    filter === 'todos' ||
                    categories.includes(filter);

                card.classList.toggle('is-hidden', !show);
                card.style.display = show ? '' : 'none';

                if (show) {
                    visibleCards.push(card);
                }
            });

            animateProjectCards(visibleCards);
        });
    });

    // 3. Visualizador e Modal de Certificados
    const certCards = document.querySelectorAll('.cert-viewer-card');
    const certModal = document.getElementById('certModal');
    const certModalImg = document.getElementById('certModalImg');
    const closeCertModal = document.getElementById('closeCertModal');
    const modalPrevPage = document.getElementById('modalPrevPage');
    const modalNextPage = document.getElementById('modalNextPage');

    let activeCard = null;

    function syncModalWithCard(card) {
        if (!certModal || !certModalImg || !card) return;

        const pages = JSON.parse(card.getAttribute('data-pages') || '[]');
        const index = Number(card.getAttribute('data-index') || 0);
        certModalImg.src = pages[index] || '';

        const hasMultiple = pages.length > 1;
        if (modalPrevPage) modalPrevPage.classList.toggle('is-hidden', !hasMultiple);
        if (modalNextPage) modalNextPage.classList.toggle('is-hidden', !hasMultiple);
    }

    function renderCardPage(card) {
        const pages = JSON.parse(card.getAttribute('data-pages') || '[]');
        let index = Number(card.getAttribute('data-index') || 0);
        if (!pages.length) return;

        index = Math.max(0, Math.min(index, pages.length - 1));
        card.setAttribute('data-index', String(index));

        const img = card.querySelector('.cert-page-img');
        if (img) img.src = pages[index];

        const prevBtn = card.querySelector('.cert-prev');
        const nextBtn = card.querySelector('.cert-next');
        const hasMultiple = pages.length > 1;

        if (prevBtn) prevBtn.style.display = hasMultiple ? 'inline-flex' : 'none';
        if (nextBtn) nextBtn.style.display = hasMultiple ? 'inline-flex' : 'none';

        if (activeCard === card && certModal && certModal.classList.contains('is-open')) {
            syncModalWithCard(card);
        }
    }

    certCards.forEach((card) => {
        renderCardPage(card);

        const prevBtn = card.querySelector('.cert-prev');
        const nextBtn = card.querySelector('.cert-next');
        const expandBtn = card.querySelector('.cert-expand-btn');

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pages = JSON.parse(card.getAttribute('data-pages') || '[]');
                if (!pages.length) return;
                let idx = Number(card.getAttribute('data-index') || 0);
                idx = (idx - 1 + pages.length) % pages.length;
                card.setAttribute('data-index', String(idx));
                renderCardPage(card);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pages = JSON.parse(card.getAttribute('data-pages') || '[]');
                if (!pages.length) return;
                let idx = Number(card.getAttribute('data-index') || 0);
                idx = (idx + 1) % pages.length;
                card.setAttribute('data-index', String(idx));
                renderCardPage(card);
            });
        }

        if (expandBtn && certModal) {
            expandBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                activeCard = card;
                syncModalWithCard(card);
                certModal.classList.add('is-open');
                certModal.setAttribute('aria-hidden', 'false');
            });
        }
    });

    if (modalPrevPage) {
        modalPrevPage.addEventListener('click', () => {
            if (!activeCard) return;
            const pages = JSON.parse(activeCard.getAttribute('data-pages') || '[]');
            if (!pages.length) return;
            let idx = Number(activeCard.getAttribute('data-index') || 0);
            idx = (idx - 1 + pages.length) % pages.length;
            activeCard.setAttribute('data-index', String(idx));
            renderCardPage(activeCard);
        });
    }

    if (modalNextPage) {
        modalNextPage.addEventListener('click', () => {
            if (!activeCard) return;
            const pages = JSON.parse(activeCard.getAttribute('data-pages') || '[]');
            if (!pages.length) return;
            let idx = Number(activeCard.getAttribute('data-index') || 0);
            idx = (idx + 1) % pages.length;
            activeCard.setAttribute('data-index', String(idx));
            renderCardPage(activeCard);
        });
    }

    function fecharModalCert() {
        if (!certModal || !certModalImg) return;
        certModal.classList.remove('is-open');
        certModal.setAttribute('aria-hidden', 'true');
        certModalImg.src = '';
        activeCard = null;
    }

    if (closeCertModal) {
        closeCertModal.addEventListener('click', fecharModalCert);
    }

    if (certModal) {
        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) {
                fecharModalCert();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && certModal && certModal.classList.contains('is-open')) {
            fecharModalCert();
        }
    });

    // 4. Sombra sutil na nav + botão Voltar ao topo
    const mainNav = document.querySelector('nav');
    const backToTopBtn = document.getElementById('backToTopBtn');

    function updateScrollUI() {
        const y = window.scrollY;
        if (mainNav) mainNav.classList.toggle('scrolled', y > 8);
        if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 400);
    }

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 5. Destaca o link da navbar correspondente à seção atual sem travar no rodapé
    const navLinks = document.querySelectorAll('.navItems a');
    const sections = Array.from(document.querySelectorAll('#home, #sobre, #projetos, #certificacoes, #contato'));

    function setActiveNav(id) {
        navLinks.forEach((link) => {
            const isCurrent = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isCurrent);
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const href = link.getAttribute('href') || '';
            if (href.startsWith('#')) {
                setActiveNav(href.slice(1));
            }
        });
    });

    function updateActiveSectionOnScroll() {
        if (!sections.length) return;

        const navOffset = 110;
        const scrollPos = window.scrollY + navOffset;
        const distanceFromBottom = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);

        if (distanceFromBottom <= 24) {
            setActiveNav('contato');
            return;
        }

        let currentSectionId = sections[0].id;
        for (const section of sections) {
            if (section.offsetTop <= scrollPos) {
                currentSectionId = section.id;
            }
        }

        setActiveNav(currentSectionId);
    }

    function handleScroll() {
        updateScrollUI();
        updateActiveSectionOnScroll();
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', () => {
        const hashId = window.location.hash.replace('#', '');
        if (hashId) setActiveNav(hashId);
    });

    handleScroll();
});