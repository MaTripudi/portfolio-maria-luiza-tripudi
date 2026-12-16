document.addEventListener('DOMContentLoaded', () => {
    // 1. Apresentação inicial: efeito de digitação
    if (typeof Typed !== 'undefined' && document.querySelector('.multiText')) {
        new Typed('.multiText', {
            strings: ['Dev Web', 'Eng. Computação', 'Programadora', 'Robótica', 'Hardware & IoT'],
            typeSpeed: 100,
            backSpeed: 80,
            loop: true,
            backDelay: 1500
        });
    }

    // 2. Projetos: filtros por categoria e animação de entrada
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
            filterButtons.forEach((button) => {
                const isActive = button === btn;
                button.classList.toggle('active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            });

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

    // 3. Certificações: navegação entre páginas e modal ampliado
    const certCards = document.querySelectorAll('.cert-viewer-card');
    const certModal = document.getElementById('certModal');
    const certModalImg = document.getElementById('certModalImg');
    const closeCertModal = document.getElementById('closeCertModal');
    const modalPrevPage = document.getElementById('modalPrevPage');
    const modalNextPage = document.getElementById('modalNextPage');

    let activeCard = null;
    let modalTrigger = null;

    // Lê as páginas com segurança para evitar que um atributo inválido interrompa o script.
    function getCardPages(card) {
        try {
            const pages = JSON.parse(card.getAttribute('data-pages') || '[]');
            return Array.isArray(pages) ? pages.filter((page) => typeof page === 'string') : [];
        } catch (error) {
            console.warn('Não foi possível interpretar as páginas deste certificado.', error);
            return [];
        }
    }

    function syncModalWithCard(card) {
        if (!certModal || !certModalImg || !card) return;

        const pages = getCardPages(card);
        const index = Number(card.getAttribute('data-index') || 0);
        certModalImg.src = pages[index] || '';

        const hasMultiple = pages.length > 1;
        if (modalPrevPage) modalPrevPage.classList.toggle('is-hidden', !hasMultiple);
        if (modalNextPage) modalNextPage.classList.toggle('is-hidden', !hasMultiple);
    }

    function renderCardPage(card) {
        const pages = getCardPages(card);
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
                const pages = getCardPages(card);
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
                const pages = getCardPages(card);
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
                modalTrigger = expandBtn;
                expandBtn.setAttribute('aria-expanded', 'true');
                syncModalWithCard(card);
                certModal.classList.add('is-open');
                certModal.setAttribute('aria-hidden', 'false');
                if (closeCertModal) closeCertModal.focus();
            });
        }
    });

    if (modalPrevPage) {
        modalPrevPage.addEventListener('click', () => {
            if (!activeCard) return;
            const pages = getCardPages(activeCard);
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
            const pages = getCardPages(activeCard);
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

        if (modalTrigger) {
            modalTrigger.setAttribute('aria-expanded', 'false');
            modalTrigger.focus();
            modalTrigger = null;
        }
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

    // 4. Navegação: sombra da barra e botão de voltar ao topo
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

    // 5. Acessibilidade da navegação: destaca a seção atual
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

const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const projectCount = document.getElementById('project-count');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        // Atualiza botão ativo
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });

        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true');

        // Filtra os projetos
        let visibleCount = 0;

        projectCards.forEach(card => {
            const categories = card.dataset.category.split(' ');

            const shouldShow =
                filter === 'all' || categories.includes(filter);

            card.style.display = shouldShow ? '' : 'none';

            if (shouldShow) {
                visibleCount++;
            }
        });

        // Atualiza contador
        projectCount.textContent = visibleCount;
    });
});