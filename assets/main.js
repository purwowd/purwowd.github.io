(() => {
  "use strict";

  const html = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Intro sequence (gun barrel)
     --------------------------------------------------------------------- */
  const intro = document.getElementById("intro");
  if (html.classList.contains("is-intro") && intro) {
    let finished = false;
    let timer = null;
    let skip = () => {};
    let onKey = () => {};

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      html.classList.remove("is-intro");
      try {
        sessionStorage.setItem("bond-intro", "1");
      } catch (e) {
        /* storage unavailable — intro simply replays next time */
      }
      intro.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchstart", skip);
      window.setTimeout(() => intro.remove(), 800);
    };

    skip = () => finishIntro();

    onKey = (event) => {
      if (["Escape", "Enter", " ", "Tab"].includes(event.key)) skip();
    };

    timer = window.setTimeout(finishIntro, 1650);

    intro.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchstart", skip, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Header state + scroll progress
     --------------------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const progress = document.getElementById("scroll-progress");
  let scrollQueued = false;

  const onScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
      scrollQueued = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------------- */
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");

  if (toggle && menu) {
    const isOpen = () => menu.classList.contains("is-open");
    const pageRegions = [document.getElementById("main"), document.querySelector(".site-footer")].filter(Boolean);

    const setMenu = (open, returnFocus) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
      pageRegions.forEach((region) => region.toggleAttribute("inert", open));
      if (open) {
        menu.removeAttribute("inert");
        const firstLink = menu.querySelector("a");
        if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 120);
      } else {
        menu.setAttribute("inert", "");
        if (returnFocus) toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener("click", () => setMenu(!isOpen(), false));

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false, false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) setMenu(false, true);
    });

    const desktop = window.matchMedia("(min-width: 941px)");
    const onDesktop = (event) => {
      if (event.matches && isOpen()) setMenu(false, false);
    };
    if (typeof desktop.addEventListener === "function") desktop.addEventListener("change", onDesktop);
    else if (typeof desktop.addListener === "function") desktop.addListener(onDesktop);

    document.querySelectorAll(".brand, .header__actions .btn").forEach((link) => {
      link.addEventListener("click", () => {
        if (isOpen()) setMenu(false, false);
      });
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("in"));
    }
  }

  /* ---------------------------------------------------------------------
     Active nav link
     --------------------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  if (navLinks.length && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    }, { rootMargin: "-42% 0px -54% 0px", threshold: 0 });
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------------------------------------------------------------------
     Hero reticle + subtle logo tilt (fine pointers only)
     --------------------------------------------------------------------- */
  const hero = document.querySelector(".hero");
  const reticle = document.querySelector(".hero__reticle");
  const heroLogo = document.querySelector(".hero__logo");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hero && reticle && finePointer && !reduceMotion) {
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let width = 1;
    let height = 1;
    let placed = false;
    let raf = null;

    const tick = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      reticle.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (heroLogo) {
        const nx = cx / width - 0.5;
        const ny = cy / height - 0.5;
        heroLogo.style.transform = `perspective(1000px) rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
      }
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    };
    const kick = () => {
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      tx = event.clientX - rect.left;
      ty = event.clientY - rect.top;
      if (!placed) {
        placed = true;
        cx = tx;
        cy = ty;
      }
      reticle.classList.add("is-active");
      kick();
    });

    hero.addEventListener("pointerleave", () => {
      reticle.classList.remove("is-active");
      tx = width / 2;
      ty = height / 2;
      kick();
    });
  }

  /* ---------------------------------------------------------------------
     Copy email address
     --------------------------------------------------------------------- */
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    const label = copyBtn.querySelector(".copy-label");
    let resetTimer = null;

    const legacyCopy = (text) => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      area.remove();
      return ok;
    };

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch (e) {
        ok = false;
      }
      if (!ok) ok = legacyCopy(email);

      if (label) {
        label.textContent = ok ? "Copied" : "Copy failed";
      }
      copyBtn.classList.toggle("is-copied", ok);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (label) label.textContent = "Copy address";
        copyBtn.classList.remove("is-copied");
      }, 2200);
    });
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
