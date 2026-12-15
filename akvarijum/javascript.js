const tank = document.getElementById("tank");
const ctx = tank.getContext("2d");
const waterColor = document.getElementById("waterColor");
const itemType = document.getElementById("itemType");
const deleteButton = document.getElementById("deleteItem");
const pdfButton = document.getElementById("pdfBtn");
const statusMessage = document.getElementById("tankStatus");

const fish = {
  zlatna: { zone: "povrsina", width: 30, height: 18, color: "#f49b36", fin: "#d76b26" },
  neonka: { zone: "sredina", width: 31, height: 10, color: "#278dba", fin: "#4ba6bf" },
  klaun: { zone: "sredina", width: 27, height: 16, color: "#eb7734", fin: "#6a3730" },
  skalar: { zone: "sredina", width: 19, height: 29, color: "#ddd8be", fin: "#6e7065" },
  diskus: { zone: "dno", width: 24, height: 25, color: "#73c9bd", fin: "#327b77" }
};

const zones = {
  povrsina: { top: 42, bottom: 128 },
  sredina: { top: 171, bottom: 278 },
  dno: { top: 321, bottom: 382 }
};

const nameForm = document.getElementById("fishNameForm");
const nameInput = document.getElementById("fishName");

const storageKey = "ipiAkvarijum";
const items = [];
const food = [];
const waterDepth = tank.height - 56;
const bubbles = Array.from({ length: 84 }, () => createBubble(Math.random() * waterDepth));
let selected = null;
let drag = null;
let mousePosition = null;

function ellipse(x, y, width, height, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function triangle(x1, y1, x2, y2, x3, y3, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawFish(type) {
  const { width, height, color, fin } = fish[type];
  triangle(-width + 5, 0, -width - 21, -height * .7, -width - 21, height * .7, fin);
  if (type === "skalar") {
    triangle(-15, 0, -7, -36, 12, 0, fin);
    triangle(-15, 0, -7, 36, 12, 0, fin);
  }

  ctx.save();
  ellipse(0, 0, width, height, color);
  ctx.clip();

  if (type === "neonka") {
    ctx.fillStyle = "#a4efff";
    ctx.fillRect(-width, -4, width * 2, 4);
    ctx.fillStyle = "#e45955";
    ctx.fillRect(-width, 2, width + 3, 6);
  }

  if (type === "klaun" || type === "skalar" || type === "diskus") {
    ctx.fillStyle = type === "klaun" ? "#fff4dd" : fin;
    for (const x of [-14, 0, 10]) {
      ctx.fillRect(x, -height, type === "klaun" ? 6 : 3, height * 2);
    }
  }

  ctx.restore();
  ellipse(width * .62, -height * .24, 3, 3, "#243139");
}

function drawDecoration(type) {
  if (type === "trava") {
    triangle(-7, 20, -22, -24, 4, 20, "#397654");
    triangle(-5, 20, 1, -37, 10, 20, "#65a563");
    triangle(4, 20, 24, -21, 14, 20, "#4d8c55");
  } else if (type === "kamen") {
    ellipse(-12, 5, 19, 13, "#797e83");
    ellipse(11, 8, 20, 11, "#9da2a6");
    ellipse(10, -8, 12, 10, "#bab7ad");
  } else {
    ellipse(0, 0, 24, 17, "#e8b4a0");
    ctx.strokeStyle = "#b77e72";
    ctx.lineWidth = 2;
    for (const x of [-17, -8, 0, 8, 17]) {
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(x, -10);
      ctx.stroke();
    }
  }
}

function drawTank(showSelection = true) {
  const water = ctx.createLinearGradient(0, 0, 0, tank.height);
  water.addColorStop(0, "#c4e6e9");
  water.addColorStop(.3, waterColor.value);
  water.addColorStop(1, waterColor.value);
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, tank.width, tank.height);

  ctx.fillStyle = "#dfc295";
  ctx.fillRect(0, tank.height - 56, tank.width, 56);
  ctx.fillStyle = "#bf9d71";
  for (let i = 0; i < 130; i++) {
    ctx.fillRect((i * 83) % tank.width, tank.height - 51 + (i * 17) % 46, 2, 1);
  }

  for (const bubble of bubbles) {
    const x = bubble.x + Math.sin(bubble.y / 23) * 6;
    ellipse(x, bubble.y, bubble.radius, bubble.radius, "#e7fbff88");
  }

  for (const crumb of food) {
    ellipse(crumb.x, crumb.y, 4, 4, "#9a602f");
  }

  for (const item of items) {
    ctx.save();
    ctx.translate(item.x, item.y);
    if (fish[item.type]) {
      ctx.save();
      ctx.scale(item.direction || 1, 1);
      drawFish(item.type);
      ctx.restore();
    }
    else drawDecoration(item.type);
    if (showSelection && item === selected) {
      ctx.strokeStyle = "#971f36";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(-55, -39, 110, 78);
    }
    ctx.restore();
  }

  if (showSelection && mousePosition && !drag) {
    const hoveredItem = itemAt(mousePosition);
    if (hoveredItem?.name) drawNameTag(hoveredItem);
  }
}

function drawNameTag(item) {
  ctx.save();
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  const width = ctx.measureText(item.name).width + 18;
  const x = limit(item.x, width / 2 + 4, tank.width - width / 2 - 4);
  const y = Math.max(15, item.y - Math.max(29, fish[item.type].height + 17));

  ctx.fillStyle = "#262a31e6";
  ctx.fillRect(x - width / 2, y - 13, width, 26);
  ctx.fillStyle = "#fff";
  ctx.fillText(item.name, x, y);
  ctx.restore();
}

function selectItem(item) {
  const changed = selected !== item;
  selected = item;
  deleteButton.disabled = !selected;
  nameForm.hidden = !item || !fish[item.type];
  if (changed) nameInput.value = item?.name ?? "";
  drawTank();
}

nameForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!selected || !fish[selected.type]) return;
  selected.name = nameInput.value.trim().slice(0, 24);
  nameInput.value = selected.name;
  saveTank();
  drawTank();
});

