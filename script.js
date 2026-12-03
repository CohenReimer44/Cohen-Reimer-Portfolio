const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
const workTitle = document.querySelector(".work-title");
const workTitleFilter = document.querySelector(".work-title-filter");
const workTitleCount = workTitle.querySelector("sup");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });

    const visibleCount = [...projectCards].filter((card) => !card.hidden).length;
    workTitleFilter.textContent = filter === "all" ? "ALL" : filter.toUpperCase();
    workTitleCount.textContent = String(visibleCount).padStart(2, "0");

    workTitle.classList.remove("is-changing");
    void workTitle.offsetWidth;
    workTitle.classList.add("is-changing");
  });
});
