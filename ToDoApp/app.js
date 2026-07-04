let errMsg = document.getElementById("error-msg");
let newTaskInput = document.getElementById("new-task-title");
let dueDateInput = document.getElementById("due-date");
let dueTimeInput = document.getElementById("due-time");
let taskContainer = document.getElementById("task-container");
let addTaskBtn = document.getElementById("add-task");
let themeToggleBtn = document.getElementById("theme-toggle");
let taskItem = document.getElementsByClassName("task-item");
let filterContainer = document.getElementById("filter-container");

// Save tasks to local storage
const saveTasks = () => {
  localStorage.setItem("to-do-app-tasks", JSON.stringify(state.tasks));
};
// Load tasks from local storage on page load
const loadTasks = () => {
  const savedTasks = localStorage.getItem("to-do-app-tasks");
  if (!savedTasks) {
    return [];
  }
  return JSON.parse(savedTasks);
};

const loadTheme = () => {
  const savedTheme = localStorage.getItem("to-do-app-theme");
  if (savedTheme) return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const saveTheme = () => {
  localStorage.setItem("to-do-app-theme", state.theme);
};

const applyTheme = () => {
  document.body.dataset.theme = state.theme;
  themeToggleBtn.setAttribute("aria-pressed", state.theme === "dark");
  themeToggleBtn.textContent =
    state.theme === "dark" ? "Light mode" : "Dark mode";
};

const toggleTheme = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveTheme();
};
//format timestamp to readable date time string using toLocaleString, return empty string if timestamp is null or undefined
const formatDateTime = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString();
};

const formatDateTimeForInput = (timestamp) => {
  if (!timestamp) return { date: "", time: "" };
  const date = new Date(timestamp);

  // Get local date as YYYY-MM-DD
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const dateStr = `${year}-${month}-${day}`;

  // Get local time as HH:MM
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const timeStr = `${hours}:${minutes}`;

  return { date: dateStr, time: timeStr };
};

// Clear input fields after adding a task
const clearInputs = () => {
  newTaskInput.value = "";
  dueDateInput.value = "";
  dueTimeInput.value = "";
};
// Generate unique ID for tasks using timestamp and random string
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substring(2);
};
// Show error message
const showError = (message) => {
  errMsg.hidden = false;
  errMsg.textContent = message;
};
//clear error message
const clearError = () => {
  errMsg.hidden = true;
  errMsg.textContent = "";
};
// Check if task is overdue
const isOverdue = (task) => {
  if (!task.due) return false;
  return task.due < Date.now() && !task.completed;
};

// Render function to display tasks
const render = () => {
  let filteredTasks = getFilteredTasks();

  taskContainer.innerHTML = "";
  for (let task of filteredTasks) {
    const completedClass = task.completed ? "completed" : "";
    const overdueClass = isOverdue(task) ? "overdue" : "";

    // If this task is being edited, show edit form
    if (state.editingId === task.id) {
      const { date, time } = formatDateTimeForInput(task.due);
      taskContainer.innerHTML += `
        <div class="task-item ${completedClass} ${overdueClass}" data-id="${task.id}">
          <div id="edit-form">
            <input type="text" class="edit-title" value="${task.title}" />
            <input type="date" class="edit-date" value="${date}" />
            <input type="time" class="edit-time" value="${time}" />
            <button class="task-save">Save</button>
            <button class="task-cancel">Cancel</button>
          </div>
        </div>
      `;
    } else {
      // Normal task display
      taskContainer.innerHTML += `
        <div class="task-item ${completedClass} ${overdueClass}" data-id="${task.id}">
            <div id="left-task-item">
                <input type="checkbox" class="task-checkbox" ${task.completed ? "checked" : ""} />
                <span class="task-title">${task.title}</span>
                <span class="task-due">${formatDateTime(task.due)}</span>
            </div>
            <div id="right-task-item">
                <button class="task-edit">edit</button>
                <button class="task-delete">Delete</button>
            </div>
        </div>
      `;
    }
  }

  // Update filter button active state
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    const filter = btn.getAttribute("data-filter");
    if (filter === state.filter) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
};
// Get filtered tasks based on current filter state
const getFilteredTasks = () => {
  if (state.filter === "" || state.filter === "all") {
    return state.tasks;
  } else if (state.filter === "completed") {
    return state.tasks.filter((task) => task.completed);
  } else if (state.filter === "active") {
    return state.tasks.filter((task) => !task.completed);
  }
  return state.tasks;
};

