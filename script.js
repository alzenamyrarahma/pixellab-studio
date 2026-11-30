feather.replace();

// 1. ANIMASI SCROLL INTERAKTIF (AOS)
AOS.init({
  duration: 750,
  once: false,
  mirror: true,
  offset: 60,
});

// 2. GARIS PROGRES SCROLL DI ATAS LAYAR
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;
  document.getElementById("scroll-progress").style.width = `${scrollPercent}%`;
});

const targetImage = document.getElementById("target-image");
const cssCode = document.getElementById("css-code");
const modalCssCode = document.getElementById("modal-css-code");
const fileNameDisplay = document.getElementById("file-name");

// 3. TOAST NOTIFICATION
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// 4. POP-UP SEARCH BAR DI NAVBAR
const searchBtn = document.getElementById("search-btn");
const searchForm = document.getElementById("search-form");
const searchBox = document.getElementById("search-box");

searchBtn.addEventListener("click", (e) => {
  e.preventDefault();
  searchForm.classList.toggle("active");
  searchBox.focus();
});

document.addEventListener("click", (e) => {
  if (!searchBtn.contains(e.target) && !searchForm.contains(e.target)) {
    searchForm.classList.remove("active");
  }
});

searchBox.addEventListener("input", function () {
  const keyword = this.value.toLowerCase();
  const cards = document.querySelectorAll(".preset-card");
  cards.forEach((card) => {
    const name = card.getAttribute("data-name");
    card.style.display = name.includes(keyword) ? "block" : "none";
  });
  if (keyword.length > 0) {
    document.getElementById("presets").scrollIntoView({ behavior: "smooth" });
  }
});

// 5. UPLOAD, GANTI & HAPUS FOTO
const DEFAULT_IMAGE_SRC = "assets/image.png";
const DEFAULT_IMAGE_NAME = "sample-preview.png";

const uploadInput = document.getElementById("upload-photo");
const uploadBtnText = document.getElementById("upload-btn-text");
const btnDeletePhoto = document.getElementById("btn-delete-photo");

uploadInput.addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      targetImage.src = e.target.result;
      fileNameDisplay.textContent = file.name;
      uploadBtnText.textContent = "Ganti Foto";
      showToast(`Foto "${file.name}" siap diedit!`);
    };
    reader.readAsDataURL(file);
  }
});

btnDeletePhoto.addEventListener("click", () => {
  targetImage.src = DEFAULT_IMAGE_SRC;
  fileNameDisplay.textContent = DEFAULT_IMAGE_NAME;
  uploadInput.value = "";
  uploadBtnText.textContent = "Upload Foto";
  showToast("Foto dihapus, kembali ke gambar contoh.");
});

// 6. PENGATURAN SLIDER WARNA REAL-TIME
const sliders = {
  brightness: document.getElementById("brightness"),
  contrast: document.getElementById("contrast"),
  saturate: document.getElementById("saturate"),
  grayscale: document.getElementById("grayscale"),
  blur: document.getElementById("blur"),
};

const values = {
  brightness: document.getElementById("val-brightness"),
  contrast: document.getElementById("val-contrast"),
  saturate: document.getElementById("val-saturate"),
  grayscale: document.getElementById("val-grayscale"),
  blur: document.getElementById("val-blur"),
};

let currentFilterString =
  "brightness(100%) contrast(100%) saturate(100%) grayscale(0%) blur(0px)";

function updateFilter() {
  const b = sliders.brightness.value;
  const c = sliders.contrast.value;
  const s = sliders.saturate.value;
  const g = sliders.grayscale.value;
  const bl = sliders.blur.value;

  values.brightness.textContent = `${b}%`;
  values.contrast.textContent = `${c}%`;
  values.saturate.textContent = `${s}%`;
  values.grayscale.textContent = `${g}%`;
  values.blur.textContent = `${bl}px`;

  currentFilterString = `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${g}%) blur(${bl}px)`;
  targetImage.style.filter = currentFilterString;
  cssCode.textContent = currentFilterString;
  modalCssCode.textContent = currentFilterString;
}

Object.values(sliders).forEach((slider) =>
  slider.addEventListener("input", updateFilter),
);

function applyPreset(b, c, s, g, bl, presetName) {
  sliders.brightness.value = b;
  sliders.contrast.value = c;
  sliders.saturate.value = s;
  sliders.grayscale.value = g;
  sliders.blur.value = bl;
  updateFilter();
  showToast(`Preset "${presetName}" diterapkan!`);
}

document.getElementById("btn-reset").addEventListener("click", () => {
  applyPreset(100, 100, 100, 0, 0, "Original");
});

// 7. DOWNLOAD FOTO HASIL EDIT (HTML5 CANVAS)
document.getElementById("btn-download-photo").addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = targetImage.naturalWidth || 800;
  canvas.height = targetImage.naturalHeight || 600;

  ctx.filter = currentFilterString;
  ctx.drawImage(targetImage, 0, 0, canvas.width, canvas.height);

  const link = document.createElement("a");
  link.download = `edited-${fileNameDisplay.textContent}`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  showToast("Foto hasil edit berhasil diunduh!");
  closeAllModals();
});

// 8. POP-UP MODAL DETAIL PRESET & EXPORT FOTO
const resultModal = document.getElementById("result-modal");
const detailModal = document.getElementById("preset-detail-modal");
let selectedPresetData = null;

function openPresetModal(title, desc, b, c, s, g, bl) {
  selectedPresetData = { title, b, c, s, g, bl };
  document.getElementById("modal-preset-title").innerHTML =
    `<i data-feather="sliders"></i> Preset: ${title}`;
  document.getElementById("modal-preset-desc").textContent = desc;
  document.getElementById("modal-preset-specs").innerHTML = `
    <span>Brightness: ${b}%</span>
    <span>Contrast: ${c}%</span>
    <span>Saturate: ${s}%</span>
    <span>Grayscale: ${g}%</span>
    <span>Blur: ${bl}px</span>
  `;
  document.getElementById("modal-preset-code").textContent =
    `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${g}%) blur(${bl}px)`;
  feather.replace();
  detailModal.classList.add("active");
}

document
  .getElementById("btn-apply-from-modal")
  .addEventListener("click", () => {
    if (selectedPresetData) {
      const { b, c, s, g, bl, title } = selectedPresetData;
      applyPreset(b, c, s, g, bl, title);
      closeAllModals();
      document.getElementById("home").scrollIntoView({ behavior: "smooth" });
    }
  });

function closeAllModals() {
  resultModal.classList.remove("active");
  detailModal.classList.remove("active");
}

[
  document.getElementById("btn-open-modal"),
  document.getElementById("btn-export-modal"),
].forEach((btn) => {
  btn.addEventListener("click", () => resultModal.classList.add("active"));
});

window.addEventListener("click", (e) => {
  if (e.target === resultModal || e.target === detailModal) closeAllModals();
});

document.getElementById("btn-copy").addEventListener("click", () => {
  navigator.clipboard.writeText(cssCode.textContent);
  showToast("Parameter warna disalin!");
});

document.getElementById("btn-modal-copy").addEventListener("click", () => {
  navigator.clipboard.writeText(modalCssCode.textContent);
  showToast("Setelan warna berhasil disalin!");
});
