const themeSwitcherBtn = document.getElementById("theme-switcher");
const bodyTag = document.querySelector("body");
const addBtn = document.getElementById("add-btn");
const todoInput = document.getElementById("addt");
const todosContainer = document.querySelector(".todos");
const allBtn = document.getElementById("all");
const activeBtn = document.getElementById("active");
const completedBtn = document.getElementById("completed");
const clearCompletedBtn = document.getElementById("clear-completed");
const itemsLeft = document.getElementById("items-left");

let currentFilter = "all"; // "all", "active", "completed"

function main() {
  // Theme-Switcher
  themeSwitcherBtn.addEventListener("click", () => {
    bodyTag.classList.toggle("light");
    const themeImg = themeSwitcherBtn.children[0];
    themeImg.setAttribute(
      "src",
      themeImg.getAttribute("src") === "./assets/images/icon-sun.svg"
        ? "./assets/images/icon-moon.svg"
        : "./assets/images/icon-sun.svg"
    );
  });

  // Add Todo
  addBtn.addEventListener("click", addTodo);
  todoInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTodo();
  });

  // Filter buttons
  allBtn.addEventListener("click", () => { setFilter("all"); });
  activeBtn.addEventListener("click", () => { setFilter("active"); });
  completedBtn.addEventListener("click", () => { setFilter("completed"); });

  // Delete completed
  clearCompletedBtn.addEventListener("click", deleteCompleted);

  // Handle clicks in todos (delete / checkbox)
  todosContainer.addEventListener("click", handleTodoClick);

  // Drag and drop
  enableDragAndDrop();

  // Initial render
  renderTodos();
}

// ----- Functions -----

function addTodo() {
  const item = todoInput.value.trim();
  if (!item) return;

  const todos = JSON.parse(localStorage.getItem("todos")) || [];
  todos.push({ item, isCompleted: false });
  localStorage.setItem("todos", JSON.stringify(todos));
  todoInput.value = "";
  renderTodos();
}

function renderTodos() {
  const todos = JSON.parse(localStorage.getItem("todos")) || [];
  todosContainer.innerHTML = "";

  const filtered = todos.filter(todo => {
    if (currentFilter === "active") return !todo.isCompleted;
    if (currentFilter === "completed") return todo.isCompleted;
    return true;
  });

  filtered.forEach((todo, index) => {
    const li = document.createElement("li");
    li.className = "card";
    li.setAttribute("draggable", "true");
    if (todo.isCompleted) li.classList.add("checked");

    li.innerHTML = `
      <div class="cb-container">
        <input type="checkbox" class="cb-input" data-index="${index}" ${todo.isCompleted ? "checked" : ""}/>
        <span class="check"></span>
      </div>
      <p class="item">${todo.item}</p>
      <button class="clear" data-index="${index}">
        <img src="./assets/images/icon-cross.svg" alt="Delete task" />
      </button>
    `;

    todosContainer.appendChild(li);
  });

  updateItemsLeft();
  updateFilterButtons();
}

function handleTodoClick(e) {
  const todos = JSON.parse(localStorage.getItem("todos")) || [];

  // Delete button
  if (e.target.closest(".clear")) {
    const index = getRealIndex(e.target.closest(".clear").dataset.index);
    todos.splice(index, 1);
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
    return;
  }

  // Checkbox
  if (e.target.classList.contains("cb-input")) {
    const index = getRealIndex(e.target.dataset.index);
    todos[index].isCompleted = e.target.checked;
    localStorage.setItem("todos", JSON.stringify(todos));
    renderTodos();
  }
}

// Converts filtered index to real index in localStorage
function getRealIndex(filteredIndex) {
  const todos = JSON.parse(localStorage.getItem("todos")) || [];
  if (currentFilter === "all") return filteredIndex;

  const filtered = todos
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => currentFilter === "active" ? !t.isCompleted : t.isCompleted);
  return filtered[filteredIndex].i;
}

function setFilter(filter) {
  currentFilter = filter;
  renderTodos();
}

function updateFilterButtons() {
  [allBtn, activeBtn, completedBtn].forEach(btn => btn.classList.remove("on"));
  if (currentFilter === "all") allBtn.classList.add("on");
  if (currentFilter === "active") activeBtn.classList.add("on");
  if (currentFilter === "completed") completedBtn.classList.add("on");
}

function deleteCompleted() {
  const todos = JSON.parse(localStorage.getItem("todos")) || [];
  const filtered = todos.filter(todo => !todo.isCompleted);
  localStorage.setItem("todos", JSON.stringify(filtered));
  renderTodos();
}

function updateItemsLeft() {
  const todos = JSON.parse(localStorage.getItem("todos")) || [];
  const left = todos.filter(todo => !todo.isCompleted).length;
  itemsLeft.textContent = left;
}

// ----- Drag and Drop -----
function enableDragAndDrop() {
  let draggedItem = null;

  todosContainer.addEventListener("dragstart", e => {
    draggedItem = e.target;
    e.dataTransfer.effectAllowed = "move";
  });

  todosContainer.addEventListener("dragover", e => {
    e.preventDefault();
    const target = e.target.closest(".card");
    if (!target || target === draggedItem) return;

    const rect = target.getBoundingClientRect();
    const next = (e.clientY - rect.top) / rect.height > 0.5;
    todosContainer.insertBefore(draggedItem, next ? target.nextSibling : target);
  });

  todosContainer.addEventListener("dragend", () => {
    // Update localStorage order
    const newTodos = [];
    todosContainer.querySelectorAll(".card").forEach(card => {
      const text = card.querySelector(".item").textContent;
      const todos = JSON.parse(localStorage.getItem("todos")) || [];
      const todo = todos.find(t => t.item === text);
      if (todo) newTodos.push(todo);
    });
    localStorage.setItem("todos", JSON.stringify(newTodos));
    renderTodos();
  });
}

// ----- Init -----
document.addEventListener("DOMContentLoaded", main);