//validate inputs and return { valid: boolean, error: string (if invalid), due: timestamp or null }
const validateInput = () => {
  const title = newTaskInput.value.trim();
  const dueDate = dueDateInput.value;
  const dueTime = dueTimeInput.value;
  //title check
  if (!title) {
    return { valid: false, error: "Task title cannot be empty." };
  }

  // No due date/time → allowed
  if (!dueDate && !dueTime) {
    return { valid: true, due: null };
  }

  // Partial input → invalid
  if (!dueDate || !dueTime) {
    return { valid: false, error: "Both due date and time must be set." };
  }

  const dueDateTime = new Date(`${dueDate}T${dueTime}`);

  if (isNaN(dueDateTime.getTime())) {
    return { valid: false, error: "Invalid date or time format." };
  }

  if (dueDateTime.getTime() < Date.now()) {
    return { valid: false, error: "Due date and time must be in the future." };
  }
  return { valid: true, due: dueDateTime.getTime() };
};
// Add task function
const addTask = () => {
  const result = validateInput();
  if (!result.valid) {
    showError(result.error);
  } else {
    const newTask = {
      id: generateId(),
      title: newTaskInput.value.trim(),
      due: result.due,
      completed: false,
      createdAt: Date.now(),
    };
    state.tasks.push(newTask);
    clearInputs();
    clearError();
    render();
    saveTasks(); // Save tasks to local storage after adding a new task
  }
};
// Delete task function
const deleteTask = (id) => {
  state.tasks = state.tasks.filter((task) => task.id !== id);
  render();
  saveTasks(); // Save tasks to local storage after deleting a task
};
// Toggle complete function
const toggleComplete = (id) => {
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
  render();
  saveTasks(); // Save tasks to local storage after toggling complete
};

// Update task function for editing
const updateTask = (id) => {
  const editTitleInput = document.querySelector(".edit-title");
  const editDateInput = document.querySelector(".edit-date");
  const editTimeInput = document.querySelector(".edit-time");

  const newTitle = editTitleInput.value.trim();
  const newDate = editDateInput.value;
  const newTime = editTimeInput.value;

  // Validate
  if (!newTitle) {
    showError("Task title cannot be empty.");
    return;
  }

  if ((newDate && !newTime) || (!newDate && newTime)) {
    showError("Both due date and time must be set.");
    return;
  }

  let newDue = null;
  if (newDate && newTime) {
    const dueDateTime = new Date(`${newDate}T${newTime}`);
    const ts = dueDateTime.getTime();

    if (isNaN(ts)) {
      showError("Invalid date or time format.");
      return;
    }

    if (ts < Date.now()) {
      showError("Due date and time must be in the future.");
      return;
    }

    newDue = ts;
  }

  // Update task
  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, title: newTitle, due: newDue } : task,
  );

  state.editingId = null;
  clearError();
  render();
  saveTasks();
};

// Cancel edit function
const cancelEdit = () => {
  state.editingId = null;
  clearError();
  render();
};

let state = {
  tasks: loadTasks(),
  filter: "all",
  editingId: null,
  theme: loadTheme(),
};
applyTheme();
render();
// Event listeners
newTaskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

addTaskBtn.addEventListener("click", addTask);

themeToggleBtn.addEventListener("click", toggleTheme);

taskContainer.addEventListener("click", (e) => {
  if (e.target.closest(".task-delete")) {
    const id = e.target.closest(".task-item").dataset.id;
    deleteTask(id);
  }
  if (e.target.closest(".task-checkbox")) {
    const id = e.target.closest(".task-item").dataset.id;
    toggleComplete(id);
  }
  if (e.target.closest(".task-edit")) {
    const id = e.target.closest(".task-item").dataset.id;
    state.editingId = id;
    render();
  }
  if (e.target.closest(".task-save")) {
    const id = e.target.closest(".task-item").dataset.id;
    updateTask(id);
  }
  if (e.target.closest(".task-cancel")) {
    cancelEdit();
  }
});

// Keyboard shortcuts for edit form
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.editingId) {
    cancelEdit();
  }
});

filterContainer.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  const filter = btn.getAttribute("data-filter");
  state.filter = filter;
  render();
});
