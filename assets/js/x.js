const handleMobileNavToggle = () => {
    const wrapper = document.querySelector(".mobile-nav__list");
    const dropdowns = wrapper.querySelectorAll(".mobile-nav__item.mobile-nav__item--has-children");

    dropdowns.forEach(dropdown => {
        const head = dropdown.querySelector(".mobile-nav__link-wrapper");
        const body = dropdown.querySelector(".mobile-nav__submenu");
        const icon = head.querySelector(".iconify");

        body.style.height = "0px";
        body.style.overflow = "hidden";
        body.style.transition = "height 0.5s ease";

        head.addEventListener("click", () => {
            const isOpen = dropdown.classList.contains("is-open");

            dropdowns.forEach(other => {
                if (other !== dropdown && other.classList.contains("is-open")) {
                    const otherBody = other.querySelector(".mobile-nav__submenu");
                    const otherIcon = other.querySelector(".iconify");

                    otherBody.style.height = otherBody.scrollHeight + "px";
                    requestAnimationFrame(() => {
                        otherBody.style.height = "0px";
                    });

                    other.classList.remove("is-open");
                    if (otherIcon) otherIcon.style.transform = "";
                }
            });

            if (isOpen) {
                // Close this dropdown
                body.style.height = body.scrollHeight + "px";
                requestAnimationFrame(() => {
                    body.style.height = "0px";
                });
                dropdown.classList.remove("is-open");
                if (icon) icon.style.transform = "";
            } else {
                // Open this dropdown
                body.style.height = body.scrollHeight + "px";
                dropdown.classList.add("is-open");
                if (icon) icon.style.transform = "rotate(-90deg) translateX(0.5rem)";

                body.addEventListener(
                    "transitionend",
                    () => {
                        if (dropdown.classList.contains("is-open")) {
                            body.style.height = "auto";
                        }
                    },
                    { once: true }
                );
            }
        });
    });
};

const initMobileNavImageHover = () => {
    const baseWrapper = document.querySelector(".mobile-nav__container");
    if (!baseWrapper) return;

    const imageWrapper = baseWrapper.querySelector(".mobile-nav__gallery");
    const navLinksWrapper = baseWrapper.querySelector(".mobile-nav__content");
    if (!imageWrapper || !navLinksWrapper) return;

    const allImages = imageWrapper.querySelectorAll(".mobile-nav__image");
    const allNavLinks = navLinksWrapper.querySelectorAll(".mobile-nav__item");

    if (allImages.length !== allNavLinks.length || !allImages.length) return;

    allImages.forEach(img => {
        img.style.transform = '';
        img.style.zIndex = '';
        img.style.transition = '';
    });

    const initialRotations = [];

    allImages.forEach((img, index) => {
        img.style.zIndex = allImages.length - index;

        const randomRotation = Math.random() * 30 - 15;
        initialRotations[index] = randomRotation;
        img.style.transform = `rotate(${randomRotation}deg)`;
        img.style.transition = 'transform 0.3s ease, z-index 0s';
    });

    allNavLinks.forEach((link, index) => {
        link.addEventListener('mouseenter', () => {
            allImages.forEach((img, imgIndex) => {
                if (imgIndex === index) {
                    img.style.zIndex = allImages.length + 1;
                    img.style.transform = 'rotate(0deg) scale(1.1)';
                } else {
                    img.style.zIndex = allImages.length - imgIndex;
                }
            });
        });

        link.addEventListener('mouseleave', () => {
            allImages.forEach((img, imgIndex) => {
                img.style.zIndex = allImages.length - imgIndex;
                img.style.transform = `rotate(${initialRotations[imgIndex]}deg) scale(1)`;
            });
        });
    });
}

// Utility functions
const debounce = (func, wait = 100) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
};

const throttle = (func, limit = 16) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Cache DOM elements
let domCache = null;

const getDOMElements = () => {
    if (!domCache) {
        const siteHeader = document.querySelector("header.site-header");
        domCache = {
            siteHeader,
            announcementBar: document?.querySelector(".announcement-bar"),
            mainNav: siteHeader?.querySelector(".main-nav"),
            mobileNavContent: document.querySelector(".mobile-nav__content"),
            mobileNavHeader: null,
            listTopWrapper: null
        };
        
        if (domCache.mobileNavContent) {
            domCache.mobileNavHeader = domCache.mobileNavContent.querySelector(".mobile-nav__header");
            domCache.listTopWrapper = domCache.mobileNavContent.querySelector(".mobile-nav__list___top-wrapper");
        }
    }
    return domCache;
};

