"use strict";

const EMAIL_ADDRESS = "macha.madhavi@example.com"; // Replace with your preferred contact email.

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

function closeMenu() {
  if (!menuToggle || !navigation) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && !navigation.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

const skillTabs = Array.from(document.querySelectorAll(".skill-tab"));
const skillCards = Array.from(document.querySelectorAll(".skill-card"));
const skillGrid = document.querySelector("#skill-grid");

function filterSkills(selectedTab, shouldFocus) {
  const filter = selectedTab.dataset.filter;
  skillTabs.forEach((tab) => {
    const isSelected = tab === selectedTab;
    tab.classList.toggle("is-active", isSelected);
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
  });
  if (skillGrid) skillGrid.setAttribute("aria-labelledby", selectedTab.id);

  skillCards.forEach((card) => {
    const shouldShow = filter === "all" || card.dataset.category === filter;
    if (shouldShow) {
      card.hidden = false;
      card.classList.remove("is-filtered");
      card.setAttribute("aria-hidden", "false");
    } else {
      card.classList.add("is-filtered");
      card.setAttribute("aria-hidden", "true");
      window.setTimeout(() => {
        if (card.getAttribute("aria-hidden") === "true") card.hidden = true;
      }, 210);
    }
  });

  if (shouldFocus) selectedTab.focus();
}

skillTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => filterSkills(tab, false));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % skillTabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + skillTabs.length) % skillTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = skillTabs.length - 1;
    if (nextIndex !== index) {
      event.preventDefault();
      filterSkills(skillTabs[nextIndex], true);
    }
  });
});

const toast = document.querySelector("#toast");
let toastTimeout;

function copyTextFallback(value) {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.setAttribute("aria-hidden", "true");
  field.tabIndex = -1;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

const copyEmailButton = document.querySelector("#copy-email");
if (copyEmailButton) {
  copyEmailButton.addEventListener("click", async () => {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error("Clipboard access requires a secure context.");
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      showToast("Email address copied to clipboard.");
    } catch (error) {
      const copied = copyTextFallback(EMAIL_ADDRESS);
      showToast(copied ? "Email address copied to clipboard." : `Copy unavailable — email me at ${EMAIL_ADDRESS}`);
    }
  });
}

const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");
if (contactForm && formFeedback) {
  contactForm.addEventListener("input", () => {
    formFeedback.textContent = "";
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    if (!name) {
      contactForm.elements.namedItem("name").focus();
      return;
    }
    formFeedback.textContent = `Thanks, ${name}! This demo form doesn't send messages yet. Please email ${EMAIL_ADDRESS} directly.`;
    contactForm.reset();
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

const revealElements = Array.from(document.querySelectorAll(".reveal"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function reveal(element) {
  element.classList.add("is-visible");
  revealObserver?.unobserve(element);
}

let revealObserver;
if ("IntersectionObserver" in window && !reducedMotion) {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) reveal(entry.target);
    });
  }, { rootMargin: "0px 0px 80px 0px", threshold: 0.01 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

function revealAnchorTarget() {
  const id = window.location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(decodeURIComponent(id));
  if (!target) return;
  [target, ...target.querySelectorAll(".reveal")].forEach((element) => {
    if (element.matches(".reveal")) reveal(element);
  });
}

window.addEventListener("hashchange", revealAnchorTarget);
if (window.location.hash) {
  window.requestAnimationFrame(revealAnchorTarget);
  window.setTimeout(revealAnchorTarget, 350);
}
