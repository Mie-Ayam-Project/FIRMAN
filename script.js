/* ==========================================================================
   01. DOM HELPERS, SCROLL CONFIG & GLOBAL NAVBAR STATE
   ========================================================================== */

const $ = (el) => document.querySelector(el);
const $$ = (el) => document.querySelectorAll(el);

const ENABLE_MOMENTUM_SCROLL = true;

const mobileQuery = window.matchMedia("(max-width: 768px)");

function isMobileView() {
    return mobileQuery.matches;
}

function usesMomentumScroll() {
    return ENABLE_MOMENTUM_SCROLL && !isMobileView();
}

if (!ENABLE_MOMENTUM_SCROLL) {
    document.documentElement.classList.add("no-momentum-scroll");
}

const content = $(".content");
const navbar = $("#navbar");

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("scroll", () => {
    if (scroller) {
        scroller.syncPosition(window.scrollY);
    } else {
        updateGlobalNavbar(window.scrollY);
    }
}, { passive: true });

let isNavbarScrolled = null;

function updateGlobalNavbar(y) {
    if (!navbar) return;
    if (y > 35 && isNavbarScrolled !== true) {
        isNavbarScrolled = true;
        navbar.classList.add("nav-blur", "scrolled");
    } else if (y < 15 && isNavbarScrolled !== false) {
        isNavbarScrolled = false;
        navbar.classList.remove("nav-blur", "scrolled");
    }
}

/* ==========================================================================
   02. SMOOTH SCROLLER (MOMENTUM SCROLL DESKTOP)
   ========================================================================== */

class SmoothScroller {
    constructor() {
        this.content = $(".content");
        this.navbar = $("#navbar");
        this.currentY = window.scrollY;
        this.targetY = this.currentY;
        this.lastAppliedY = this.currentY;
        this.maxScroll = 0;
        this.decay = 8.5;
        this.lastTime = null;
        this.rafId = null;
        this.boundsRafId = null;
        this.ignoreSyncUntil = 0;
        this.scrollListeners = new Set();
        this.resizeObserver = null;
        this.tick = (now) => this.update(now);

        if (!this.content) return;
        this.init();
    }

    init() {
        this.updateBounds(false);
        this.currentY = Math.min(this.currentY, this.maxScroll);
        this.targetY = this.currentY;
        this.applyScroll(this.currentY, true);
        this.updateNavbar(this.currentY);

        window.addEventListener("resize", () => this.scheduleBoundsUpdate(true), { passive: true });

        if (window.ResizeObserver && this.content) {
            this.resizeObserver = new ResizeObserver(() => {
                this.scheduleBoundsUpdate(true);
            });
            this.resizeObserver.observe(this.content);
        }

        window.addEventListener("load", () => {
            this.updateBounds(false);
            this.checkInitialHash();
        }, { passive: true });

        window.addEventListener("hashchange", () => {
            this.checkInitialHash();
        });

        window.addEventListener("wheel", (e) => this.onWheel(e), { passive: false });
        window.addEventListener("keydown", (e) => this.onKeyDown(e));

        this.bindAnchorLinks();
        this.checkInitialHash();
    }

    scheduleBoundsUpdate(clamp = true) {
        if (this.boundsRafId !== null) return;
        this.boundsRafId = requestAnimationFrame(() => {
            this.boundsRafId = null;
            this.updateBounds(clamp);
        });
    }

    checkInitialHash() {
        const hash = window.location.hash;
        if (!hash || hash === "#") return;

        const run = () => {
            if (!usesMomentumScroll()) return;
            this.updateBounds(false);

            const targetEl = document.querySelector(hash);
            if (!targetEl) return;

            const navbarHeight = this.navbar ? this.navbar.offsetHeight : 0;
            const targetPos = Math.max(0, Math.min(
                Math.round(targetEl.getBoundingClientRect().top + window.scrollY - navbarHeight),
                this.maxScroll
            ));

            this.currentY = targetPos;
            this.targetY = targetPos;
            this.applyScroll(targetPos, true);
            this.updateNavbar(targetPos);
        };

        run();
        requestAnimationFrame(run);
        setTimeout(run, 150);
        setTimeout(run, 400);
    }

