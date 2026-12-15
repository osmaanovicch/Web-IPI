const board = document.getElementById("board");
const statusMessage = document.getElementById("boardStatus");
const pdfButton = document.getElementById("pdfBtn");
const storageKey = "visionBoardItems";
const colors = ["color1", "color2", "color3", "color4", "color5", "color6"];

// Primjeri slika i citata
const sampleImages = [
  "slike/slika1.png",
  "slike/slika2.png",
  "slike/slika3.png",
  "slike/slika4.png"
];

const sampleQuotes = [
  "“Svaka dovoljno napredna tehnologija jednaka je magiji.” –Arthur C. Clarke ",
  "“Tehnologija je riječ koja opisuje nešto što još ne funkcionira.” - Douglas Adams",
  "“Ne osnivate zajednice. Zajednice već postoje. Pitanje koje treba postaviti je kako im možete pomoći da budu bolje.”– Mark Zuckerberg"
];

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function positionItem(item, x, y) {
  const maxX = Math.max(0, board.clientWidth - item.offsetWidth);
  const maxY = Math.max(0, board.clientHeight - item.offsetHeight);
  item.style.left = Math.max(0, Math.min(x, maxX)) + "px";
  item.style.top = Math.max(0, Math.min(y, maxY)) + "px";
}

function addItem(data) {
  const item = document.createElement("div");
  item.dataset.type = data.type;
  item.classList.add("board-item");

  if (data.type === "image") {
    if (!sampleImages.includes(data.src)) return;
    item.classList.add("pinned-img");
    const image = document.createElement("img");
    image.src = data.src;
    image.alt = "Slika iz vježbe";
    image.draggable = false;
    item.appendChild(image);
    image.addEventListener("load", () => positionItem(item, item.offsetLeft, item.offsetTop));
  } else {
    item.classList.add(data.type);
    if (data.type === "note") item.classList.add(data.color);
    const content = document.createElement("div");
    content.className = "item-content";
    content.contentEditable = "plaintext-only";
    content.textContent = data.text;
    item.appendChild(content);
  }

  const tools = document.createElement("div");
  tools.className = "item-tools";
  tools.dataset.html2canvasIgnore = "";

  const move = document.createElement("button");
  move.type = "button";
  move.className = "move-btn";
  move.textContent = "Pomjeri";
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", "Obriši stavku");
  remove.addEventListener("click", () => item.remove());
  tools.append(move, remove);
  item.appendChild(tools);
  board.appendChild(item);
  positionItem(item, data.x, data.y);

  move.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    move.setPointerCapture(event.pointerId);
    const x = event.clientX - item.offsetLeft;
    const y = event.clientY - item.offsetTop;
    move.onpointermove = next => positionItem(item, next.clientX - x, next.clientY - y);
  });
  move.addEventListener("lostpointercapture", () => { move.onpointermove = null; });
}

function addNewItem(data) {
  addItem({ ...data, x: Math.random() * board.clientWidth * .65, y: Math.random() * 240 });
}

document.getElementById("addNoteBtn").addEventListener("click", () => {
  addNewItem({ type: "note", color: randomItem(colors), text: "Napiši nešto..." });
});
document.getElementById("addQuoteBtn").addEventListener("click", () => {
  addNewItem({ type: "quote", text: randomItem(sampleQuotes) });
});
document.getElementById("addImageBtn").addEventListener("click", () => {
  addNewItem({ type: "image", src: randomItem(sampleImages) });
});

document.getElementById("saveBtn").addEventListener("click", () => {
  const items = Array.from(board.children, item => ({
    type: item.dataset.type,
    color: colors.find(color => item.classList.contains(color)),
    text: item.querySelector(".item-content")?.innerText,
    src: item.querySelector("img")?.getAttribute("src"),
    x: item.offsetLeft,
    y: item.offsetTop
  }));
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
    statusMessage.textContent = "Ploča je sačuvana u ovom pregledniku.";
  } catch {
    statusMessage.textContent = "Ploča se ne može sačuvati u ovom pregledniku.";
  }
});

function loadBoard() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(items)) return;

    for (const item of items) {
      if (!item || !["note", "quote", "image"].includes(item.type)) continue;
      const oldContent = document.createElement("template");
      if (typeof item.html === "string") oldContent.innerHTML = item.html;
      oldContent.content.querySelectorAll("button").forEach(button => button.remove());
      addItem({
        type: item.type,
        color: colors.includes(item.color) ? item.color :
          colors.find(color => item.className?.split(" ").includes(color)) || colors[0],
        text: item.text ?? oldContent.content.textContent,
        src: item.src ?? oldContent.content.querySelector("img")?.getAttribute("src"),
        x: parseFloat(item.x ?? item.left) || 0,
        y: parseFloat(item.y ?? item.top) || 0
      });
    }
  } catch {
    statusMessage.textContent = "Sačuvana ploča se ne može učitati.";
  }
}

loadBoard();
window.addEventListener("resize", () => {
  for (const item of board.children) positionItem(item, item.offsetLeft, item.offsetTop);
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (!confirm("Očistiti cijelu ploču?")) return;
  try {
    localStorage.removeItem(storageKey);
    board.replaceChildren();
    statusMessage.textContent = "Ploča je očišćena.";
  } catch {
    statusMessage.textContent = "Sačuvana ploča se ne može obrisati.";
  }
});

pdfButton.addEventListener("click", async () => {
  pdfButton.disabled = true;
  statusMessage.textContent = "";
  const copy = board.cloneNode(true);
  copy.style.width = board.offsetWidth + "px";

  try {
    const canvas = await html2pdf().set({
      html2canvas: { scale: 2, width: board.offsetWidth, height: board.offsetHeight },
      pagebreak: { mode: [] }
    }).from(copy).toCanvas().get("canvas");

    await html2pdf().set({
      filename: "vision-board.pdf",
      margin: 8,
      jsPDF: { unit: "px", format: [canvas.width + 16, canvas.height + 16], orientation: canvas.width >= canvas.height ? "landscape" : "portrait" }
    }).from(canvas, "canvas").save();
  } catch {
    statusMessage.textContent = "PDF nije snimljen. Provjeri internet vezu i pokušaj ponovo.";
  } finally {
    pdfButton.disabled = false;
  }
});
