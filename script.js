(() => {
  "use strict";
 
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
 
  /* =============================================================
     FADE-UP REVEAL
     Unobserves each element once it has shown, so the observer's
     callback list shrinks as the user scrolls instead of firing
     for the whole page on every intersection change forever.
  ============================================================= */
  const fadeEls = document.querySelectorAll(".fade-up");
 
  if (prefersReducedMotion) {
    fadeEls.forEach((el) => el.classList.add("show"));
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    fadeEls.forEach((el) => revealObserver.observe(el));
  } else {
    fadeEls.forEach((el) => el.classList.add("show"));
  }
 
  /* =============================================================
     NAVBAR BACKGROUND ON SCROLL
     A 1px sentinel just below the hero's top toggles the navbar
     style. This replaces a `scroll` listener (which fires dozens
     of times per second and forces style recalculation) with a
     single passive intersection check.
  ============================================================= */
  const header = document.querySelector("header");
  const sentinel = document.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.position = "absolute";
  sentinel.style.top = "60px";
  sentinel.style.height = "1px";
  sentinel.style.width = "1px";
  document.body.prepend(sentinel);
 
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(([entry]) => {
      header.classList.toggle("scrolled", !entry.isIntersecting);
    });
    navObserver.observe(sentinel);
  }
 
  /* =============================================================
     MOBILE NAV TOGGLE
  ============================================================= */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
 
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
 
    navLinks.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }
 
  /* =============================================================
     LIGHTBOX — single delegated listener
     Instead of attaching a click handler to every .preview
     element (30+ on this page and growing with every new
     project), one listener on the projects section catches all
     clicks and checks the target. Cheaper to set up and it keeps
     working for previews added later without re-binding anything.
  ============================================================= */
  const projectsSection = document.getElementById("projects");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideo = document.getElementById("lightbox-video");
  const closeBtn = lightbox?.querySelector(".close");
 
  function openLightbox(el) {
    lightbox.classList.add("open");
    if (el.tagName === "IMG") {
      lightboxImg.src = el.src;
      lightboxImg.alt = el.alt || "";
      lightboxImg.style.display = "block";
      lightboxVideo.style.display = "none";
      lightboxVideo.pause();
    } else {
      const src = el.querySelector("source")?.src || el.currentSrc || el.src;
      lightboxVideo.src = src;
      lightboxVideo.style.display = "block";
      lightboxImg.style.display = "none";
      lightboxVideo.play().catch(() => {});
    }
  }
 
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
  }
 
  if (projectsSection && lightbox) {
    projectsSection.addEventListener("click", (e) => {
      const preview = e.target.closest(".preview");
      if (preview) openLightbox(preview);
    });
 
    closeBtn?.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }
 
  /* =============================================================
     MEDIA SLIDER — centre-snap carousel
     Marks the slide nearest the centre as active (the others dim
     under the side shadows), keeps arrows/dots in sync, and adds
     mouse drag. Slides animate via CSS scroll-snap + smooth scroll.
  ============================================================= */
  const scrollers = document.querySelectorAll(".media-scroll");

  function slideTo(track, el) {
    track.scrollTo({
      left: el.offsetLeft,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  function updateScrollerState(wrap, track) {
    const items = [...track.querySelectorAll(".preview")];
    if (!items.length || !track.clientWidth) return;

    const overflow = track.scrollWidth > track.clientWidth + 1;
    wrap.dataset.overflow = String(overflow);
    wrap.dataset.atStart = String(track.scrollLeft <= 1);
    wrap.dataset.atEnd = String(
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
    );

    const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
    let active = 0;
    let best = Infinity;
    items.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < best) { best = d; active = i; }
    });
    items.forEach((el, i) => el.classList.toggle("is-active", i === active));

    wrap._active = active;
    const prev = wrap.querySelector(".media-arrow.prev");
    const next = wrap.querySelector(".media-arrow.next");
    if (prev) prev.hidden = !overflow || active === 0;
    if (next) next.hidden = !overflow || active === items.length - 1;
    wrap.querySelectorAll(".media-dots button").forEach((d, i) =>
      d.classList.toggle("active", i === active)
    );
  }

  scrollers.forEach((wrap) => {
    const track = wrap.querySelector(".media-track");
    if (!track) return;
    const items = [...track.querySelectorAll(".preview")];

    if (items.length > 1) {
      ["prev", "next"].forEach((dir) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "media-arrow " + dir;
        b.setAttribute("aria-label", dir === "prev" ? "Previous image" : "Next image");
        b.textContent = dir === "prev" ? "\u2039" : "\u203A";
        b.addEventListener("click", () => {
          const i = Math.max(0, Math.min(items.length - 1, (wrap._active || 0) + (dir === "prev" ? -1 : 1)));
          slideTo(track, items[i]);
        });
        wrap.appendChild(b);
      });

      const dots = document.createElement("div");
      dots.className = "media-dots";
      items.forEach((el, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.setAttribute("aria-label", "Go to item " + (i + 1));
        d.addEventListener("click", () => slideTo(track, el));
        dots.appendChild(d);
      });
      wrap.after(dots);
    }

    updateScrollerState(wrap, track);
    // images load lazily and change sizes; re-measure when they do
    items.forEach((el) => el.addEventListener("load", () => updateScrollerState(wrap, track)));
    track.addEventListener("scroll", () => updateScrollerState(wrap, track), { passive: true });

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => updateScrollerState(wrap, track)).observe(track);
    } else {
      window.addEventListener("resize", () => updateScrollerState(wrap, track));
    }

    // Click-and-drag for mouse users (touch already scrolls natively)
    let isDown = false, dragged = false, startX = 0, startScroll = 0;

    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.target.closest(".media-arrow")) return;
      isDown = true;
      dragged = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    });

    track.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 5) {
        dragged = true;
        track.style.scrollSnapType = "none";
        track.style.scrollBehavior = "auto";
        track.setPointerCapture(e.pointerId);
      }
      if (dragged) track.scrollLeft = startScroll - dx;
    });

    function endDrag() {
      if (!isDown) return;
      isDown = false;
      if (dragged) {
        // block the click that follows a drag so it doesn't open the lightbox
        const suppress = (ev) => {
          ev.stopPropagation();
          track.removeEventListener("click", suppress, true);
        };
        track.addEventListener("click", suppress, true);
        setTimeout(() => track.removeEventListener("click", suppress, true), 0);
        // settle onto the nearest slide with the slide animation
        const active = track.querySelector(".preview.is-active");
        track.style.scrollSnapType = "";
        track.style.scrollBehavior = "";
        if (active) slideTo(track, active);
      }
      dragged = false;
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
  });

  /* =============================================================
     PROJECT FILTER
     Toggles the two project groups instead of hiding cards one
     by one — cheap, and there's nothing to recompute per card.
  ============================================================= */
  const filterBar = document.querySelector(".filter-bar");
  const projectGroups = document.querySelectorAll(".project-section");
 
  if (filterBar) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
 
      filterBar
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
 
      const filter = btn.dataset.filter;
      projectGroups.forEach((group) => {
        const match = filter === "all" || group.dataset.category === filter;
        group.style.display = match ? "" : "none";
      });

      // Re-measure filmstrips revealed by the filter switch —
      // widths inside a display:none group read as 0 until shown.
      requestAnimationFrame(() => {
        scrollers.forEach((wrap) => {
          const track = wrap.querySelector(".media-track");
          if (track) updateScrollerState(wrap, track);
        });
      });
    });
  }
 
  /* =============================================================
     SMOOTH SCROLL FOR IN-PAGE LINKS
  ============================================================= */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });
})();