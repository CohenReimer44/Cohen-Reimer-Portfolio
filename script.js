const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = [...document.querySelectorAll(".project-card")];
const projectGrid = document.querySelector(".project-grid");
const workTitle = document.querySelector(".work-title");
const workTitleFilter = document.querySelector(".work-title-filter");
const workTitleCount = workTitle.querySelector("sup");
const lightbox = document.querySelector(".lightbox");
const lightboxContent = lightbox.querySelector(".lightbox-content");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const categoryOrder = ["video", "design", "photo", "drawing", "animation"];
const cardsByCategory = new Map(categoryOrder.map((category) => [
  category,
  projectCards.filter((card) => card.dataset.category === category)
]));
const maxCategorySize = Math.max(...[...cardsByCategory.values()].map((cards) => cards.length));

for (let index = 0; index < maxCategorySize; index += 1) {
  categoryOrder.forEach((category) => {
    const card = cardsByCategory.get(category)[index];
    if (card) projectGrid.append(card);
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

projectCards.forEach((card) => {
  const artwork = card.querySelector(".artwork");
  const title = card.querySelector(".project-info h3").textContent.trim();
  const image = artwork.querySelector("img");
  const video = artwork.querySelector("video");
  const openButton = document.createElement("button");

  openButton.className = "work-open";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `Open ${title} full screen`);
  artwork.append(openButton);

  if (image) {
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
  }

  if (video) {
    video.controls = false;
    video.autoplay = false;
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;

    const playPreview = () => {
      if (reducedMotion) return;
      const playback = video.play();
      if (playback) {
        playback.catch((error) => {
          if (error.name !== "AbortError") {
            console.error(`Could not play animation preview: ${title}`, error);
          }
        });
      }
    };
    const stopPreview = () => {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
    };

    openButton.addEventListener("pointerenter", playPreview);
    openButton.addEventListener("pointerleave", stopPreview);
    openButton.addEventListener("focus", playPreview);
    openButton.addEventListener("blur", stopPreview);
    openButton.addEventListener("click", stopPreview);
  }

  openButton.addEventListener("click", () => {
    let media;

    if (card.dataset.videoSrc) {
      const videoUrl = new URL(card.dataset.videoSrc);
      videoUrl.searchParams.set("autoplay", "1");
      videoUrl.searchParams.set("controls", "1");

      media = document.createElement("iframe");
      media.src = videoUrl.toString();
      media.title = title;
      media.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      media.referrerPolicy = "strict-origin-when-cross-origin";
      media.allowFullscreen = true;
    } else if (video) {
      media = video.cloneNode(true);
      media.controls = true;
      media.autoplay = true;
      media.removeAttribute("aria-hidden");
      media.removeAttribute("tabindex");
      media.preload = "auto";
    } else if (image) {
      media = document.createElement("img");
      media.src = image.currentSrc || image.src;
      media.alt = title;
    } else {
      throw new Error(`No preview media found for portfolio work: ${title}`);
    }

    media.classList.add("lightbox-media");
    lightboxContent.replaceChildren(media);
    lightbox.showModal();
    lightboxClose.focus();
  });
});

lightboxClose.addEventListener("click", () => lightbox.close());

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    lightbox.close();
  }
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target === lightboxContent) lightbox.close();
});

lightbox.addEventListener("close", () => {
  const video = lightboxContent.querySelector("video");
  if (video) video.pause();
  projectCards.forEach((card) => {
    const preview = card.querySelector("video");
    if (preview) {
      preview.pause();
      if (preview.readyState > 0) preview.currentTime = 0;
    }
  });
  lightboxContent.replaceChildren();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach((card) => {
      card.hidden = card.dataset.category !== button.dataset.filter;
    });

    const visibleCount = projectCards.filter((card) => !card.hidden).length;
    workTitleFilter.textContent = button.dataset.title;
    workTitleCount.textContent = String(visibleCount).padStart(2, "0");

    workTitle.classList.remove("is-changing");
    void workTitle.offsetWidth;
    workTitle.classList.add("is-changing");
  });
});