    updateBounds(clamp = true) {
        if (!this.content || !usesMomentumScroll()) return;
        const totalHeight = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight,
        );
        this.maxScroll = Math.max(0, totalHeight - window.innerHeight);
        if (clamp) this.clampTarget();
    }

    clampTarget() {
        if (!usesMomentumScroll()) return;
        const previousCurrentY = this.currentY;
        const previousTargetY = this.targetY;
        this.targetY = Math.max(0, Math.min(this.targetY, this.maxScroll));
        this.currentY = Math.max(0, Math.min(this.currentY, this.maxScroll));
        if (
            this.currentY !== previousCurrentY ||
            this.targetY !== previousTargetY ||
            Math.abs(this.targetY - this.currentY) >= 0.2
        ) {
            this.requestTick();
        }
    }

    syncPosition(y) {
        if (this.rafId !== null || performance.now() < this.ignoreSyncUntil) return;
        if (Math.abs(y - this.lastAppliedY) < 1) return;
        this.currentY = y;
        this.targetY = y;
        this.lastAppliedY = y;
        this.updateNavbar(y);
        this.scrollListeners.forEach((fn) => fn(y));
    }

    stop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.lastTime = null;
        this.currentY = window.scrollY;
        this.targetY = this.currentY;
        this.lastAppliedY = this.currentY;
    }

    onWheel(e) {
        if (!usesMomentumScroll() || e.ctrlKey) return;
        if (e.target && e.target.closest(".galeri-modal.is-open, .mobile-nav-menu.is-open, dialog[open]")) {
            return;
        }

        e.preventDefault();

        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 35;
        else if (e.deltaMode === 2) delta *= window.innerHeight;

        this.targetY += delta * 0.95;
        this.clampTarget();
    }

    onKeyDown(e) {
        if (!usesMomentumScroll()) return;
        const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
        if (["input", "textarea", "select"].includes(activeTag)) return;

        let delta = 0;
        switch (e.key) {
            case "ArrowDown":
                delta = 80;
                break;
            case "ArrowUp":
                delta = -80;
                break;
            case "PageDown":
            case " ":
                delta = window.innerHeight * 0.85;
                break;
            case "PageUp":
                delta = -window.innerHeight * 0.85;
                break;
            case "Home":
                this.scrollTo(0);
                return;
            case "End":
                this.scrollTo(this.maxScroll);
                return;
            default:
                return;
        }

        e.preventDefault();
        this.targetY += delta;
        this.clampTarget();
    }

    scrollTo(target, immediate = false) {
        if (!usesMomentumScroll()) {
            window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
            return;
        }
        this.targetY = Math.max(0, Math.min(target, this.maxScroll));
        if (immediate) {
            this.currentY = this.targetY;
            this.applyScroll(this.currentY, true);
            this.updateNavbar(this.currentY);
        } else {
            this.requestTick();
        }
    }

    scrollToElement(element) {
        if (!element) return;
        if (!usesMomentumScroll()) {
            const navbarEl = $("#navbar");
            const navH = navbarEl ? navbarEl.offsetHeight : 0;
            const topPos = element.getBoundingClientRect().top + window.scrollY - navH;
            window.scrollTo({
                top: Math.max(0, topPos),
                behavior: "smooth"
            });
            return;
        }
        this.updateBounds();
        const navbarHeight = this.navbar ? this.navbar.offsetHeight : 0;
        const targetPos = Math.max(0, Math.min(
            Math.round(element.getBoundingClientRect().top + window.scrollY - navbarHeight),
            this.maxScroll
        ));
        this.scrollTo(targetPos);
    }

    bindAnchorLinks() {
        document.addEventListener("click", (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;
            const hash = link.getAttribute("href");
            if (!hash || hash === "#") return;

            const targetEl = document.querySelector(hash);
            if (targetEl) {
                e.preventDefault();
                if (!usesMomentumScroll()) {
                    const navbarEl = $("#navbar");
                    const navH = navbarEl ? navbarEl.offsetHeight : 0;
                    const topPos = targetEl.getBoundingClientRect().top + window.scrollY - navH;
                    window.scrollTo({
                        top: Math.max(0, topPos),
                        behavior: "smooth"
                    });
                } else {
                    this.scrollToElement(targetEl);
                }
                if (history.pushState) {
                    history.pushState(null, null, hash);
                }
            }
        });
    }

    onScroll(fn) {
        this.scrollListeners.add(fn);
    }

    requestTick() {
        if (this.rafId === null) {
            this.rafId = requestAnimationFrame(this.tick);
        }
    }

    update(now = performance.now()) {
        this.rafId = null;

        const rawDt = this.lastTime === null ? 1 / 60 : (now - this.lastTime) / 1000;
        const dt = Math.max(0.001, Math.min(rawDt, 0.05));
        this.lastTime = now;

        const diff = this.targetY - this.currentY;

        if (Math.abs(diff) < 0.2) {
            this.currentY = this.targetY;
        } else {
            const factor = 1 - Math.exp(-this.decay * dt);
            this.currentY += diff * factor;
        }

        const moved = this.applyScroll(this.currentY);
        if (moved) {
            this.updateNavbar(this.currentY);
            this.scrollListeners.forEach((fn) => fn(this.currentY));
        }

        if (this.currentY !== this.targetY) {
            this.rafId = requestAnimationFrame(this.tick);
        } else {
            this.lastTime = null;
        }
    }

    applyScroll(y, force = false) {
        const dpr = window.devicePixelRatio || 1;
        const nextY = Math.round(y * dpr) / dpr;
        if (!force && Math.abs(nextY - this.lastAppliedY) < (0.5 / dpr)) return false;
        this.lastAppliedY = nextY;
        this.ignoreSyncUntil = performance.now() + 80;
        window.scrollTo(0, nextY);
        return true;
    }

    updateNavbar(y) {
        updateGlobalNavbar(y);
    }
}

// Native scroll on mobile; eased momentum scroll on desktop
let scroller = null;

function syncScrollMode() {
    if (!usesMomentumScroll()) {
        if (scroller) scroller.stop();
    } else {
        if (!scroller && content) {
            scroller = new SmoothScroller();
        } else if (scroller) {
            scroller.updateBounds(true);
        }
    }
}

// Inisialisasi awal
syncScrollMode();

// Tangani perubahan viewport (misal resize browser / rotasi device)
mobileQuery.addEventListener("change", () => {
    syncScrollMode();
});

// Mobile hash on-load handling
const checkMobileHashOnLoad = () => {
    if (usesMomentumScroll()) return;
    const hash = window.location.hash;
    if (!hash || hash === "#") return;
    const targetEl = document.querySelector(hash);
    if (targetEl) {
        const navbarEl = $("#navbar");
        const navH = navbarEl ? navbarEl.offsetHeight : 0;
        const topPos = targetEl.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({
            top: Math.max(0, topPos),
            behavior: "smooth"
        });
    }
};

if (!usesMomentumScroll()) {
    checkMobileHashOnLoad();
}
window.addEventListener("load", checkMobileHashOnLoad, { passive: true });
window.addEventListener("hashchange", checkMobileHashOnLoad, { passive: true });

function updateScrollBounds() {
    if (scroller && usesMomentumScroll()) scroller.updateBounds();
}

/* ==========================================================================
   03. MOBILE NAVBAR MENU TOGGLE
   ========================================================================== */

