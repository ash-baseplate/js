let tasksData = JSON.parse(localStorage.getItem("tasks")) || [];

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const completed = document.querySelector("#completed");
const bg = document.querySelector(".bg");
const columns = [todo, progress, completed];

const toggleModalButton = document.querySelector("#toggle-modal");
const modal = document.querySelector(".modal");
const addNewTaskButton = document.querySelector("#add-new-task");

let draggedTask = null;

/* ---------- Local Storage ---------- */

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasksData));
}

/* ---------- Counts ---------- */

function updateCounts() {
  columns.forEach((col) => {
    const count = col.querySelector(".right");
    count.innerText = col.querySelectorAll(".task").length;
  });
}

/* ---------- Create Task Element ---------- */

function createTaskElement(task) {
  const div = document.createElement("div");

  div.classList.add("task");
  div.setAttribute("draggable", "true");
  div.dataset.id = task.id;

  div.innerHTML = `
    <h2>${task.title}</h2>
    <p>${task.desc}</p>
    <button class="delete-task">Delete</button>
  `;

  /* Drag */
  div.addEventListener("dragstart", () => {
    draggedTask = div;
  });

  /* Delete */
  div.querySelector(".delete-task").addEventListener("click", () => {
    if (!confirm("Delete this task?")) return;
    tasksData = tasksData.filter((t) => t.id !== task.id);

    saveTasks();
    renderTasks();
  });

  return div;
}

/* ---------- Render ---------- */

function renderTasks() {
  columns.forEach((col) => {
    col.querySelectorAll(".task").forEach((task) => task.remove());
  });

  tasksData.forEach((task) => {
    const div = createTaskElement(task);

    if (task.status === "todo") {
      todo.appendChild(div);
    } else if (task.status === "progress") {
      progress.appendChild(div);
    } else {
      completed.appendChild(div);
    }
  });

  updateCounts();
}

/* ---------- Modal ---------- */

toggleModalButton.addEventListener("click", () => {
  taskTitle.value = "";
  taskDesc.value = "";
  modal.classList.add("active");
});

bg.addEventListener("click", () => {
  modal.classList.remove("active");
});

/* ---------- Add New Task ---------- */

addNewTaskButton.addEventListener("click", () => {
  const title = document.querySelector("#taskTitle").value.trim();
  const desc = document.querySelector("#taskDesc").value.trim();

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  const task = {
    id: Date.now().toString(),
    title,
    desc,
    status: "todo",
  };

  tasksData.push(task);

  saveTasks();
  renderTasks();

  modal.classList.remove("active");
});
document.querySelector("#taskTitle").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addNewTaskButton.click();
  }
});
/* ---------- Drag & Drop ---------- */

function addDragEventListeners(column) {
  column.addEventListener("dragenter", (e) => {
    e.preventDefault();
    column.classList.add("hover-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("hover-over");
  });

  column.addEventListener("dragover", (e) => {
    e.preventDefault();
  });

  column.addEventListener("drop", (e) => {
    e.preventDefault();

    if (!draggedTask) return;

    column.appendChild(draggedTask);
    column.classList.remove("hover-over");

    const id = draggedTask.dataset.id;

    const task = tasksData.find((t) => t.id === id);

    if (column === todo) {
      task.status = "todo";
    } else if (column === progress) {
      task.status = "progress";
    } else {
      task.status = "completed";
    }

    saveTasks();
    updateCounts();
  });
}

columns.forEach(addDragEventListeners);

/* ---------- Initial Load ---------- */

renderTasks();
