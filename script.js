const STORAGE_KEY = "bioStackLinks";
const THEME_KEY = "bioStackTheme";
const VERIFIED_THRESHOLD = 1000;

const linkForm = document.querySelector("#linkForm");
const titleInput = document.querySelector("#linkTitle");
const urlInput = document.querySelector("#linkUrl");
const errorMessage = document.querySelector("#errorMessage");
const linksPreview = document.querySelector("#linksPreview");
const linkCount = document.querySelector("#linkCount");
const storageStatus = document.querySelector("#storageStatus");
const followersCount = document.querySelector("#followersCount");
const verifiedBadge = document.querySelector("#verifiedBadge");
const themeToggle = document.querySelector("#themeToggle");

let links = [];
let followerTotal = Number(followersCount.textContent);

const urlPattern =
  /^https:\/\/[\w\-]+(\.[\w\-]+)+([\w\-.,@?^=%&:/~+#]*[\w\-@?^=%&/~+#])?$/;

function saveLinks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
  storageStatus.textContent = "Saved";
}

function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

function loadLinks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      links = parsed;
    }
  } catch (error) {
    console.warn("Invalid stored link data", error);
  }
}

function loadTheme() {
  const storedTheme = localStorage.getItem(THEME_KEY);
  if (storedTheme === "dark" || storedTheme === "light") {
    document.documentElement.dataset.theme = storedTheme;
    themeToggle.textContent =
      storedTheme === "dark" ? "Light Mode" : "Dark Mode";
  }
}

function updateBadge() {
  const shouldShow = followerTotal >= VERIFIED_THRESHOLD;
  verifiedBadge.classList.toggle("hidden", !shouldShow);
}

function updateLinkSummary() {
  linkCount.textContent = links.length;
}

function createLinkCard(link, index) {
  return `
    <div class="link-card" data-index="${index}">
      <div class="link-info">
        <strong>${link.title}</strong>
        <a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.url}</a>
      </div>
      <div class="link-action">
        <a href="${link.url}" target="_blank" rel="noopener noreferrer">Open</a>
        <button class="remove-button" type="button" data-remove="${index}">Remove</button>
      </div>
    </div>
  `;
}

function renderLinks() {
  if (links.length === 0) {
    linksPreview.innerHTML =
      '<p class="panel-copy">No links yet. Add your first profile URL to see it here.</p>';
    updateLinkSummary();
    return;
  }

  linksPreview.innerHTML = links
    .map((link, index) => createLinkCard(link, index))
    .join("");

  updateLinkSummary();
}

function validateLink(title, url) {
  if (!title.trim() || !url.trim()) {
    return "Both title and URL are required.";
  }
  if (!urlPattern.test(url)) {
    return "URL must be valid and include https://";
  }
  return "";
}

function clearForm() {
  titleInput.value = "";
  urlInput.value = "";
  errorMessage.textContent = "";
}

function handleFormSubmit(event) {
  event.preventDefault();

  const title = titleInput.value;
  const url = urlInput.value;
  const error = validateLink(title, url);

  if (error) {
    errorMessage.textContent = error;
    return;
  }

  const newLink = { title: title.trim(), url: url.trim() };
  links.push(newLink);
  renderLinks();
  saveLinks();
  clearForm();
}

function handleLinkActions(event) {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;

  const index = Number(removeButton.dataset.remove);
  if (Number.isNaN(index)) return;

  links = links.filter((_, itemIndex) => itemIndex !== index);
  renderLinks();
  saveLinks();
}

function handleThemeToggle() {
  const currentTheme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  themeToggle.textContent = nextTheme === "dark" ? "Light Mode" : "Dark Mode";
  saveTheme(nextTheme);
}

function initializeApp() {
  loadTheme();
  loadLinks();
  renderLinks();
  updateBadge();

  linkForm.addEventListener("submit", handleFormSubmit);
  linksPreview.addEventListener("click", handleLinkActions);
  themeToggle.addEventListener("click", handleThemeToggle);
}

initializeApp();