document.getElementById("addItem").addEventListener("click", () => {
  const type = itemType.value;
  const offset = items.length % 6;
  const zone = zones[fish[type]?.zone];
  const item = {
    type,
    x: 190 + offset * 90,
    y: zone ? zone.top + (zone.bottom - zone.top) * (offset + 1) / 7 : tank.height - 40,
    direction: 1
  };
  items.push(item);
  saveTank();
  selectItem(item);
});

deleteButton.addEventListener("click", () => {
  if (!selected) return;
  items.splice(items.indexOf(selected), 1);
  saveTank();
  drag = null;
  selectItem(null);
});

waterColor.addEventListener("input", () => drawTank());
waterColor.addEventListener("change", saveTank);

document.getElementById("feedBtn").addEventListener("click", () => {
  for (let i = 0; i < 6; i++) {
    const x = 40 + Math.random() * (tank.width - 80);
    food.push({ x, y: 8 - i * 8 });
  }
});

function pointerPosition(event) {
  const bounds = tank.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * tank.width / bounds.width,
    y: (event.clientY - bounds.top) * tank.height / bounds.height
  };
}

function itemAt({ x, y }) {
  return items.findLast(candidate => {
    const species = fish[candidate.type];
    const tail = species ? species.width + 21 : 32;
    const head = species ? species.width : 32;
    const left = candidate.direction === -1 ? head : tail;
    const right = candidate.direction === -1 ? tail : head;
    const height = species ? Math.max(15, species.height + 7) : 37;
    return x >= candidate.x - left && x <= candidate.x + right &&
      Math.abs(y - candidate.y) <= height;
  });
}

tank.addEventListener("pointerdown", event => {
  if (event.button !== 0 || drag) return;
  const { x, y } = pointerPosition(event);
  const item = itemAt({ x, y });

  selectItem(item || null);
  if (!item) return;
  drag = { id: event.pointerId, x: x - item.x, y: y - item.y };
  tank.setPointerCapture(event.pointerId);
});

tank.addEventListener("pointerleave", () => {
  mousePosition = null;
});

tank.addEventListener("pointermove", event => {
  const point = pointerPosition(event);
  if (event.pointerType === "mouse") mousePosition = point;
  if (!drag || event.pointerId !== drag.id) return;
  const { x, y } = point;
  selected.x = Math.min(tank.width - 55, Math.max(55, x - drag.x));
  const zone = zones[fish[selected.type]?.zone];
  selected.y = limit(y - drag.y, zone?.top ?? 39, zone?.bottom ?? tank.height - 39);
  drawTank();
});

