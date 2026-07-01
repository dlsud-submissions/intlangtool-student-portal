// Array-based data storage: each student is an object { name, age, course }
const students = [];

// Cache DOM elements once
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const ageInput = document.getElementById("studentAge");
const courseInput = document.getElementById("studentCourse");

const nameError = document.getElementById("nameError");
const ageError = document.getElementById("ageError");
const courseError = document.getElementById("courseError");
const formStatus = document.getElementById("formStatus");

const studentList = document.getElementById("studentList");
const emptyState = document.getElementById("emptyState");
const studentCount = document.getElementById("studentCount");
const clearAllBtn = document.getElementById("clearAllBtn");

/**
 * Validates the three form fields.
 * Returns an object describing which fields failed and why.
 */
function validateInput(name, age, course) {
  const errors = { name: "", age: "", course: "" };
  let isValid = true;

  if (name.trim() === "") {
    errors.name = "Name is required.";
    isValid = false;
  }

  if (age.trim() === "") {
    errors.age = "Age is required.";
    isValid = false;
  } else if (isNaN(age) || Number(age) <= 0 || Number(age) > 120) {
    errors.age = "Enter a valid age (1-120).";
    isValid = false;
  }

  if (course.trim() === "") {
    errors.course = "Course is required.";
    isValid = false;
  }

  return { isValid, errors };
}

/** Clears all inline error messages and invalid styling. */
function clearFieldErrors() {
  nameError.textContent = "";
  ageError.textContent = "";
  courseError.textContent = "";
  [nameInput, ageInput, courseInput].forEach((el) =>
    el.classList.remove("invalid"),
  );
}

/** Applies inline error messages and invalid styling based on validation result. */
function showFieldErrors(errors) {
  if (errors.name) {
    nameError.textContent = errors.name;
    nameInput.classList.add("invalid");
  }
  if (errors.age) {
    ageError.textContent = errors.age;
    ageInput.classList.add("invalid");
  }
  if (errors.course) {
    courseError.textContent = errors.course;
    courseInput.classList.add("invalid");
  }
}

/** Shows a temporary status message above the submit button. */
function setFormStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = "field-status" + (type ? " " + type : "");
  if (message) {
    window.clearTimeout(setFormStatus._timer);
    setFormStatus._timer = window.setTimeout(() => {
      formStatus.textContent = "";
      formStatus.className = "field-status";
    }, 2600);
  }
}

/** Builds the two-letter avatar initials from a full name. */
function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Creates a single <li> student card element from a student record. */
function createStudentCard(student, index) {
  const li = document.createElement("li");
  li.className = "student-card";
  li.dataset.index = String(index);

  const avatar = document.createElement("div");
  avatar.className = "student-avatar";
  avatar.textContent = getInitials(student.name);

  const info = document.createElement("div");
  info.className = "student-info";

  const nameEl = document.createElement("div");
  nameEl.className = "student-name";
  nameEl.textContent = student.name;

  const metaEl = document.createElement("div");
  metaEl.className = "student-meta";
  metaEl.textContent = `Age ${student.age} · ${student.course}`;

  info.appendChild(nameEl);
  info.appendChild(metaEl);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "student-remove";
  removeBtn.setAttribute("aria-label", `Remove ${student.name}`);
  removeBtn.textContent = "✕";
  removeBtn.addEventListener("click", () => removeStudent(index));

  li.appendChild(avatar);
  li.appendChild(info);
  li.appendChild(removeBtn);

  return li;
}

/**
 * Re-renders the entire student list from the `students` array.
 * This is the single source of truth for DOM output — the array
 * drives the display, not the other way around.
 */
function renderStudents() {
  studentList.innerHTML = "";

  students.forEach((student, index) => {
    studentList.appendChild(createStudentCard(student, index));
  });

  studentCount.textContent = String(students.length);
  emptyState.classList.toggle("visible", students.length === 0);
}

/** Adds a new student to the array after validating the form inputs. */
function addStudent(name, age, course) {
  students.push({
    name: name.trim(),
    age: Number(age),
    course: course.trim(),
  });
  renderStudents();
}

/** Removes a student by array index and re-renders the list. */
function removeStudent(index) {
  students.splice(index, 1);
  renderStudents();
}

/** Handles the form submission: validates, adds, gives feedback. */
function handleFormSubmit(event) {
  event.preventDefault();
  clearFieldErrors();

  const name = nameInput.value;
  const age = ageInput.value;
  const course = courseInput.value;

  const { isValid, errors } = validateInput(name, age, course);

  if (!isValid) {
    showFieldErrors(errors);
    setFormStatus("Please fill in all fields correctly.", "error");
    alert("Please fill in all fields before adding a student.");
    return;
  }

  addStudent(name, age, course);
  setFormStatus(`${name.trim()} was added.`, "success");
  form.reset();
  nameInput.focus();
}

/** Clears every student record after a confirmation prompt. */
function handleClearAll() {
  if (students.length === 0) return;
  const confirmed = window.confirm("Remove all students from the list?");
  if (confirmed) {
    students.length = 0;
    renderStudents();
  }
}

// Event listeners
form.addEventListener("submit", handleFormSubmit);
clearAllBtn.addEventListener("click", handleClearAll);

// Initial render (handles empty state on load)
renderStudents();
