"use strict";

document.body.classList.add("has-js");

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const progressBar = document.querySelector(".scroll-progress span");
const backToTop = document.querySelector(".back-to-top");
const toast = document.querySelector(".toast");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector(".lightbox-caption");
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
let activePhotoIndex = 0;
let toastTimer;
let scrollFrame = 0;

function setMenuOpen(isOpen) {
  nav.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
    if (lightbox.open) lightbox.close();
    return;
  }
  if (!lightbox.open) return;
  if (event.key === "ArrowRight") showPhoto(activePhotoIndex + 1);
  if (event.key === "ArrowLeft") showPhoto(activePhotoIndex - 1);
});

function showPhoto(index) {
  activePhotoIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activePhotoIndex];
  const image = item.querySelector("img");
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = `Photo ${activePhotoIndex + 1} of ${galleryItems.length}`;
}

galleryItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    showPhoto(index);
    lightbox.showModal();
  });
});

lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.querySelector(".previous").addEventListener("click", () => showPhoto(activePhotoIndex - 1));
lightbox.querySelector(".next").addEventListener("click", () => showPhoto(activePhotoIndex + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelector(".share-button").addEventListener("click", async () => {
  const shareData = {
    title: document.title,
    text: "Tharaga Empire Construction Company — Soweto",
    url: location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== "AbortError") showToast("Unable to share right now.");
    }
    return;
  }

  if (!navigator.clipboard) {
    showToast("Copy this page link from your browser to share.");
    return;
  }

  try {
    await navigator.clipboard.writeText(location.href);
    showToast("Page link copied to clipboard.");
  } catch {
    showToast("Unable to copy the link. Copy it from your browser address bar.");
  }
});

function updateScrollUI() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  backToTop.classList.toggle("visible", window.scrollY > 420);
  scrollFrame = 0;
}

window.addEventListener("scroll", () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollUI);
}, { passive: true });

backToTop.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});
updateScrollUI();

document.querySelector("#year").textContent = new Date().getFullYear();

const revealElements = document.querySelectorAll(
  ".hero-grid, .photo-head, .gallery-item, .info-item, .content-grid, .review-score, .review-copy, .contact-card"
);
revealElements.forEach((element) => element.classList.add("reveal"));

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));

  const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function setActiveSection(sectionId) {
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${sectionId}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  const sectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries.filter((entry) => entry.isIntersecting);
    if (visibleSections.length) {
      visibleSections.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      setActiveSection(visibleSections[0].target.id);
    }
  }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.15, 0.35, 0.6] });

  sections.forEach((section) => sectionObserver.observe(section));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