const updateMobileNavTopHeight = () => {
    const { mobileNavContent, mobileNavHeader, listTopWrapper, announcementBar, mainNav } = getDOMElements();
    
    if (!mobileNavContent || !mobileNavHeader || !listTopWrapper) return;

    // Get computed styles
    const contentStyles = window.getComputedStyle(mobileNavContent);
    const contentPaddingTop = parseFloat(contentStyles.paddingTop) || 0;

    // Element heights
    const announcementBarHeight = announcementBar?.offsetHeight || 0;
    const mainNavBarHeight = mainNav?.offsetHeight || 0;
    const headerHeight = mobileNavHeader.offsetHeight || 0;

    // List wrapper styles
    const listWrapperStyles = window.getComputedStyle(listTopWrapper);
    const listMarginTop = parseFloat(listWrapperStyles.marginTop) || 0;
    const listPaddingTop = parseFloat(listWrapperStyles.paddingTop) || 0;

    const totalTopHeight = contentPaddingTop + headerHeight + listMarginTop + listPaddingTop;
    const totalNavHeight = announcementBarHeight + mainNavBarHeight;

    // Batch DOM writes
    requestAnimationFrame(() => {
        const root = document.documentElement.style;
        root.setProperty("--announcement-bar-height", `${announcementBarHeight}px`);
        root.setProperty("--mobile-nav-top-height", `${totalTopHeight}px`);
        root.setProperty("--total-nav-height", `${totalNavHeight}px`);
    });
};

const handleNavScroll = () => {
    const { siteHeader, announcementBar } = getDOMElements();
    if (!siteHeader || !announcementBar) return;

    let lastScrollY = window.scrollY;
    const SCROLL_DELTA = 10;

    const onScroll = throttle(() => {
        const currentY = window.scrollY;
        const diff = currentY - lastScrollY;

        // === AT VERY TOP ===
        if (currentY <= 0) {
            siteHeader.classList.remove("site-header--sticky");
            announcementBar.classList.remove("announcement-bar--sticky");
            document.documentElement.style.setProperty("--virtual-nav-height", `${siteHeader.offsetHeight || 0}px`);
            lastScrollY = currentY;
            return;
        }

        // === SCROLLING DOWN ===
        if (diff > SCROLL_DELTA) {
            siteHeader.classList.add("site-header--sticky");
            announcementBar.classList.remove("announcement-bar--sticky");
            lastScrollY = currentY;
            return;
        }

        // === SCROLLING UP ===
        if (diff < -SCROLL_DELTA) {
            siteHeader.classList.add("site-header--sticky");
            announcementBar.classList.add("announcement-bar--sticky");
            lastScrollY = currentY;
        }
    }, 16);

    window.addEventListener("scroll", onScroll, { passive: true });
};

const trustResourceHoverPreview = () => {
    let wrappers = document.querySelectorAll('.trust-resources__item');
    const OFFSET = 14;

    // Clear any previously attached events
    wrappers.forEach(item => {
        const clone = item.cloneNode(true);
        item.parentNode.replaceChild(clone, item);
    });

    // Only run if screen width >= 1000px
    if (window.innerWidth < 1000) return;

    // Re-query the DOM to get the new cloned elements
    wrappers = document.querySelectorAll('.trust-resources__item');

    wrappers.forEach(item => {
        const figure = item.querySelector('.trust-resources-figure');
        if (!figure) return;
        console.log(item);

        item.addEventListener('mouseenter', () => {
            figure.style.opacity = '1';
            figure.style.transform = 'scale(1)';
        });

        item.addEventListener('mousemove', (e) => {
            figure.style.left = `${e.clientX + OFFSET}px`;
            figure.style.top = `${e.clientY - figure.offsetHeight - OFFSET}px`;
        });

        item.addEventListener('mouseleave', () => {
            figure.style.opacity = '0';
            figure.style.transform = 'scale(0.55)';
        });
    });
};

const handleAccordion = () => {
    const accordionEntries = document.querySelectorAll('.faq-accordion-entry');
    if (!handleAccordion) return;

    accordionEntries.forEach(entry => {
        const header = entry.querySelector('.faq-accordion-header');
        const content = entry.querySelector('.faq-accordion-content');

        header.addEventListener('click', () => {
            const isOpen = entry.classList.contains('open');

            accordionEntries.forEach(item => {
                item.classList.remove('open');
                const c = item.querySelector('.faq-accordion-content');
                c.style.height = '0px';
                item.querySelector('.faq-accordion-header')
                    .setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                entry.classList.add('open');
                header.setAttribute('aria-expanded', 'true');

                content.style.height = content.scrollHeight + 'px';
            }
        });
    });
}

// On page load
window.addEventListener("load", () => {
    updateMobileNavTopHeight();
    trustResourceHoverPreview();
    handleMobileNavToggle();
    initMobileNavImageHover();
    handleAccordion();
    handleNavScroll();
});

// On window resize
window.addEventListener("resize", () => {
    updateMobileNavTopHeight();
    trustResourceHoverPreview();
});






