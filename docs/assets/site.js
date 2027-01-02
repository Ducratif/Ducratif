"use strict";

document.documentElement.classList.add("has-js");

const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#navigation");
function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("enter-view");
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.17 });
  for (const block of document.querySelectorAll(".mod-card, .universe-card, .community-panel")) reveal.observe(block);
}

const catalogue = document.querySelector("[data-catalogue]");
if (catalogue) {
  const search = catalogue.querySelector("[data-search]");
  const filterButtons = [...catalogue.querySelectorAll("[data-filter]")];
  const cards = [...catalogue.querySelectorAll("[data-card]")];
  const empty = catalogue.querySelector("[data-empty]");
  const count = catalogue.querySelector("[data-count]");
  let filter = "all";
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const searchableCards = cards.map((card) => ({
    card, text: normalize(card.querySelector(".mod-copy").textContent), group: card.dataset.group,
  }));
  function applyFilters() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { card, text, group } of searchableCards) {
      const matches = (filter === "all" || group === filter) && words.every((word) => text.includes(word));
      card.hidden = !matches;
      if (matches) visible++;
    }
    empty.hidden = visible !== 0;
    count.textContent = counted(visible,'script trouvé|scripts trouvés','script found|scripts found','скрипт найден|скрипта найдено|скриптов найдено');
  }
  function selectFilter(value) {
    filter = value;
    for (const button of filterButtons) button.setAttribute("aria-pressed", String(button.dataset.filter === value));
    applyFilters();
  }
  search.addEventListener("input", applyFilters);
  for (const button of filterButtons) button.addEventListener("click", () => selectFilter(button.dataset.filter));
  catalogue.querySelector("[data-reset]").addEventListener("click", () => {
    search.value = "";
    selectFilter("all");
    search.focus();
  });
  catalogue.querySelector("[data-tools]").hidden = false;
  applyFilters();
}

for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard) continue;
  const block = document.getElementById(button.dataset.copy);
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(block.textContent.trim());
      button.textContent = dd("Copié","Copied","Скопировано");
    } catch {
      button.textContent = dd("Copie indisponible","Could not copy","Не удалось скопировать");
    }
    window.setTimeout(() => { button.textContent = dd("Copier","Copy","Копировать"); }, 1800);
  });
}
