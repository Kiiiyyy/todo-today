let tasks = [];
let editingIndex = null;
let filteredTasks = [];

// ---------------- COOKIE FUNCTIONS ----------------

// Set cookie 30 hari
function saveTasksToCookie() {
  const cookieData = encodeURIComponent(JSON.stringify(tasks));
  document.cookie = `tasks=${cookieData}; max-age=${30 * 24 * 60 * 60}; path=/;`;
}

// Load cookie
function loadTasksFromCookie() {
  const cookies = document.cookie.split("; ");
  const taskCookie = cookies.find(row => row.startsWith("tasks="));

  if (taskCookie) {
    try {
      const decoded = decodeURIComponent(taskCookie.split("=")[1]);
      tasks = JSON.parse(decoded);
    } catch (e) {
      console.error("Gagal decode cookie:", e);
      tasks = [];
    }
  }
}

// ---------------- RENDER ----------------

function renderTasks() {
  const list = document.getElementById("task-list");
  list.innerHTML = "";

  filteredTasks.forEach((t, i) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <div class="task-item" style="text-decoration:${t.completed ? "line-through" : "none"};">
        <strong>${t.name}</strong>
        <br>Deadline: ${t.deadline}
        <br>Kesulitan: ${t.level}
      </div>

      <button class="edit-btn" onclick="editTask(${i})">Edit</button>
      <button class="complete-btn" onclick="toggleComplete(${i})">
        ${t.completed ? "Batal" : "Selesai"}
      </button>
      <button class="delete-btn" onclick="deleteTask(${i})">Hapus</button>
      <hr>
    `;

    list.appendChild(li);
  });
}

// ---------------- FILTER ----------------

function applyFilter() {
  const levelFilter = document.getElementById("filter-level").value;
  const deadlineFilter = document.getElementById("filter-deadline").value;

  // 1. Filter berdasarkan tingkat kesulitan
  filteredTasks = tasks.filter(task => {
    if (levelFilter === "all") return true;
    return task.level === levelFilter;
  });

  // 2. Sort berdasarkan deadline
  if (deadlineFilter === "nearest") {
    filteredTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  } else if (deadlineFilter === "farthest") {
    filteredTasks.sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
  }

  renderTasks();
  saveTasksToCookie();
}

// ---------------- CRUD ----------------

function addTask() {
  const name = document.getElementById("task-name").value.trim();
  const deadline = document.getElementById("task-deadline").value;
  const level = document.getElementById("task-level").value;

  if (!name || !deadline || !level) {
    alert("Semua kolom harus diisi!");
    return;
  }

  const taskData = { name, deadline, level, completed: false };

  if (editingIndex !== null) {
    tasks[editingIndex] = { ...tasks[editingIndex], ...taskData };
    editingIndex = null;
  } else {
    tasks.push(taskData);
  }

  document.getElementById("task-name").value = "";
  document.getElementById("task-deadline").value = "";
  document.getElementById("task-level").value = "";

  applyFilter();
}

function editTask(index) {
  const t = filteredTasks[index];

  document.getElementById("task-name").value = t.name;
  document.getElementById("task-deadline").value = t.deadline;
  document.getElementById("task-level").value = t.level;

  editingIndex = tasks.indexOf(t);
}

function toggleComplete(index) {
  const t = filteredTasks[index];
  t.completed = !t.completed;

  applyFilter();
}

function deleteTask(index) {
  const t = filteredTasks[index];
  const originalIndex = tasks.indexOf(t);

  tasks.splice(originalIndex, 1);
  applyFilter();
}

// ---------------- INIT ----------------

loadTasksFromCookie();
filteredTasks = [...tasks];
renderTasks();
