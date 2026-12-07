/* ==========================================================
   StudyDesk - shared script for all pages
   Sections: 1. Data  2. Helper functions  3. Validation
             4. Rendering  5. Events
   Each page only uses the parts that match its elements.
   ========================================================== */

/* ---------- 1. Data (arrays, no database) ---------- */
let tasks = [
  { id: 1, title: "Finish Web Engineering lab", subject: "Web Engineering", priority: "High", done: false },
  { id: 2, title: "Revise SPM lecture 3", subject: "SPM", priority: "Medium", done: false },
  { id: 3, title: "Submit MAD lab 8", subject: "MAD", priority: "Low", done: true }
];
const features = [
  { icon: "bi-check2-square", title: "Simple task list", text: "Add tasks with a subject and priority in two clicks." },
  { icon: "bi-search", title: "Search and filter", text: "Find any task fast, or view only pending and done ones." },
  { icon: "bi-bar-chart-line", title: "Live progress", text: "A progress bar shows how much of your list is finished." },
  { icon: "bi-moon-stars", title: "Dark mode", text: "Switch themes for late-night study sessions." },
  { icon: "bi-phone", title: "Works on any screen", text: "Phone, tablet or laptop, the layout adjusts." },
  { icon: "bi-shield-check", title: "No sign-in needed", text: "Nothing leaves your browser, so your list stays private." }
];
let nextId = 4;
let currentFilter = "all";
let deleteId = null;
const priorityColors = { High: "danger", Medium: "warning", Low: "success" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- 2. Helper functions ---------- */

// Returns how many tasks in the list are not done
function countPending(list) {
  return list.filter(function (task) { return !task.done; }).length;
}

// Returns the completed percentage (0 to 100)
function getProgress(list) {
  if (list.length === 0) { return 0; }
  return Math.round(((list.length - countPending(list)) / list.length) * 100);
}

// Returns tasks matching the filter and search text
function getVisibleTasks(filter, searchText) {
  const text = searchText.toLowerCase();
  return tasks.filter(function (task) {
    const okFilter = filter === "all" || (filter === "pending" && !task.done) || (filter === "done" && task.done);
    const okSearch = task.title.toLowerCase().includes(text) || task.subject.toLowerCase().includes(text);
    return okFilter && okSearch;
  });
}

// Applies light or dark theme and remembers the choice
function setTheme(theme) {
  $("html").attr("data-bs-theme", theme);
  $("#darkToggle").text(theme === "dark" ? "Light mode" : "Dark mode");
  localStorage.setItem("studydesk-theme", theme);
}

/* ---------- 3. Validation ---------- */
function showError(inputId, message) {
  $("#" + inputId).addClass("is-invalid");
  $("#" + inputId + "Error").text(message);
}
function clearError(inputId) {
  $("#" + inputId).removeClass("is-invalid");
  $("#" + inputId + "Error").text("");
}

// Returns true only when name, email and password are all valid
function validateJoin(name, email, password) {
  let valid = true;
  clearError("suName"); clearError("suEmail"); clearError("suPassword");

  if (name === "") { showError("suName", "Please enter your name."); valid = false; }
  if (email === "") {
    showError("suEmail", "Email cannot be empty."); valid = false;
  } else if (!emailPattern.test(email)) {
    showError("suEmail", "Enter a valid email like name@example.com."); valid = false;
  }
  if (password === "") {
    showError("suPassword", "Password cannot be empty."); valid = false;
  } else if (password.length < 6) {
    showError("suPassword", "Password must be at least 6 characters."); valid = false;
  }
  return valid;
}

/* ---------- 4. Rendering ---------- */

// Builds one feature card (home page)
function buildFeature(item) {
  return $(
    '<div class="col-12 col-md-6 col-lg-4"><div class="card soft-card h-100 p-4">' +
    '<div class="icon-box mb-3"><i class="bi ' + item.icon + '"></i></div>' +
    '<h3 class="h5"></h3><p class="text-body-secondary mb-0"></p></div></div>'
  ).find("h3").text(item.title).end().find("p").text(item.text).end();
}

// Builds one task card (planner page)
function buildTask(task) {
  const color = priorityColors[task.priority];
  return $(
    '<div class="col-12 col-xl-6 task-item" data-id="' + task.id + '">' +
      '<div class="card soft-card task-card h-100 ' + (task.done ? "is-done" : "") + '">' +
        '<div class="card-body d-flex align-items-start gap-3">' +
          '<input class="form-check-input task-check mt-1" type="checkbox" ' + (task.done ? "checked" : "") + '>' +
          '<div class="flex-grow-1">' +
            '<h3 class="h6 task-title mb-1"></h3>' +
            '<span class="badge text-bg-secondary me-1 task-subject"></span>' +
            '<span class="badge text-bg-' + color + '">' + task.priority + '</span>' +
          '</div>' +
          '<button class="btn btn-sm btn-outline-danger btn-delete" type="button"><i class="bi bi-trash"></i></button>' +
        '</div></div></div>'
  ).find(".task-title").text(task.title).end().find(".task-subject").text(task.subject).end();
}

function updateStats() {
  const percent = getProgress(tasks);
  $("#progressBar").animate({ width: percent + "%" }, 400);
  $("#statsText").text(countPending(tasks) + " pending out of " + tasks.length + " tasks (" + percent + "% done)");
}

function renderTasks() {
  const visible = getVisibleTasks(currentFilter, $("#searchInput").val());
  $("#taskList").empty();
  visible.forEach(function (task) { $("#taskList").append(buildTask(task)); });
  $("#emptyMessage").toggleClass("d-none", visible.length > 0);
  updateStats();
}

/* ---------- 5. Events ---------- */
$(document).ready(function () {

  // Restore saved theme
  setTheme(localStorage.getItem("studydesk-theme") || "light");

  // Highlight the link of the page we are on
  const page = location.pathname.split("/").pop() || "index.html";
  $(".navbar .nav-link").each(function () {
    if ($(this).attr("href") === page) { $(this).addClass("active-page"); }
  });

  // Dark mode toggle (click)
  $("#darkToggle").on("click", function () {
    setTheme($("html").attr("data-bs-theme") === "dark" ? "light" : "dark");
  });

  // Card lift on hover (mouseenter / mouseleave), works for cards added later too
  $(document).on("mouseenter", ".soft-card", function () { $(this).addClass("lifted"); });
  $(document).on("mouseleave", ".soft-card", function () { $(this).removeClass("lifted"); });

  /* ----- Home page ----- */
  features.forEach(function (item) { $("#featureGrid").append(buildFeature(item).hide().fadeIn(600)); });

  // Count-up numbers
  $(".counter").each(function () {
    const el = $(this);
    $({ n: 0 }).animate({ n: Number(el.attr("data-target")) }, {
      duration: 1500,
      step: function () { el.text(Math.floor(this.n)); }
    });
  });

  // FAQ (slideToggle)
  $(".faq-q").on("click", function () { $(this).next(".faq-a").slideToggle(250); });

  /* ----- Planner page ----- */
  renderTasks();

  $("#taskForm").on("submit", function (event) {
    event.preventDefault();
    const title = $("#taskTitle").val().trim();
    if (title === "") { showError("taskTitle", "Please type a task before adding."); return; }
    clearError("taskTitle");

    const newTask = { id: nextId++, title: title, subject: $("#taskSubject").val(), priority: $("#taskPriority").val(), done: false };
    tasks.push(newTask);
    if (currentFilter !== "done") {
      buildTask(newTask).hide().appendTo("#taskList").fadeIn(400);
      $("#emptyMessage").addClass("d-none");
    }
    updateStats();
    this.reset();
  });

  $("#taskTitle").on("input", function () { clearError("taskTitle"); });
  $("#searchInput").on("input", renderTasks);

  $(".filter-btn").on("click", function () {
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    currentFilter = $(this).attr("data-filter");
    renderTasks();
  });

  // Tick a task (cards are added later, so the handler is delegated)
  $("#taskList").on("change", ".task-check", function () {
    const id = Number($(this).closest(".task-item").attr("data-id"));
    const isChecked = $(this).prop("checked");
    tasks.forEach(function (task) { if (task.id === id) { task.done = isChecked; } });
    $(this).closest(".task-card").toggleClass("is-done", isChecked);
    if (currentFilter !== "all") { $(this).closest(".task-item").fadeOut(300, renderTasks); }
    else { updateStats(); }
  });

  $("#taskList").on("click", ".btn-delete", function () {
    deleteId = Number($(this).closest(".task-item").attr("data-id"));
    const task = tasks.find(function (t) { return t.id === deleteId; });
    $("#deleteBody").text('Remove "' + task.title + '" from your planner?');
    bootstrap.Modal.getOrCreateInstance("#deleteModal").show();
  });

  $("#confirmDelete").on("click", function () {
    const id = deleteId;
    tasks = tasks.filter(function (task) { return task.id !== id; });
    bootstrap.Modal.getOrCreateInstance("#deleteModal").hide();
    $('.task-item[data-id="' + id + '"]').fadeOut(300, function () {
      $(this).remove();
      $("#emptyMessage").toggleClass("d-none", $(".task-item").length > 0);
      updateStats();
    });
  });

  /* ----- Join page ----- */
  $("#showPass").on("click", function () {
    const hidden = $("#suPassword").attr("type") === "password";
    $("#suPassword").prop("type", hidden ? "text" : "password");
    $(this).text(hidden ? "Hide" : "Show");
  });

  $("#joinForm").on("submit", function (event) {
    event.preventDefault();
    const name = $("#suName").val().trim();
    const email = $("#suEmail").val().trim();
    const password = $("#suPassword").val();

    if (!validateJoin(name, email, password)) { return; }

    $("#successTitle").text("Welcome, " + name + "!");
    $("#joinAlert").text("Profile created for " + email).removeClass("d-none").hide().fadeIn(400);
    bootstrap.Modal.getOrCreateInstance("#successModal").show();
    this.reset();
  });
  $("#joinForm input").on("input", function () { clearError($(this).attr("id")); });
});