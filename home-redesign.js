const directions = document.querySelectorAll(".direction");
const directionsBlock = document.querySelector(".directions");
const directionArrow = document.querySelector(".direction-arrow");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sections = document.querySelectorAll(".project-group, .photo-section");
let currentSection;

function updateCurrentSection() {
  const activationLine = Math.min(window.innerHeight * 0.35, 240);
  let nextSection = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top > activationLine) break;
    nextSection = section;
  }

  if (nextSection === currentSection) return;
  currentSection?.classList.remove("is-current");
  currentSection = nextSection;
  currentSection.classList.add("is-current");

  for (const direction of directions) {
    if (direction.dataset.target === currentSection.id) {
      direction.setAttribute("aria-current", "location");
    } else {
      direction.removeAttribute("aria-current");
    }
  }
}

window.addEventListener("scroll", updateCurrentSection, { passive: true });
window.addEventListener("resize", updateCurrentSection);
updateCurrentSection();

directions.forEach((direction) => {
  direction.addEventListener("click", () => {
    const target = document.getElementById(direction.dataset.target);
    if (!target) return;

    const isUx = target.id === "projects-ux";

    directionsBlock?.classList.toggle("has-active", isUx);

    if (directionArrow) {
      directionArrow.classList.remove("is-drawing");
      void directionArrow.getBoundingClientRect();
      if (isUx) directionArrow.classList.add("is-drawing");
    }

    window.setTimeout(() => {
      target.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }, prefersReducedMotion.matches || !isUx ? 0 : 900);
  });
});

const imageViewer = document.querySelector(".image-viewer");
const fullImage = imageViewer.querySelector("img");
const showreel = imageViewer.querySelector("video");
let imageTrigger;

document.querySelectorAll("[data-view-image], [data-view-video]").forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    const opensVideo = trigger.hasAttribute("data-view-video");
    imageViewer.setAttribute("aria-label", opensVideo ? "Showreel" : "Просмотр изображения");
    fullImage.hidden = opensVideo;
    showreel.hidden = !opensVideo;

    if (opensVideo) {
      showreel.muted = true;
      if (!showreel.hasAttribute("src")) showreel.src = trigger.href;
    } else {
      const thumbnail = trigger.querySelector("img");
      fullImage.src = trigger.href || thumbnail.currentSrc || thumbnail.src;
      fullImage.alt = thumbnail.alt;
    }

    imageTrigger = trigger;
    imageViewer.showModal();
  });
});

imageViewer.addEventListener("click", (event) => {
  if (event.target === imageViewer) imageViewer.close();
});

imageViewer.addEventListener("close", () => {
  if (!showreel.hidden) showreel.pause();
  imageTrigger?.focus({ preventScroll: true });
});
