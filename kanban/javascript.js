const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const clearModal = document.getElementById("clearModal");
const columns = document.querySelectorAll(".column");
const board = document.querySelector(".board");
const boardStatus = document.getElementById("boardStatus");

document.getElementById("addTaskBtn").addEventListener("click", () => {
    taskForm.reset();
    taskModal.showModal();
});

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;

    document.querySelector('[data-status="todo"] .taskList').appendChild(createTask(text));
    taskModal.close();
});

document.getElementById("modalCancel").addEventListener("click", () => taskModal.close());

let draggingTask = null;

function createTask(text) {
    const task = document.createElement("div");
    task.classList.add("task");
    task.textContent = text;
    task.draggable = true;

    task.addEventListener("dragstart", (event) => {
        draggingTask = task;
        task.classList.add("dragging");
        event.dataTransfer.setData("text/plain", text);
        event.dataTransfer.effectAllowed = "move";
    });

    task.addEventListener("dragend", () => {
        draggingTask = null;
        task.classList.remove("dragging");
        columns.forEach(column => column.classList.remove("is-over"));
    });

    return task;
}

columns.forEach(column => {
    const list = column.querySelector(".taskList");
    column.addEventListener("dragover", (event) => {
        if (!draggingTask) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        column.classList.add("is-over");
    });

    column.addEventListener("dragleave", (event) => {
        if (!column.contains(event.relatedTarget)) column.classList.remove("is-over");
    });

    column.addEventListener("drop", (event) => {
        if (!draggingTask) return;
        event.preventDefault();
        if (draggingTask.parentElement !== list) list.appendChild(draggingTask);
        column.classList.remove("is-over");
    });
});

document.getElementById("clearBoardBtn").addEventListener("click", () => clearModal.showModal());
document.getElementById("clearNo").addEventListener("click", () => clearModal.close());
document.getElementById("clearYes").addEventListener("click", () => {
    document.querySelectorAll(".taskList").forEach(list => list.replaceChildren());
    clearModal.close();
});

const pngButton = document.getElementById("saveBoardBtn");
const pdfButton = document.getElementById("pdfBtn");

async function saveBoard(format) {
    pngButton.disabled = true;
    pdfButton.disabled = true;
    boardStatus.hidden = true;

    try {
        const exportBoard = html2pdf().set({
            filename: "kanban.pdf",
            margin: 10,
            html2canvas: { scale: 2 },
            jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
            pagebreak: { avoid: ".task" }
        }).from(board);

        if (format === "pdf") {
            await exportBoard.save();
        } else {
            const canvas = await exportBoard.toCanvas().get("canvas");
            const download = document.createElement("a");
            download.href = canvas.toDataURL("image/png");
            download.download = "kanban.png";
            download.click();
        }
    } catch {
        boardStatus.textContent = "Ploča nije snimljena. Provjeri internet vezu i pokušaj ponovo.";
        boardStatus.hidden = false;
    } finally {
        pngButton.disabled = false;
        pdfButton.disabled = false;
    }
}

pngButton.addEventListener("click", () => saveBoard("png"));
pdfButton.addEventListener("click", () => saveBoard("pdf"));
