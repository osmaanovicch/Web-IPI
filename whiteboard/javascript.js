
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const eraserBtn = document.getElementById("eraserBtn");

// ====== Pocetne postavke ======
let drawing = false;
let currentColor = colorPicker.value;
let isErasing = false;

// ====== Funkcije crtanja ======
function startDraw(e) {
  drawing = true;
  draw(e);
}

function endDraw() {
  drawing = false;
  ctx.beginPath();
}

function draw(e) {
  if (!drawing) return;

  const rect = canvas.getBoundingClientRect();

  // Prilagodite polozaj misa velicini ploce
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const clientX = e.clientX ?? e.touches?.[0]?.clientX;
  const clientY = e.clientY ?? e.touches?.[0]?.clientY;

  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  ctx.lineWidth = brushSize.value;
  ctx.lineCap = "round";
  ctx.strokeStyle = isErasing ? "#FFFFFF" : currentColor;

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

// ====== Mouse Events ======
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mouseup", endDraw);
canvas.addEventListener("mousemove", draw);

// ====== Touch Events (mobile/tablet) ======
canvas.addEventListener("touchstart", startDraw);
canvas.addEventListener("touchmove", (e) => {
  draw(e);
  e.preventDefault();
});
canvas.addEventListener("touchend", endDraw);

// ====== Toolbar Logic ======
colorPicker.addEventListener("input", () => {
  currentColor = colorPicker.value;
  isErasing = false;
  eraserBtn.textContent = "Briši";
  eraserBtn.setAttribute("aria-pressed", "false");
});

eraserBtn.addEventListener("click", () => {
  isErasing = !isErasing;
  eraserBtn.textContent = isErasing ? "Piši" : "Briši";
  eraserBtn.setAttribute("aria-pressed", String(isErasing));
});

clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

saveBtn.addEventListener("click", () => {
  const image = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = image;
  link.download = "moj_crtez.png";
  link.click();
});

const pdfBtn = document.getElementById("pdfBtn");
const statusMessage = document.getElementById("boardStatus");

pdfBtn.addEventListener("click", async () => {
  const image = document.createElement("canvas");
  image.width = canvas.width;
  image.height = canvas.height;
  const imageContext = image.getContext("2d");
  imageContext.fillStyle = "#fff";
  imageContext.fillRect(0, 0, image.width, image.height);
  imageContext.drawImage(canvas, 0, 0);

  pdfBtn.disabled = true;
  statusMessage.hidden = true;
  try {
    await html2pdf().set({
      filename: "whiteboard.pdf",
      margin: 10,
      jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
    }).from(image, "canvas").save();
  } catch {
    statusMessage.textContent = "PDF nije snimljen. Provjeri internet vezu i pokušaj ponovo.";
    statusMessage.hidden = false;
  } finally {
    pdfBtn.disabled = false;
  }
});

const emailDialog = document.getElementById("emailDialog");
const recipient = document.getElementById("recipient");

document.getElementById("emailBtn").addEventListener("click", () => emailDialog.showModal());
document.getElementById("cancelEmail").addEventListener("click", () => emailDialog.close());
document.getElementById("emailForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const address = encodeURIComponent(recipient.value.trim()).replace(/%40/g, "@");
  const subject = encodeURIComponent("Whiteboard – IPI Akademija");
  emailDialog.close();
  window.location.href = "mailto:" + address + "?subject=" + subject;
});
