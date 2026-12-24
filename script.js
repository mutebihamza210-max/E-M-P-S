const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

document.documentElement.classList.add("js");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.classList.toggle("open");
  nav.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.classList.remove("open");
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const form = document.querySelector(".apply-card");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const success = form.querySelector(".form-success");
    success.style.display = "block";
    form.reset();
  });
}

/* Homepage scroll reveals and impact counters */
const revealItems = document.querySelectorAll("[data-reveal]");
const impactSection = document.querySelector(".impact-section");
const impactCounters = document.querySelectorAll("[data-count]");
const prefersReducedMotion = window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
  revealItems.forEach((item) => item.classList.add("is-revealed"));
} else {
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${(index % 3) * 90}ms`;
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}

const setCountersToFinalValues = () => {
  impactCounters.forEach((counter) => {
    counter.textContent = counter.dataset.count;
  });
};

if (impactSection && impactCounters.length) {
  if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
    setCountersToFinalValues();
  } else {
    const animateCounter = (counter) => {
      const target = Number(counter.dataset.count);
      const duration = 1400;
      const startTime = performance.now();
      const update = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        counter.textContent = String(Math.round(target * easedProgress));
        if (progress < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        impactCounters.forEach(animateCounter);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    counterObserver.observe(impactSection);
  }
}

/* Academics image lightbox */
const academicsMedia = document.querySelector(".academics-hero-media");
if (academicsMedia) {
  const academicsImage = academicsMedia.querySelector("[data-lightbox]");
  const lightbox = document.createElement("div");
  lightbox.className = "academics-lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Expanded library image");
  lightbox.innerHTML = `
    <button class="academics-lightbox-close" type="button" aria-label="Close expanded image">&times;</button>
    <img src="${academicsImage.currentSrc || academicsImage.src}" alt="${academicsImage.alt}">
  `;
  document.body.appendChild(lightbox);

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    academicsMedia.focus();
  };

  const openLightbox = () => {
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    lightbox.querySelector("button").focus();
  };

  academicsMedia.addEventListener("click", openLightbox);
  academicsMedia.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox();
    }
  });
  lightbox.querySelector("button").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });
}

/* ==========================================================================
   animations.js
   English Medium Nursery & Primary School — motion layer
   --------------------------------------------------------------------------
   Load this AFTER script.js, with `defer`, on every page:
     <script src="animations.js" defer></script>
   It never touches anything your existing script.js already does (menu
   toggle, etc.) — it only adds scroll-reveal animation and a soft fade
   transition between pages.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     1. Scroll / load reveal for anything marked class="reveal"
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    items.forEach(function (el, i) {
      el.style.setProperty("--d", (i % 6) * 0.09 + "s");
    });

    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      items.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     2. Page entrance (fade/slide up on every load)
     ------------------------------------------------------------------ */
  function initEntrance() {
    document.body.classList.add("pt-ready");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.classList.add("pt-in");
      });
    });
  }

  /* ------------------------------------------------------------------
     3. Page exit (fade/slide out before navigating to another page
        on this site) — gives a smooth crossfade "among files" instead
        of an abrupt reload.
     ------------------------------------------------------------------ */
  function isSameSiteNavigableLink(link) {
    if (!link || !link.getAttribute) return false;
    var href = link.getAttribute("href");
    if (!href) return false;
    if (href.charAt(0) === "#") return false;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return false;
    if (link.target && link.target !== "_self") return false;
    if (link.hasAttribute("download")) return false;

    // Absolute URLs: only treat as internal if same origin.
    if (/^https?:\/\//i.test(href)) {
      try {
        var url = new URL(href, window.location.href);
        return url.origin === window.location.origin;
      } catch (e) {
        return false;
      }
    }
    // wa.me / other protocol-relative or external-looking links: skip.
    if (/^\/\//.test(href)) return false;

    return true;
  }

  function initExitTransition() {
    var links = document.querySelectorAll('a[href]');
    links.forEach(function (link) {
      if (!isSameSiteNavigableLink(link)) return;

      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href");

        // Let ctrl/cmd/middle-click open in a new tab as usual.
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }

        e.preventDefault();

        if (reduceMotion) {
          window.location.href = href;
          return;
        }

        document.body.classList.remove("pt-in");
        document.body.classList.add("pt-out");

        window.setTimeout(function () {
          window.location.href = href;
        }, 300);
      });
    });
  }

  /* ------------------------------------------------------------------
     4. Topbar status dot markup is added via CSS/JS-free HTML edit,
        nothing to initialise here — kept for future hooks.
     ------------------------------------------------------------------ */

  function init() {
    initEntrance();
    initReveal();
    initExitTransition();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
