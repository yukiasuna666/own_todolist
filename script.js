const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const remainingCount = document.getElementById("remainingCount");
const categoryList = document.getElementById("categoryList");
const categorySelect = document.getElementById("categorySelect");
const categoryName = document.getElementById("categoryName");
const categoryCount = document.getElementById("categoryCount");
const newCategoryInput = document.getElementById("newCategoryInput");
const addCategoryButton = document.getElementById("addCategoryButton");

const categories = ["工作", "生活", "学习", "其他"];
let selectedCategory = categories[0];
const tasks = [];
let dragSrcId = null;

function renderCategories() {
  categoryList.innerHTML = "";

  categories.forEach((category) => {
    const count = tasks.filter((task) => task.category === category).length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `category-item ${selectedCategory === category ? "active" : ""}`;
    button.innerHTML = `<span>${category}</span><small>${count} 条</small>`;
    button.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories();
      renderTasks();
    });

    categoryList.appendChild(button);
  });
}

function renderTasks() {
  taskList.innerHTML = "";
  categoryName.textContent = selectedCategory;

  const filteredTasks = tasks
    .filter((task) => task.category === selectedCategory)
    .sort((a, b) => a.order - b.order);

  const remaining = filteredTasks.filter((task) => !task.done).length;
  categoryCount.textContent = filteredTasks.length;
  remainingCount.textContent = remaining;

  if (filteredTasks.length === 0) {
    const emptyItem = document.createElement("div");
    emptyItem.className = "no-tasks";
    emptyItem.textContent = "该分类下暂无任务，开始添加一个吧。";
    taskList.appendChild(emptyItem);
    return;
  }

  filteredTasks.forEach((task, index) => {
    const item = document.createElement("div");
    item.className = "task-card";
    item.draggable = true;
    item.dataset.taskId = task.id;

    item.addEventListener("dragstart", () => {
      dragSrcId = task.id;
      item.classList.add("dragging");
    });

    item.addEventListener("dragend", () => {
      dragSrcId = null;
      item.classList.remove("dragging");
    });

    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      item.classList.add("drag-over");
    });

    item.addEventListener("dragleave", () => {
      item.classList.remove("drag-over");
    });

    item.addEventListener("drop", (event) => {
      event.preventDefault();
      item.classList.remove("drag-over");
      handleDrop(task.id);
    });

    const header = document.createElement("div");
    header.className = "task-card-header";

    const title = document.createElement("h3");
    title.className = "task-card-title";
    title.textContent = `任务 ${index + 1}`;

    const orderLabel = document.createElement("div");
    orderLabel.className = "task-card-order";
    orderLabel.textContent = `${index + 1}`;

    header.appendChild(title);
    header.appendChild(orderLabel);

    const body = document.createElement("div");
    body.className = "task-card-body";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      renderTasks();
      renderCategories();
    });

    const text = document.createElement("p");
    text.className = `task-card-text ${task.done ? "completed" : ""}`;
    text.textContent = task.text;

    body.appendChild(checkbox);
    body.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const deleteButton = document.createElement("button");
    deleteButton.title = "删除";
    deleteButton.textContent = "×";
    deleteButton.addEventListener("click", () => {
      const taskIndex = tasks.indexOf(task);
      if (taskIndex >= 0) {
        tasks.splice(taskIndex, 1);
      }
      renderTasks();
      renderCategories();
    });

    actions.appendChild(deleteButton);

    item.appendChild(header);
    item.appendChild(body);
    item.appendChild(actions);
    taskList.appendChild(item);
  });
}

function populateCategorySelect() {
  categorySelect.innerHTML = "";
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
}

function addCategory() {
  const value = newCategoryInput.value.trim();
  if (!value || categories.includes(value)) {
    newCategoryInput.value = "";
    return;
  }

  categories.push(value);
  newCategoryInput.value = "";
  selectedCategory = value;
  populateCategorySelect();
  renderCategories();
  renderTasks();
}

function addTask() {
  const text = taskInput.value.trim();
  const category = categorySelect.value;
  if (!text) return;

  const categoryTasks = tasks.filter((task) => task.category === category);
  tasks.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    done: false,
    category,
    order: categoryTasks.length,
  });

  taskInput.value = "";
  taskInput.focus();
  selectedCategory = category;
  renderCategories();
  renderTasks();
}

function handleDrop(targetTaskId) {
  if (!dragSrcId || dragSrcId === targetTaskId) return;

  const sourceTask = tasks.find((task) => task.id === dragSrcId);
  const targetTask = tasks.find((task) => task.id === targetTaskId);
  if (!sourceTask || !targetTask || sourceTask.category !== selectedCategory || targetTask.category !== selectedCategory) return;

  const categoryTasks = tasks
    .filter((task) => task.category === selectedCategory)
    .sort((a, b) => a.order - b.order);

  const sourceIndex = categoryTasks.findIndex((task) => task.id === dragSrcId);
  const targetIndex = categoryTasks.findIndex((task) => task.id === targetTaskId);
  if (sourceIndex === -1 || targetIndex === -1) return;

  const [movedTask] = categoryTasks.splice(sourceIndex, 1);
  categoryTasks.splice(targetIndex, 0, movedTask);
  categoryTasks.forEach((task, idx) => {
    task.order = idx;
  });

  renderTasks();
  renderCategories();
}

function normalizeOrder() {
  tasks
    .filter((task) => task.category === selectedCategory)
    .sort((a, b) => a.order - b.order)
    .forEach((task, idx) => {
      task.order = idx;
    });
}

addButton.addEventListener("click", addTask);
addCategoryButton.addEventListener("click", addCategory);
newCategoryInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addCategory();
  }
});
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

populateCategorySelect();
renderCategories();
renderTasks();