tank.addEventListener("lostpointercapture", event => {
  if (!drag || event.pointerId !== drag.id) return;
  drag = null;
  saveTank();
});

function snapshot() {
  const copy = document.createElement("canvas");
  copy.width = tank.width;
  copy.height = tank.height;
  drawTank(false);
  copy.getContext("2d").drawImage(tank, 0, 0);
  drawTank();
  return copy;
}

document.getElementById("pngBtn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = snapshot().toDataURL("image/png");
  link.download = "akvarijum.png";
  link.click();
});

pdfButton.addEventListener("click", async () => {
  pdfButton.disabled = true;
  statusMessage.hidden = true;
  try {
    await html2pdf().set({
      filename: "akvarijum.pdf",
      margin: 10,
      jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
    }).from(snapshot(), "canvas").save();
  } catch {
    statusMessage.textContent = "PDF nije snimljen. Provjeri internet vezu i pokušaj ponovo.";
    statusMessage.hidden = false;
  } finally {
    pdfButton.disabled = false;
  }
});

function limit(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function saveTank() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      color: waterColor.value,
      items
    }));
  } catch {
    statusMessage.textContent = "Ovaj preglednik ne može sačuvati akvarijum.";
    statusMessage.hidden = false;
  }
}

function loadTank() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || !Array.isArray(saved.items)) return;
    if (/^#[0-9a-f]{6}$/i.test(saved.color)) waterColor.value = saved.color;

    for (const item of saved.items) {
      if (!item || !["zlatna", "neonka", "klaun", "skalar", "diskus", "trava", "kamen", "skoljka"].includes(item.type)) continue;
      if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) continue;

      const zone = zones[fish[item.type]?.zone];
      items.push({
        type: item.type,
        x: limit(item.x, 55, tank.width - 55),
        y: limit(item.y, zone?.top ?? 39, zone?.bottom ?? tank.height - 39),
        direction: item.direction === -1 ? -1 : 1,
        name: typeof item.name === "string" ? item.name.trim().slice(0, 24) : ""
      });
    }
  } catch {
    statusMessage.textContent = "Sačuvani akvarijum se ne može učitati.";
    statusMessage.hidden = false;
  }
}

function swim(item, seconds) {
  const zone = zones[fish[item.type].zone];
  const target = food.find(crumb => crumb.y >= zone.top && crumb.y <= zone.bottom &&
    Math.abs(crumb.x - item.x) < 180);
  const speed = item.type === "neonka" ? 42 : 27;

  if (target) {
    const dx = target.x - item.x;
    const dy = target.y - item.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 12) {
      food.splice(food.indexOf(target), 1);
    } else {
      item.direction = dx < 0 ? -1 : 1;
      item.x += limit(dx, -90 * seconds, 90 * seconds);
      item.y = limit(item.y + limit(dy, -65 * seconds, 65 * seconds), zone.top, zone.bottom);
    }
  } else {
    item.x += item.direction * speed * seconds;
    if (item.x <= 55 || item.x >= tank.width - 55) item.direction *= -1;
  }

  item.x = limit(item.x, 55, tank.width - 55);
}

function createBubble(y) {
  return {
    x: 12 + Math.random() * (tank.width - 24),
    y,
    radius: 1.3 + Math.random() * 3.2,
    speed: 22 + Math.random() * 47
  };
}

let previousFrame;
function animate(now) {
  const seconds = Math.min((now - (previousFrame ?? now)) / 1000, .05);
  previousFrame = now;
  for (let i = 0; i < bubbles.length; i++) {
    const bubble = bubbles[i];
    bubble.y -= bubble.speed * seconds;
    if (bubble.y < -bubble.radius) bubbles[i] = createBubble(waterDepth);
  }

  for (let i = food.length - 1; i >= 0; i--) {
    food[i].y += seconds * 52;
    if (food[i].y > tank.height - 56) food.splice(i, 1);
  }

  for (const item of items) {
    if (fish[item.type] && !(drag && item === selected)) swim(item, seconds);
  }

  drawTank();
  requestAnimationFrame(animate);
}

loadTank();
drawTank();
requestAnimationFrame(animate);
