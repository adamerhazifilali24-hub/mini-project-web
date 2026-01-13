// Mini Project Web - JavaScript
const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const counter = document.getElementById("counter");

const filterAll = document.getElementById("filterAll");
const filterActive = document.getElementById("filterActive");
const filterDone = document.getElementById("filterDone");

const clearDone = document.getElementById("clearDone");
const clearAll = document.getElementById("clearAll");

let todos = [];
let currentFilter = "all"; // all | active | done

function save() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function load() {
  const stored = localStorage.getItem("todos");
  todos = stored ? JSON.parse(stored) : [];
}

function setActiveFilterButton() {
  [filterAll, filterActive, filterDone].forEach(b => b.classList.remove("active"));
  if (currentFilter === "all") filterAll.classList.add("active");
  if (currentFilter === "active") filterActive.classList.add("active");
  if (currentFilter === "done") filterDone.classList.add("active");
}

function updateCounter() {
  const total = todos.length;
  const doneCount = todos.filter(t => t.done).length;
  const activeCount = total - doneCount;

  if (total === 0) counter.textContent = "0 tâche";
  else counter.textContent = `${activeCount} à faire • ${doneCount} terminée(s) • ${total} total`;
}

function filteredTodos() {
  if (currentFilter === "active") return todos.filter(t => !t.done);
  if (currentFilter === "done") return todos.filter(t => t.done);
  return todos;
}

function render() {
  setActiveFilterButton();
  updateCounter();

  list.innerHTML = "";
  const toShow = filteredTodos();

  if (toShow.length === 0) {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<span class="text">Aucune tâche à afficher.</span>`;
    list.appendChild(li);
    return;
  }

  toShow.forEach(todo => {
    const li = document.createElement("li");
    li.className = "item";

    const left = document.createElement("div");
    left.className = "left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const text = document.createElement("span");
    text.className = "text" + (todo.done ? " done" : "");
    text.textContent = todo.text;

    left.appendChild(checkbox);
    left.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.title = "Modifier";
    editBtn.textContent = "✏️";
    editBtn.addEventListener("click", () => editTodo(todo.id));

    const delBtn = document.createElement("button");
    delBtn.title = "Supprimer";
    delBtn.textContent = "🗑️";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

function addTodo(text) {
  const clean = text.trim();
  if (!clean) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text: clean,
    done: false,
    createdAt: new Date().toISOString()
  });

  save();
  render();
}

function toggleTodo(id) {
  todos = todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function editTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const newText = prompt("Modifier la tâche :", todo.text);
  if (newText === null) return;

  const clean = newText.trim();
  if (!clean) return;

  todos = todos.map(t => (t.id === id ? { ...t, text: clean } : t));
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.done);
  save();
  render();
}

function clearEverything() {
  if (!confirm("Tout supprimer ?")) return;
  todos = [];
  save();
  render();
}

// Events
form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

filterAll.addEventListener("click", () => { currentFilter = "all"; render(); });
filterActive.addEventListener("click", () => { currentFilter = "active"; render(); });
filterDone.addEventListener("click", () => { currentFilter = "done"; render(); });

clearDone.addEventListener("click", clearCompleted);
clearAll.addEventListener("click", clearEverything);

// Init
load();
render();