function initMobileNavbar() {
    const toggleBtn = $("#navToggleBtn");
    const closeBtn = $("#mobileNavCloseBtn");
    const menu = $("#mobileNavMenu");
    const backdrop = $("#mobileNavBackdrop");

    if (!toggleBtn || !menu || !backdrop) return;

    function openMenu() {
        toggleBtn.classList.add("is-active");
        toggleBtn.setAttribute("aria-expanded", "true");
        menu.classList.add("is-open");
        backdrop.classList.add("is-open");
        document.body.style.overflowY = "hidden";
    }

    function closeMenu() {
        toggleBtn.classList.remove("is-active");
        toggleBtn.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        backdrop.classList.remove("is-open");
        document.body.style.overflowY = "";
    }

    toggleBtn.addEventListener("click", () => {
        const isOpen = menu.classList.contains("is-open");
        if (isOpen) closeMenu();
        else openMenu();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);

    const mobileLinks = menu.querySelectorAll(".mobile-nav-link, .mobile-nav-sublink, .mobile-nav-cta");
    mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    // Mobile nav accordion toggle
    const dropdownToggles = menu.querySelectorAll(".mobile-nav-dropdown-toggle");
    dropdownToggles.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const parent = btn.closest(".mobile-nav-item-dropdown");
            if (parent) {
                const isOpen = parent.classList.contains("is-open");
                parent.classList.toggle("is-open", !isOpen);
                btn.setAttribute("aria-expanded", !isOpen ? "true" : "false");
            }
        });
    });

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("is-open")) {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth >= 768 && menu.classList.contains("is-open")) {
            closeMenu();
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMobileNavbar);
} else {
    initMobileNavbar();
}

/* ==========================================================================
   04. SLIDER BUTTON INTERACTION (.btn-slider)
   ========================================================================== */

function setupSliderButton(btn) {
    // Jangan override slider custom di dalam dialog atau checkout preorder
    if (btn.closest("dialog") || btn.closest(".checkout") || btn.hasAttribute("data-custom-slider")) {
        return;
    }

    const thumb = btn.querySelector(".circle");
    const text = btn.querySelector(".btn-slider-text");

    if (!thumb) return;

    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    let maxSlide = 0;
    let wasDragged = false;

    function updateMetrics() {
        const btnWidth = btn.offsetWidth;
        const thumbWidth = thumb.offsetWidth || 48;
        maxSlide = Math.max(0, btnWidth - thumbWidth - 12);
        btn.style.setProperty("--slide-distance", `${maxSlide}px`);
    }

    updateMetrics();
    window.addEventListener("resize", updateMetrics);
    window.addEventListener("load", updateMetrics);

    function startDrag(clientX) {
        if (btn.classList.contains("active")) return;
        isDragging = true;
        wasDragged = false;
        startX = clientX;
        currentX = clientX;
        thumb.style.transition = "none";
        if (text) text.style.transition = "none";
    }

    function moveDrag(clientX) {
        if (!isDragging) return;
        currentX = clientX;
        const delta = currentX - startX;
        if (Math.abs(delta) > 5) {
            wasDragged = true;
        }
        const clampedDelta = Math.max(0, Math.min(delta, maxSlide));
        thumb.style.transform = `translateX(${clampedDelta}px)`;

        if (text) {
            const progress = clampedDelta / (maxSlide || 1);
            text.style.opacity = `${Math.max(0, 1 - progress * 1.5)}`;
        }
    }

    function endDrag() {
        if (!isDragging) return;
        isDragging = false;

        thumb.style.transition = "";
        if (text) text.style.transition = "";

        const delta = currentX - startX;
        if (delta > maxSlide * 0.45) {
            activate();
        } else {
            reset();
        }

        setTimeout(() => {
            wasDragged = false;
        }, 150);
    }

    function activate() {
        btn.classList.add("active");
        thumb.style.transform = "";
        if (text) text.style.opacity = "";

        setTimeout(() => {
            const detail = { button: btn };
            const customEvent = new CustomEvent("slide:complete", {
                detail,
                bubbles: true,
                cancelable: true
            });
            const eventAllowed = btn.dispatchEvent(customEvent);

            if (typeof btn.onSlideComplete === "function") {
                btn.onSlideComplete(btn);
                return;
            }

            const actionAttr = btn.getAttribute("data-action") || (text ? text.getAttribute("data-action") : null);
            if (actionAttr) {
                if (typeof window[actionAttr] === "function") {
                    window[actionAttr](btn);
                    return;
                }
                try {
                    const fn = new Function("button", actionAttr);
                    fn.call(btn, btn);
                    return;
                } catch (err) {
                    console.error("Error executing data-action:", err);
                }
            }

            if (!eventAllowed) return;

            const targetAttr =
                (text ? text.getAttribute("data-target") || text.getAttribute("href") || text.getAttribute("data-href") : null) ||
                btn.getAttribute("data-target") ||
                btn.getAttribute("href") ||
                btn.getAttribute("data-href");

            if (targetAttr) {
                if (targetAttr.startsWith("#")) {
                    const targetEl = document.querySelector(targetAttr);
                    if (targetEl) {
                        if (scroller) {
                            scroller.scrollToElement(targetEl);
                        } else {
                            const navbarEl = $("#navbar");
                            const navH = navbarEl ? navbarEl.offsetHeight : 0;
                            const topPos = targetEl.getBoundingClientRect().top + window.scrollY - navH;
                            window.scrollTo({
                                top: Math.max(0, topPos),
                                behavior: "smooth"
                            });
                        }
                    } else {
                        console.warn(`Slider target element not found: ${targetAttr}`);
                    }
                } else {
                    const targetWindow = btn.getAttribute("target");
                    if (targetWindow === "_blank") {
                        window.open(targetAttr, "_blank");
                    } else {
                        window.location.href = targetAttr;
                    }
                }
                return;
            }

            if (btn.type === "submit" || btn.classList.contains("form-submit-btn")) {
                const form = btn.closest("form");
                if (form) {
                    // Validasi native gagal = event submit tidak jalan, jadi slider harus dikembalikan di sini
                    if (!form.noValidate && typeof form.checkValidity === "function" && !form.checkValidity()) {
                        reset();
                        if (typeof form.reportValidity === "function") form.reportValidity();
                        return;
                    }
                    if (typeof form.requestSubmit === "function") {
                        form.requestSubmit();
                    } else {
                        form.submit();
                    }
                    return;
                }
            }

            if (btn.id === "slideBtn") {
                const showcaseSection = $("#hero-showcase") || $("#about");
                if (showcaseSection) {
                    if (scroller) {
                        scroller.scrollToElement(showcaseSection);
                    } else {
                        const navbarEl = $("#navbar");
                        const navH = navbarEl ? navbarEl.offsetHeight : 0;
                        const topPos = showcaseSection.getBoundingClientRect().top + window.scrollY - navH;
                        window.scrollTo({
                            top: Math.max(0, topPos),
                            behavior: "smooth"
                        });
                    }
                }
            } else {
                const nextSection = btn.closest("section")?.nextElementSibling;
                if (nextSection) {
                    if (scroller) {
                        scroller.scrollToElement(nextSection);
                    } else {
                        const navbarEl = $("#navbar");
                        const navH = navbarEl ? navbarEl.offsetHeight : 0;
                        const topPos = nextSection.getBoundingClientRect().top + window.scrollY - navH;
                        window.scrollTo({
                            top: Math.max(0, topPos),
                            behavior: "smooth"
                        });
                    }
                }
            }
        }, 380);
    }

    function reset() {
        btn.classList.remove("active");
        thumb.style.transform = "";
        if (text) text.style.opacity = "";
    }

    // Ekspos fungsi reset ke elemen button agar bisa dipanggil setelah submit selesai
    btn.resetSlider = reset;

    const parentForm = btn.closest("form");
    if (parentForm) {
        parentForm.addEventListener("reset", () => {
            setTimeout(reset, 50);
        });
    }

    btn.addEventListener("click", () => {
        if (wasDragged) return;
        if (btn.classList.contains("active")) {
            reset();
        } else {
            activate();
        }
    });

    btn.addEventListener("mousedown", (e) => startDrag(e.clientX));
    window.addEventListener("mousemove", (e) => {
        if (isDragging) moveDrag(e.clientX);
    });
    window.addEventListener("mouseup", () => {
        if (isDragging) endDrag();
    });

    btn.addEventListener(
        "touchstart",
        (e) => {
            if (e.touches.length === 1) startDrag(e.touches[0].clientX);
        },
        { passive: true }
    );

    window.addEventListener(
        "touchmove",
        (e) => {
            if (isDragging && e.touches.length === 1) moveDrag(e.touches[0].clientX);
        },
        { passive: true }
    );

    window.addEventListener("touchend", () => {
        if (isDragging) endDrag();
    });

    const section = btn.closest("section");

    function checkSliderReset(currentScrollY) {
        if (!btn.classList.contains("active")) return;
        const scrollY = typeof currentScrollY === "number" ? currentScrollY : (scroller ? scroller.currentY : window.scrollY);

        if (btn.id === "slideBtn") {
            if (scrollY < 40) reset();
        } else if (section && scrollY < section.offsetTop - 150) {
            reset();
        }
    }

    if (scroller) {
        scroller.onScroll(checkSliderReset);
    }
    window.addEventListener(
        "scroll",
        () => {
            if (!usesMomentumScroll()) checkSliderReset(window.scrollY);
        },
        { passive: true }
    );
}

