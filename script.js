const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const uploadPanel = document.getElementById("uploadPanel");
const fileList = document.getElementById("fileList");
const dropTitle = document.getElementById("dropTitle");
const dropText = document.getElementById("dropText");
const shareButton = document.getElementById("shareButton");
const toast = document.getElementById("toast");
const linkOption = document.getElementById("linkOption");
const emailOption = document.getElementById("emailOption");

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function showFiles(files) {
  if (!files.length) return;

  fileList.innerHTML = "";
  Array.from(files).slice(0, 5).forEach((file) => {
    const item = document.createElement("div");
    item.className = "file-item";

    const extension = (file.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase();
    item.innerHTML = `
      <span class="file-item-icon">${extension}</span>
      <span class="file-item-name"></span>
      <span class="file-item-size">${formatBytes(file.size)}</span>
    `;
    item.querySelector(".file-item-name").textContent = file.name;
    fileList.appendChild(item);
  });

  fileList.hidden = false;
  dropTitle.textContent = files.length === 1 ? files[0].name : `${files.length} archivos seleccionados`;
  dropText.textContent = "Haz clic para cambiar los archivos";
}

fileInput.addEventListener("change", (event) => showFiles(event.target.files));

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
    uploadPanel.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragging");
    uploadPanel.classList.remove("dragging");
  });
});

dropZone.addEventListener("drop", (event) => showFiles(event.dataTransfer.files));

function selectOption(selected, other) {
  selected.classList.add("active");
  other.classList.remove("active");
}

linkOption.addEventListener("click", () => selectOption(linkOption, emailOption));
emailOption.addEventListener("click", () => selectOption(emailOption, linkOption));

shareButton.addEventListener("click", () => {
  const files = fileInput.files;
  if (!files.length) {
    fileInput.click();
    return;
  }

  shareButton.querySelector("span").textContent = "Creando enlace...";
  shareButton.disabled = true;

  window.setTimeout(() => {
    shareButton.querySelector("span").textContent = "Enlace listo para compartir";
    shareButton.disabled = false;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2800);
  }, 700);
});
