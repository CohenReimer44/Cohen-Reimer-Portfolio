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
const heroTitle = document.querySelector(".hero-title-wrap");
const heroTitleObject = heroTitle.querySelector(".hero-title-object");
const titleFace = heroTitleObject.querySelector("h1");
const hoverTiltEnabled = !reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

for (let depth = 1; depth <= 64; depth += 1) {
  const layer = titleFace.cloneNode(true);

  layer.classList.add("title-depth-layer");
  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("role", "presentation");
  layer.setAttribute("inert", "");
  layer.style.setProperty("--title-depth", `${depth * -1}px`);
  layer.style.setProperty("--title-depth-color", "var(--logo-depth)");
  heroTitleObject.insertBefore(layer, titleFace);
}

let spinX = -3;
let spinY = -8;
let dragging = false;
let activePointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;
let lastPointerTime = 0;
let velocityX = 0;
let velocityY = 0;
let lastFrameTime = 0;
let inertiaFrame = 0;

const applySpin = () => {
  heroTitle.style.setProperty("--title-spin-x", `${spinX.toFixed(2)}deg`);
  heroTitle.style.setProperty("--title-spin-y", `${spinY.toFixed(2)}deg`);
};
const clearHoverTilt = () => {
  heroTitle.style.removeProperty("--title-hover-x");
  heroTitle.style.removeProperty("--title-hover-y");
  heroTitle.style.removeProperty("--title-move-x");
  heroTitle.style.removeProperty("--title-move-y");
  heroTitle.style.removeProperty("--title-sheen-position");
};
const stopInertia = () => {
  if (inertiaFrame) cancelAnimationFrame(inertiaFrame);
  inertiaFrame = 0;
  velocityX = 0;
  velocityY = 0;
  heroTitle.classList.remove("is-spinning");
};
const animateSpin = (time) => {
  const elapsed = Math.min(time - lastFrameTime, 32);
  lastFrameTime = time;
  spinX += velocityX * elapsed;
  spinY += velocityY * elapsed;
  applySpin();

  const friction = Math.pow(.94, elapsed / 16.67);
  velocityX *= friction;
  velocityY *= friction;

  if (Math.max(Math.abs(velocityX), Math.abs(velocityY)) < .008) {
    stopInertia();
    return;
  }

  inertiaFrame = requestAnimationFrame(animateSpin);
};
const finishDrag = (event, allowInertia) => {
  if (!dragging || event.pointerId !== activePointerId) return;

  dragging = false;
  activePointerId = null;
  heroTitle.classList.remove("is-dragging");
  if (heroTitle.hasPointerCapture(event.pointerId)) heroTitle.releasePointerCapture(event.pointerId);

  if (allowInertia && !reducedMotion && Math.max(Math.abs(velocityX), Math.abs(velocityY)) >= .02) {
    lastFrameTime = performance.now();
    heroTitle.classList.add("is-spinning");
    inertiaFrame = requestAnimationFrame(animateSpin);
  } else {
    velocityX = 0;
    velocityY = 0;
  }
};

heroTitle.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;

  stopInertia();
  dragging = true;
  activePointerId = event.pointerId;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  lastPointerTime = event.timeStamp;
  clearHoverTilt();
  heroTitle.classList.add("is-dragging");
  heroTitle.setPointerCapture(event.pointerId);
  event.preventDefault();
});

heroTitle.addEventListener("pointermove", (event) => {
  if (dragging && event.pointerId === activePointerId) {
    const elapsed = Math.max(1, event.timeStamp - lastPointerTime);
    const deltaX = event.clientX - lastPointerX;
    const deltaY = event.clientY - lastPointerY;

    spinY += deltaX * .65;
    spinX -= deltaY * .65;
    velocityY = deltaX / elapsed * .24;
    velocityX = -deltaY / elapsed * .24;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    lastPointerTime = event.timeStamp;
    applySpin();
  }
});

if (hoverTiltEnabled) {
  document.addEventListener("pointermove", (event) => {
    if (dragging) return;
    const x = Math.max(0, Math.min(1, event.clientX / window.innerWidth));
    const y = Math.max(0, Math.min(1, event.clientY / window.innerHeight));

    heroTitle.style.setProperty("--title-hover-x", `${((0.5 - y) * 16).toFixed(2)}deg`);
    heroTitle.style.setProperty("--title-hover-y", `${((x - 0.5) * 20).toFixed(2)}deg`);
    heroTitle.style.setProperty("--title-move-x", `${((x - 0.5) * 12).toFixed(2)}px`);
    heroTitle.style.setProperty("--title-move-y", `${((y - 0.5) * 8).toFixed(2)}px`);
    heroTitle.style.setProperty("--title-sheen-position", `${(x * 100).toFixed(1)}%`);
  });
  window.addEventListener("blur", clearHoverTilt);
}

heroTitle.addEventListener("pointerup", (event) => finishDrag(event, true));
heroTitle.addEventListener("pointercancel", (event) => finishDrag(event, false));

heroTitle.addEventListener("keydown", (event) => {
  const rotationStep = 15;
  if (event.key === "ArrowLeft") spinY -= rotationStep;
  else if (event.key === "ArrowRight") spinY += rotationStep;
  else if (event.key === "ArrowUp") spinX -= rotationStep;
  else if (event.key === "ArrowDown") spinX += rotationStep;
  else return;

  event.preventDefault();
  stopInertia();
  applySpin();
});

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
      media.src = image.dataset.fullSrc || image.currentSrc || image.src;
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
    projectGrid.hidden = false;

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