function initSliders() {
    const allSliders = $$(".btn-slider");
    allSliders.forEach((btn) => setupSliderButton(btn));
}

initSliders();

/* ==========================================================================
   05. GALLERY FAN CAROUSEL & LIGHTBOX MODAL (BERANDA)
   ========================================================================== */

function initGalleryFanCarousel() {
    const container = $("#galleryFanContainer");
    const prevBtn = $("#galleryPrevBtn");
    const nextBtn = $("#galleryNextBtn");

    if (!container) return;

    const cards = Array.from(container.querySelectorAll(".gallery-card"));
    const total = cards.length;
    if (total === 0) return;

    // Helper untuk menyesuaikan path gambar dari galeri.js (../../assets/ -> assets/)
    function resolveGalleryImg(src) {
        if (!src) return "assets/images/galleri/Praktik-Pengalengan.jpg";
        return src.replace(/^(\.\.\/)+/, "");
    }

    const galeriList = window.galeri || (typeof galeri !== "undefined" ? galeri : []);
    const hasGalleryData = Array.isArray(galeriList) && galeriList.length > 0;

    // Sinkronkan gambar kartu 3D dengan data galeri.js murni
    if (hasGalleryData) {
        cards.forEach((card, i) => {
            const item = galeriList[i % galeriList.length];
            if (item) {
                const img = card.querySelector("img");
                if (img) {
                    img.src = resolveGalleryImg(item.gambar);
                    img.alt = item.alt || item.judul || "Dokumentasi Galeri TEFA";
                    img.loading = "lazy";
                    img.decoding = "async";
                    img.onerror = () => {
                        img.src = "assets/images/galleri/Praktik-Pengalengan.jpg";
                    };
                }
                card.setAttribute("title", item.judul);
                card.setAttribute("role", "button");
                card.setAttribute("tabindex", "0");
                card.setAttribute("aria-label", `Buka galeri: ${item.judul}`);
                card.style.cursor = "pointer";
            }
        });
    }

    let currentIndex = 2;
    let modalActiveIndex = 2;
    let modalEl = null;
    let lastTriggerEl = null;

    function initGalleryModal() {
        modalEl = $("#galeriModal");
        if (!modalEl) {
            modalEl = document.createElement("div");
            modalEl.id = "galeriModal";
            modalEl.className = "galeri-modal";
            modalEl.setAttribute("role", "dialog");
            modalEl.setAttribute("aria-modal", "true");
            modalEl.setAttribute("aria-hidden", "true");

            modalEl.innerHTML = `
                <div class="galeri-modal-backdrop" id="galeriModalBackdrop"></div>
                <div class="galeri-modal-dialog" aria-labelledby="galeriModalTitle">
                    <button type="button" class="galeri-modal-close" id="galeriModalClose" aria-label="Tutup pratinjau foto">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    
                    <button type="button" class="galeri-modal-nav galeri-modal-prev" id="galeriModalPrev" aria-label="Foto sebelumnya">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>

                    <button type="button" class="galeri-modal-nav galeri-modal-next" id="galeriModalNext" aria-label="Foto berikutnya">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </button>

                    <div class="galeri-modal-content">
                        <div class="galeri-modal-img-wrap">
                            <img id="galeriModalImg" src="" alt="" width="880" height="560" />
                            <div class="galeri-modal-caption" id="galeriModalCaption">
                                <div class="galeri-modal-meta">
                                    <span class="galeri-modal-counter" id="galeriModalCounter">1 / 5</span>
                                </div>
                                <h3 id="galeriModalTitle"></h3>
                                <p id="galeriModalDesc"><span id="galeriModalDescText"></span><button type="button" class="galeri-modal-readmore" id="galeriModalReadMore" aria-expanded="false" aria-controls="galeriModalDesc" hidden>Baca selengkapnya</button></p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modalEl);

            const closeBtn = $("#galeriModalClose");
            const backdrop = $("#galeriModalBackdrop");
            const prevModalBtn = $("#galeriModalPrev");
            const nextModalBtn = $("#galeriModalNext");
            const readMoreBtn = $("#galeriModalReadMore");

            if (closeBtn) closeBtn.addEventListener("click", closeGalleryModal);
            if (backdrop) backdrop.addEventListener("click", closeGalleryModal);
            if (prevModalBtn) prevModalBtn.addEventListener("click", prevGalleryModal);
            if (nextModalBtn) nextModalBtn.addEventListener("click", nextGalleryModal);
            if (readMoreBtn) {
                readMoreBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const caption = $("#galeriModalCaption") || modalEl.querySelector(".galeri-modal-caption");
                    if (!caption) return;
                    const expanded = !caption.classList.contains("is-expanded");
                    applyModalDescriptionState(expanded);
                });
            }

            window.addEventListener("resize", () => {
                if (modalEl && modalEl.classList.contains("is-open")) {
                    const caption = $("#galeriModalCaption");
                    const isExpanded = caption ? caption.classList.contains("is-expanded") : false;
                    if (!isExpanded) {
                        applyModalDescriptionState(false);
                    }
                }
            }, { passive: true });

            document.addEventListener("keydown", (e) => {
                if (!modalEl || !modalEl.classList.contains("is-open")) return;
                if (e.key === "Escape") closeGalleryModal();
                else if (e.key === "ArrowLeft") prevGalleryModal();
                else if (e.key === "ArrowRight") nextGalleryModal();
            });
        }
    }

    let currentFullDescription = "";

    function applyModalDescriptionState(expanded) {
        if (!modalEl) return;
        const caption = $("#galeriModalCaption") || modalEl.querySelector(".galeri-modal-caption");
        const desc = $("#galeriModalDesc");
        const descText = $("#galeriModalDescText");
        const title = $("#galeriModalTitle");
        const readMoreBtn = $("#galeriModalReadMore");
        if (!desc || !descText || !readMoreBtn) return;

        const fullText = currentFullDescription;
        if (caption) {
            caption.classList.toggle("is-expanded", expanded);
            if (!expanded) caption.scrollTop = 0;
        }

        if (expanded) {
            descText.textContent = fullText;
            readMoreBtn.hidden = false;
            readMoreBtn.textContent = "Sembunyikan";
            readMoreBtn.setAttribute("aria-expanded", "true");
            return;
        }

        readMoreBtn.textContent = "Baca selengkapnya";
        readMoreBtn.setAttribute("aria-expanded", "false");

        const fitTwoLines = () => {
            descText.textContent = fullText;
            readMoreBtn.hidden = true;

            const lineHeight = parseFloat(window.getComputedStyle(desc).lineHeight) || 20;
            const maxTwoLinesHeight = lineHeight * 2.35;
            const titleTruncated = title ? title.scrollWidth > title.clientWidth + 2 : false;
            const descOverflows = desc.scrollHeight > maxTwoLinesHeight;

            if (!descOverflows && !titleTruncated) {
                return;
            }

            readMoreBtn.hidden = false;
            if (!descOverflows) {
                return;
            }

            let low = 0;
            let high = fullText.length;
            let best = 0;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                const candidate = fullText.slice(0, mid).trimEnd();
                descText.textContent = `${candidate}...`;
                if (desc.scrollHeight <= maxTwoLinesHeight) {
                    best = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            let cutText = fullText.slice(0, best).trimEnd();
            const lastSpace = cutText.lastIndexOf(" ");
            if (lastSpace > best * 0.7) {
                const wordCut = cutText.slice(0, lastSpace).trimEnd().replace(/[.,;:!?-]+$/, "");
                descText.textContent = `${wordCut}...`;
                if (desc.scrollHeight <= maxTwoLinesHeight) {
                    return;
                }
            }
            cutText = cutText.replace(/[.,;:!?-]+$/, "");
            descText.textContent = `${cutText}...`;
        };

        fitTwoLines();
        requestAnimationFrame(fitTwoLines);
    }

    function updateModalContent() {
        const galeriList = window.galeri || (typeof galeri !== "undefined" ? galeri : []);
        if (!hasGalleryData || !galeriList.length) return;
        const totalItems = galeriList.length;
        const item = galeriList[modalActiveIndex % totalItems];
        if (!item) return;

        const img = $("#galeriModalImg");
        const title = $("#galeriModalTitle");
        const counter = $("#galeriModalCounter");

        if (img) {
            img.src = resolveGalleryImg(item.gambar);
            img.alt = item.alt || item.judul;
        }
        if (title) title.textContent = item.judul;
        currentFullDescription = (item.deskripsi || "").trim();
        if (counter) counter.textContent = `${(modalActiveIndex % totalItems) + 1} / ${totalItems}`;

        applyModalDescriptionState(false);
    }

    function openGalleryModal(index, triggerEl) {
        initGalleryModal();
        lastTriggerEl = triggerEl || document.activeElement;
        modalActiveIndex = index;

        if (modalEl) {
            modalEl.classList.add("is-open");
            modalEl.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        }

        updateModalContent();
        const closeBtn = $("#galeriModalClose");
        if (closeBtn) closeBtn.focus();
    }

    function prevGalleryModal() {
        const galeriList = window.galeri || (typeof galeri !== "undefined" ? galeri : []);
        if (!hasGalleryData || !galeriList.length) return;
        const totalItems = galeriList.length;
        modalActiveIndex = (modalActiveIndex - 1 + totalItems) % totalItems;
        updateModalContent();
    }

    function nextGalleryModal() {
        const galeriList = window.galeri || (typeof galeri !== "undefined" ? galeri : []);
        if (!hasGalleryData || !galeriList.length) return;
        const totalItems = galeriList.length;
        modalActiveIndex = (modalActiveIndex + 1) % totalItems;
        updateModalContent();
    }

    function closeGalleryModal() {
        if (modalEl) {
            modalEl.classList.remove("is-open");
            modalEl.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
        }
        if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
            lastTriggerEl.focus();
            lastTriggerEl = null;
        }
    }

    function updateCardStates() {
        cards.forEach((card, i) => {
            let diff = (i - currentIndex) % total;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;

            if (diff === 0) {
                card.setAttribute("data-state", "active");
            } else if (diff === -1) {
                card.setAttribute("data-state", "prev-1");
            } else if (diff === 1) {
                card.setAttribute("data-state", "next-1");
            } else if (diff === -2) {
                card.setAttribute("data-state", "prev-2");
            } else if (diff === 2) {
                card.setAttribute("data-state", "next-2");
            } else {
                card.setAttribute("data-state", "hidden");
            }
        });

        updateScrollBounds();
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % total;
        updateCardStates();
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + total) % total;
        updateCardStates();
    }

    if (nextBtn) nextBtn.addEventListener("click", nextSlide);
    if (prevBtn) prevBtn.addEventListener("click", prevSlide);

    cards.forEach((card, index) => {
        card.addEventListener("click", () => {
            currentIndex = index;
            updateCardStates();
            openGalleryModal(index, card);
        });

        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                currentIndex = index;
                updateCardStates();
                openGalleryModal(index, card);
            }
        });
    });

    let touchStartX = 0;
    let touchEndX = 0;

    container.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    container.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 45) {
            nextSlide();
        } else if (touchEndX - touchStartX > 45) {
            prevSlide();
        }
    }, { passive: true });

    updateCardStates();
}

window.addEventListener("DOMContentLoaded", initGalleryFanCarousel);
initGalleryFanCarousel();

/* ==========================================================================
   06. FAQ ACCORDION & CONTACT / SERVICE FORMS
   ========================================================================== */

function initFaqAccordion() {
    const container = $("#faq") || document;

    container.addEventListener("click", (e) => {
        const questionBtn = e.target.closest(".faq-question-btn");
        if (!questionBtn) return;

        const currentItem = questionBtn.closest(".faq-item");
        if (!currentItem) return;

        const isAlreadyActive = currentItem.classList.contains("active");

        const allItems = container.querySelectorAll(".faq-item");
        allItems.forEach((item) => {
            item.classList.remove("active");
            const btn = item.querySelector(".faq-question-btn");
            if (btn) btn.setAttribute("aria-expanded", "false");
        });

        if (!isAlreadyActive) {
            currentItem.classList.add("active");
            questionBtn.setAttribute("aria-expanded", "true");
        }

        updateScrollBounds();
        setTimeout(updateScrollBounds, 100);
        setTimeout(updateScrollBounds, 260);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFaqAccordion);
} else {
    initFaqAccordion();
}

// konfigurasi email tujuan form FAQ
const FAQ_EMAIL_CONFIG = {
    targetEmail: "projectmieayam@gmail.com"
};

function openContactEmail(subject, body) {
    const targetEmail = (FAQ_EMAIL_CONFIG.targetEmail || "projectmieayam@gmail.com").trim();
    window.location.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function initFaqContactForm() {
    const form = $("#faqContactForm");
    if (!form) return;

    const statusEl = $("#faqFormStatus");
    const submitBtn = $("#faqSubmitBtn") || form.querySelector("button[type='submit']");
    const btnText = submitBtn ? submitBtn.querySelector(".btn-slider-text") : null;
    const defaultBtnText = btnText ? btnText.textContent : "Kirim Pesan";

    function resetSliderBtn() {
        if (!submitBtn) return;
        if (typeof submitBtn.resetSlider === "function") {
            submitBtn.resetSlider();
        } else {
            submitBtn.classList.remove("active");
            const thumb = submitBtn.querySelector(".circle");
            if (thumb) {
                thumb.style.transition = "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)";
                thumb.style.transform = "";
            }
            if (btnText) {
                btnText.style.transition = "opacity 0.3s ease, transform 0.3s ease";
                btnText.style.opacity = "";
                btnText.style.transform = "";
            }
        }
    }

    function showStatus(type, message) {
        if (!statusEl) return;
        statusEl.className = `faq-form-status is-${type}`;
        statusEl.textContent = message;
        statusEl.style.display = "block";
        if (typeof updateScrollBounds === "function") updateScrollBounds();
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nameInput = $("#contactName");
        const emailInput = $("#contactEmail");
        const messageInput = $("#contactMessage");

        const name = nameInput ? nameInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim() : "";
        const message = messageInput ? messageInput.value.trim() : "";

        // Validasi fleksibel: Jika nama kosong gunakan default agar tidak menghalangi user
        const senderName = name || "Pengunjung Website";

        if (!email) {
            showStatus("error", "Harap masukkan alamat email Anda agar kami dapat menghubungi Anda kembali.");
            if (emailInput) emailInput.focus();
            resetSliderBtn();
            return;
        }

        // Cek format email dasar
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showStatus("error", "Format email belum sesuai. Contoh: nama@gmail.com");
            if (emailInput) emailInput.focus();
            resetSliderBtn();
            return;
        }

        if (!message) {
            showStatus("error", "Harap tuliskan pesan atau pertanyaan Anda.");
            if (messageInput) messageInput.focus();
            resetSliderBtn();
            return;
        }

        const subject = `Pesan Baru dari ${senderName} (Website FIRMAN TEFA Canning)`;
        const body = `Nama: ${senderName}\nEmail: ${email}\n\nPesan:\n${message}`;
        openContactEmail(subject, body);

        showStatus("success", "Membuka aplikasi email Anda untuk mengirim pesan...");
        form.reset();

        if (submitBtn) submitBtn.classList.add("is-success");
        if (btnText) btnText.textContent = "Terkirim ✓";

        setTimeout(() => {
            if (submitBtn) submitBtn.classList.remove("is-success");
            resetSliderBtn();
            if (btnText) btnText.textContent = defaultBtnText;
        }, 850);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFaqContactForm);
} else {
    initFaqContactForm();
}

function initContactServiceForm() {
    const form = $("#contactServiceForm");
    if (!form) return;

    const statusEl = $("#contactServiceFormStatus");
    const submitBtn = form.querySelector("button[type='submit']");

    function formatIdDate(isoDate) {
        if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
        const [year, month, day] = isoDate.split("-").map(Number);
        const dateObj = new Date(year, month - 1, day);
        if (Number.isNaN(dateObj.getTime())) return isoDate;
        return new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(dateObj);
    }

    function resetSliderBtn() {
        if (submitBtn && typeof submitBtn.resetSlider === "function") {
            submitBtn.resetSlider();
        }
    }

    function showStatus(type, message) {
        if (!statusEl) return;
        statusEl.className = `faq-form-status is-${type}`;
        statusEl.textContent = message;
        statusEl.style.display = "block";
        if (typeof updateScrollBounds === "function") updateScrollBounds();
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const values = new FormData(form);
        const name = String(values.get("name") || "").trim();
        const institution = String(values.get("institution") || "").trim();
        const email = String(values.get("email") || "").trim();
        const phone = String(values.get("phone") || "").trim();
        const service = String(values.get("service") || "").trim();
        const period = String(values.get("period") || "").trim();
        const participants = String(values.get("participants") || "").trim();
        const message = String(values.get("message") || "").trim();

        if (!name || !institution || !email || !service || !message) {
            let missingField = null;
            if (!name) missingField = form.elements.namedItem("name");
            else if (!institution) missingField = form.elements.namedItem("institution");
            else if (!email) missingField = form.elements.namedItem("email");
            else if (!service) missingField = form.elements.namedItem("service");
            else missingField = form.elements.namedItem("message");
            showStatus("error", "Lengkapi semua kolom wajib sebelum mengirim permohonan.");
            if (missingField) missingField.focus();
            resetSliderBtn();
            return;
        }

        const subject = `Permohonan ${service} dari ${name} (Website FIRMAN TEFA Canning)`;
        const formattedPeriod = period ? formatIdDate(period) : "-";
        const body = [
            `Nama: ${name}`,
            `Sekolah / instansi: ${institution}`,
            `Email: ${email}`,
            `Nomor WhatsApp: ${phone || "-"}`,
            `Keperluan: ${service}`,
            `Rencana tanggal: ${formattedPeriod}`,
            `Jumlah peserta: ${participants || "-"}`,
            "",
            `Detail kebutuhan:\n${message}`,
        ].join("\n");

        openContactEmail(subject, body);
        showStatus("success", "Draf permohonan dibuka di aplikasi email. Periksa dan kirim email untuk menyelesaikan pengajuan.");
        setTimeout(resetSliderBtn, 850);
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initContactServiceForm);
} else {
    initContactServiceForm();
}

/* ==========================================================================
   07. HOME ARTICLES / BERITA SYNC (js/data/berita.js)
   ========================================================================== */
function initHomeArticles() {
    const articleSection = $("#article");
    if (!articleSection) return;
    const beritaData = window.berita || (typeof berita !== "undefined" ? berita : null);
    if (!beritaData || !Array.isArray(beritaData) || beritaData.length === 0) return;

    function resolveImg(src) {
        if (!src) return "assets/images/berita/Praktik-Pengalengan.jpg";
        return src.replace(/^(\.\.\/)+/, "");
    }

    // Urutkan berita berdasarkan tanggal terbaru (descending)
    const sortedBerita = [...beritaData].sort((a, b) => {
        const timeA = new Date(a.datetime || a.tanggal || 0).getTime();
        const timeB = new Date(b.datetime || b.tanggal || 0).getTime();
        return timeB - timeA;
    });

    // 1. Featured Article (Kiri Atas)
    const featuredItem = sortedBerita.find((item) => item.isFeatured) || sortedBerita[0];
    const featuredEl = articleSection.querySelector(".article-featured-card");
    if (featuredEl && featuredItem) {
        if (featuredEl.tagName === "A") {
            featuredEl.href = `page/berita/detail.html?id=${encodeURIComponent(featuredItem.id)}`;
        } else {
            featuredEl.onclick = () => {
                window.location.href = `page/berita/detail.html?id=${encodeURIComponent(featuredItem.id)}`;
            };
        }
        featuredEl.setAttribute("aria-label", `Baca artikel unggulan: ${featuredItem.judul}`);

        const img = featuredEl.querySelector(".featured-img");
        if (img) {
            img.src = resolveImg(featuredItem.gambar);
            img.alt = featuredItem.alt || featuredItem.judul;
            img.onerror = () => { img.src = "assets/images/berita/Praktik-Pengalengan.jpg"; };
        }
        const title = featuredEl.querySelector(".featured-title");
        if (title) title.textContent = featuredItem.judul;

        const category = featuredEl.querySelector(".featured-category");
        if (category) category.textContent = featuredItem.kategori || "Kegiatan";

        const date = featuredEl.querySelector(".featured-date");
        if (date) date.textContent = featuredItem.tanggal || "";
    }

    // Daftar artikel lain di luar featured
    const otherItems = sortedBerita.filter((item) => String(item.id) !== String(featuredItem.id));

    // 2. Recent List (3 Artikel Terbaru di Kanan)
    const recentContainer = articleSection.querySelector(".recent-list");
    if (recentContainer && otherItems.length > 0) {
        const recentItems = otherItems.slice(0, 3);
        recentContainer.innerHTML = "";
        recentItems.forEach((item) => {
            const link = document.createElement("a");
            link.href = `page/berita/detail.html?id=${encodeURIComponent(item.id)}`;
            link.className = "recent-item";
            link.setAttribute("aria-label", `Baca artikel: ${item.judul}`);

            const thumbWrap = document.createElement("div");
            thumbWrap.className = "recent-thumb-wrap";
            const thumb = document.createElement("img");
            thumb.src = resolveImg(item.gambar);
            thumb.alt = item.alt || item.judul;
            thumb.className = "recent-thumb";
            thumb.loading = "lazy";
            thumb.decoding = "async";
            thumb.onerror = () => { thumb.src = "assets/images/berita/Praktik-Pengalengan.jpg"; };
            thumbWrap.appendChild(thumb);

            const info = document.createElement("div");
            info.className = "recent-info";
            const category = document.createElement("span");
            category.className = "article-category";
            category.textContent = item.kategori || "Kegiatan";
            const h4 = document.createElement("h4");
            h4.className = "recent-item-title";
            h4.textContent = item.judul;
            const span = document.createElement("span");
            span.className = "recent-item-date";
            span.textContent = item.tanggal || "";
            info.append(category, h4, span);

            link.append(thumbWrap, info);

            // Preload gambar artikel detail sebelum user mengklik
            link.addEventListener("mouseenter", () => {
                const preloader = new Image();
                preloader.src = resolveImg(item.gambar);
            }, { once: true, passive: true });

            recentContainer.appendChild(link);
        });
    }

    // 3. Baca Juga Grid (3 Artikel di Bagian Bawah)
    const gridContainer = articleSection.querySelector(".article-cards-grid");
    if (gridContainer && otherItems.length > 3) {
        const gridItems = otherItems.slice(3, 6);
        gridContainer.innerHTML = "";
        gridItems.forEach((item) => {
            const card = document.createElement("a");
            card.href = `page/berita/detail.html?id=${encodeURIComponent(item.id)}`;
            card.className = "article-card";
            card.setAttribute("aria-label", `Baca artikel: ${item.judul}`);

            const thumbWrap = document.createElement("div");
            thumbWrap.className = "article-card-thumb";
            const img = document.createElement("img");
            img.src = resolveImg(item.gambar);
            img.alt = item.alt || item.judul;
            img.loading = "lazy";
            img.decoding = "async";
            img.onerror = () => { img.src = "assets/images/berita/Praktik-Pengalengan.jpg"; };
            thumbWrap.appendChild(img);

            const body = document.createElement("div");
            body.className = "article-card-body";
            const category = document.createElement("span");
            category.className = "article-category";
            category.textContent = item.kategori || "Kegiatan";
            const h4 = document.createElement("h4");
            h4.className = "article-card-title";
            h4.textContent = item.judul;
            const p = document.createElement("p");
            p.className = "article-card-desc";
            p.textContent = item.ringkasan || "";
            const span = document.createElement("span");
            span.className = "article-card-date";
            span.textContent = item.tanggal || "";
            body.append(category, h4, p, span);

            card.append(thumbWrap, body);

            // Preload gambar artikel detail sebelum user mengklik
            card.addEventListener("mouseenter", () => {
                const preloader = new Image();
                preloader.src = resolveImg(item.gambar);
            }, { once: true, passive: true });

            gridContainer.appendChild(card);
        });
    }

    if (typeof updateScrollBounds === "function") {
        updateScrollBounds();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHomeArticles);
} else {
    initHomeArticles();
}

/* ==========================================================================
   08. DISPLAY SCALING DETECTOR, PRODUCT CARD CLICK & OFFSCREEN PAUSE
   ========================================================================== */
(function initDisplayScaleDetector() {
    let currentMatchMedia = null;
    let currentListener = null;

    function getScaleBucket(ratio) {
        return Math.round((ratio || 1) * 100);
    }

    function updateDisplayScale() {
        const dpr = window.devicePixelRatio || 1;
        const scale = getScaleBucket(dpr);

        const root = document.documentElement;
        if (root) {
            root.setAttribute("data-scale", String(scale));
            root.setAttribute("data-scale-ratio", dpr.toFixed(2));

            const oldRootClasses = Array.from(root.classList).filter((c) => c.startsWith("scale-"));
            oldRootClasses.forEach((c) => root.classList.remove(c));
            root.classList.add(`scale-${scale}`);
        }

        if (document.body) {
            document.body.setAttribute("data-scale", String(scale));
            document.body.setAttribute("data-scale-ratio", dpr.toFixed(2));

            const oldBodyClasses = Array.from(document.body.classList).filter((c) => c.startsWith("scale-"));
            oldBodyClasses.forEach((c) => document.body.classList.remove(c));
            document.body.classList.add(`scale-${scale}`);
        }
    }

    function setupMediaListener() {
        if (!window.matchMedia) return;

        const dpr = window.devicePixelRatio || 1;

        if (currentMatchMedia && currentListener) {
            if (currentMatchMedia.removeEventListener) {
                currentMatchMedia.removeEventListener("change", currentListener);
            } else if (currentMatchMedia.removeListener) {
                currentMatchMedia.removeListener(currentListener);
            }
        }

        currentMatchMedia = window.matchMedia(`(resolution: ${dpr}dppx)`);
        currentListener = () => {
            updateDisplayScale();
            setupMediaListener();
        };

        if (currentMatchMedia.addEventListener) {
            currentMatchMedia.addEventListener("change", currentListener, { once: true });
        } else if (currentMatchMedia.addListener) {
            currentMatchMedia.addListener(currentListener);
        }
    }

    updateDisplayScale();
    setupMediaListener();

    window.addEventListener("resize", () => {
        updateDisplayScale();
        setupMediaListener();
    }, { passive: true });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", updateDisplayScale);
    }
})();

// klik seluruh area card produk menuju halaman detail
document.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    if (!card || e.target.closest("a, button")) return;
    const actionLink = card.querySelector(".product-action-btn");
    if (actionLink && actionLink.href) {
        window.location.href = actionLink.href;
    }
});

// pause animasi dekoratif hero & marquee saat keluar dari viewport
(function initOffscreenAnimationPause() {
    if (!("IntersectionObserver" in window)) return;

    const heroSection = $("#hero-section");
    const marqueeEl = $(".running-separator");
    if (!heroSection && !marqueeEl) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.target === heroSection) {
                heroSection.classList.toggle("hero-animations-paused", !entry.isIntersecting);
            } else if (entry.target === marqueeEl) {
                marqueeEl.classList.toggle("is-offscreen", !entry.isIntersecting);
            }
        });
    }, { rootMargin: "120px 0px 120px 0px" });

    if (heroSection) observer.observe(heroSection);
    if (marqueeEl) observer.observe(marqueeEl);
})();