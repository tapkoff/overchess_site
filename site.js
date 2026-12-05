const clock = document.querySelector("time");
const digits = value => String(value).padStart(2, "0");

function updateClock() {
  const now = new Date();
  const time = [now.getHours(), now.getMinutes()].map(digits).join(":");
  const date = [now.getMonth() + 1, now.getDate(), now.getFullYear() % 100].map(digits).join("/");
  clock.textContent = time + " " + date;
  clock.dateTime = now.toISOString();
  setTimeout(updateClock, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
}
updateClock();

const activeWindow = document.querySelector("#active-window");
for (const panel of document.querySelectorAll(".window")) {
  const activate = () => { activeWindow.textContent = panel.getAttribute("aria-label"); };
  for (const event of ["pointerenter", "pointerdown", "focusin"]) {
    panel.addEventListener(event, activate);
  }
}

const webWindow = document.querySelector(".web");
window.addEventListener("resize", () => {
  if (!webWindow.getClientRects().length) activeWindow.textContent = "OVERCHESS Mobile";
});

async function loadLatestRelease() {
  const download = document.querySelector("#download");
  const version = document.querySelector("#release-version");
  const endpoint = "https://api.github.com/repos/tapkoff/overchess_mobile/releases/latest";

  try {
    const response = await fetch(endpoint);
    if (!response.ok) return;
    const release = await response.json();
    const releaseName = release.name?.trim() || release.tag_name;
    if (!releaseName) return;

    version.textContent = "(" + releaseName + ")";
    version.hidden = false;
    const apks = (release.assets ?? []).filter(asset =>
      /\.apk$/i.test(asset.name) && asset.browser_download_url
    );
    const apk = apks.find(asset => /arm64|aarch64/i.test(asset.name)) ?? apks[0];
    if (!apk) return;
    download.href = apk.browser_download_url;
    download.removeAttribute("aria-disabled");
  } catch {
  }
}
loadLatestRelease();

const screenshots = ["shot", "shot2", "shot3", "shot5", "shot7", "shot8",
  "shot9", "shot13", "shot15", "shot18"];
const preview = document.querySelector(".screenshot-preview");
const dialog = document.querySelector(".screenshot-dialog");
const counts = document.querySelectorAll(".screenshot-count");
let currentScreenshot = 0;

function showScreenshot(index) {
  currentScreenshot = (index + screenshots.length) % screenshots.length;
  const number = currentScreenshot + 1;
  const source = "assets/screenshots/" + screenshots[currentScreenshot] + ".webp";
  const position = number + " of " + screenshots.length;
  preview.href = source;
  preview.setAttribute("aria-label", "Enlarge screenshot " + position);
  for (const img of [preview.querySelector("img"), dialog.querySelector("img")]) {
    img.src = source;
    img.alt = "OVERCHESS gameplay screenshot " + position;
  }
  for (const count of counts) count.textContent = number + " / " + screenshots.length;
}

for (const [selector, step] of [[".screenshot-prev", -1], [".screenshot-next", 1]]) {
  for (const button of document.querySelectorAll(selector)) {
    button.addEventListener("click", () => showScreenshot(currentScreenshot + step));
  }
}
preview.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showScreenshot(currentScreenshot);
  dialog.showModal();
});
function isOutsideDialog(event) {
  const {left, top, right, bottom} = dialog.getBoundingClientRect();
  return event.target === dialog && (event.clientX < left || event.clientX >= right ||
    event.clientY < top || event.clientY >= bottom);
}

let pressedBackdrop = false;
dialog.addEventListener("pointerdown", event => {
  pressedBackdrop = event.isPrimary && event.button === 0 && isOutsideDialog(event);
});
dialog.addEventListener("pointercancel", () => { pressedBackdrop = false; });
dialog.addEventListener("click", event => {
  if (pressedBackdrop && isOutsideDialog(event)) dialog.close();
  pressedBackdrop = false;
});
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showScreenshot(currentScreenshot + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
