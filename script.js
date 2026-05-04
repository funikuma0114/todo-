const STORAGE_KEY = "todos-v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("todo-count");
const filterButtons = {
  all: document.getElementById("filter-all"),
  active: document.getElementById("filter-active"),
  done: document.getElementById("filter-done"),
};
const clearDoneButton = document.getElementById("clear-done");

let filter = "all";
let todos = loadTodos();

function loadTodos() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  const visible = todos.filter((todo) => {
    if (filter === "active") return !todo.done;
    if (filter === "done") return todo.done;
    return true;
  });

  list.innerHTML = "";

  visible.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item ${todo.done ? "done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      saveTodos();
      render();
    });

    const text = document.createElement("span");
    text.className = "text";
    text.textContent = todo.text;

    const del = document.createElement("button");
    del.className = "delete";
    del.type = "button";
    del.textContent = "削除";
    del.addEventListener("click", () => {
      todos = todos.filter((entry) => entry.id !== todo.id);
      saveTodos();
      render();
    });

    item.append(checkbox, text, del);
    list.append(item);
  });

  const activeCount = todos.filter((todo) => !todo.done).length;
  count.textContent = `${activeCount}件の未完了タスク`;

  Object.entries(filterButtons).forEach(([name, button]) => {
    button.classList.toggle("active", name === filter);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text,
    done: false,
  });

  input.value = "";
  saveTodos();
  render();
});

Object.entries(filterButtons).forEach(([name, button]) => {
  button.addEventListener("click", () => {
    filter = name;
    render();
  });
});

clearDoneButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
});

render();
