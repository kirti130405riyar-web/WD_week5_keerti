const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const courseInput = document.getElementById("course");
const marksInput = document.getElementById("marks");

const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const formHeading = document.getElementById("formHeading");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("search");

const totalCount = document.getElementById("totalCount");
const averageMarks = document.getElementById("averageMarks");
const passedCount = document.getElementById("passedCount");
const totalStudents = document.getElementById("totalStudents");


// ==========================================
// DATA STORAGE
// ==========================================

let students = [];
let editRoll = null;


// Load student data from Local Storage

function loadData() {
    try {
        const savedData = localStorage.getItem("studentRecords");

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            students = Array.isArray(parsedData) ? parsedData : [];
        } else {
            students = [];
        }
    } catch (error) {
        console.error("Error loading student records:", error);
        students = [];
    }
}


// Save data to Local Storage

function saveData() {
    try {
        localStorage.setItem("studentRecords", JSON.stringify(students));
        return true;
    } catch (error) {
        console.error("Error saving student records:", error);
        showMessage("Unable to save records. Browser storage may be full or unavailable.", "error");
        return false;
    }
}


// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Calculate percentage

function calculatePercentage(marks) {
    return Number(marks);
}


// Check student result

function getResult(marks) {
    return marks >= 40 ? "Pass" : "Fail";
}


// Show message to user

function showMessage(message, type) {
    let messageBox = document.getElementById("statusMessage");

    if (!messageBox) {
        messageBox = document.createElement("div");
        messageBox.id = "statusMessage";
        messageBox.className = "status-message";

        studentForm.parentElement.insertBefore(
            messageBox,
            studentForm
        );
    }

    messageBox.textContent = message;
    messageBox.className = "status-message " + type;
}


// Create table cell safely

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {
    const total = students.length;

    let sum = 0;
    let passed = 0;

    students.forEach(function(student) {
        const marks = Number(student.marks);

        sum += marks;

        if (getResult(marks) === "Pass") {
            passed++;
        }
    });

    const average = total > 0 ? sum / total : 0;

    totalCount.textContent = total;
    averageMarks.textContent = average.toFixed(1) + "%";
    passedCount.textContent = passed;
    totalStudents.textContent = total;
}


// ==========================================
// DISPLAY STUDENT RECORDS
// ==========================================

function displayStudents(records = students) {
    studentList.replaceChildren();

    if (records.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.className = "empty-row";
        cell.textContent = students.length === 0
            ? "No student records found. Add your first student!"
            : "No matching students found.";

        row.appendChild(cell);
        studentList.appendChild(row);

        updateDashboard();
        return;
    }

    records.forEach(function(student) {
        const row = document.createElement("tr");

        row.appendChild(createCell(student.name));
        row.appendChild(createCell(student.roll));
        row.appendChild(createCell(student.course));
        row.appendChild(createCell(student.marks));
        row.appendChild(createCell(calculatePercentage(student.marks) + "%"));

        // Result badge

        const resultCell = document.createElement("td");
        const badge = document.createElement("span");

        const result = getResult(Number(student.marks));

        badge.textContent = result;
        badge.className = "result-badge " +
            (result === "Pass" ? "pass" : "fail");

        resultCell.appendChild(badge);
        row.appendChild(resultCell);

        // Action buttons

        const actionCell = document.createElement("td");
        const actionButtons = document.createElement("div");

        actionButtons.className = "action-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";
        editButton.dataset.roll = student.roll;
        editButton.title = "Edit Student";

        const editIcon = document.createElement("i");
        editIcon.className = "fa-solid fa-pen";

        editButton.appendChild(editIcon);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.roll = student.roll;
        deleteButton.title = "Delete Student";

        const deleteIcon = document.createElement("i");
        deleteIcon.className = "fa-solid fa-trash";

        deleteButton.appendChild(deleteIcon);

        actionButtons.appendChild(editButton);
        actionButtons.appendChild(deleteButton);

        actionCell.appendChild(actionButtons);
        row.appendChild(actionCell);

        studentList.appendChild(row);
    });

    updateDashboard();
}


// ==========================================
// ADD AND UPDATE STUDENT
// ==========================================

studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const roll = rollInput.value.trim();
    const course = courseInput.value;
    const marks = Number(marksInput.value);

    // Form validation

    if (!name || !roll || !course || marksInput.value === "") {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
        showMessage("Please enter a valid student name.", "error");
        return;
    }

    if (marks < 0 || marks > 100 || !Number.isFinite(marks)) {
        showMessage("Marks must be between 0 and 100.", "error");
        return;
    }

    // Check duplicate roll number

    const duplicateStudent = students.find(function(student) {
        return student.roll.toLowerCase() === roll.toLowerCase()
            && student.roll !== editRoll;
    });

    if (duplicateStudent) {
        showMessage("This roll number already exists!", "error");
        return;
    }

    // Create student object

    const student = {
        name: name,
        roll: roll,
        course: course,
        marks: marks
    };

    // Update existing record

    if (editRoll !== null) {
        const index = students.findIndex(function(item) {
            return item.roll === editRoll;
        });

        if (index === -1) {
            showMessage("Student record not found.", "error");
            resetForm();
            return;
        }

        const oldStudent = students[index];

        students[index] = student;

        if (!saveData()) {
            students[index] = oldStudent;
            return;
        }

        showMessage("Student record updated successfully!", "success");

    } else {
        // Add new record

        students.push(student);

        if (!saveData()) {
            students.pop();
            return;
        }

        showMessage("Student added successfully!", "success");
    }

    resetForm();
    displayStudents();

    // Clear search after adding or updating

    searchInput.value = "";

    // Navigate to student records

    document.getElementById("records").scrollIntoView({
        behavior: "smooth"
    });
});


// ==========================================
// RESET FORM
// ==========================================

function resetForm() {
    studentForm.reset();

    editRoll = null;

    formHeading.textContent = "Add New Student";

    submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Student';

    resetBtn.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Reset';
}


// Reset event

studentForm.addEventListener("reset", function() {
    editRoll = null;

    formHeading.textContent = "Add New Student";

    submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Student';
});


// ==========================================
// SEARCH STUDENTS
// ==========================================

searchInput.addEventListener("input", function() {
    const searchValue = searchInput.value.trim().toLowerCase();

    const filteredStudents = students.filter(function(student) {
        return student.name.toLowerCase().includes(searchValue)
            || student.roll.toLowerCase().includes(searchValue)
            || student.course.toLowerCase().includes(searchValue);
    });

    displayStudents(filteredStudents);
});


// ==========================================
// EDIT AND DELETE STUDENTS
// EVENT DELEGATION
// ==========================================

studentList.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const roll = button.dataset.roll;

    const index = students.findIndex(function(student) {
        return student.roll === roll;
    });

    if (index === -1) {
        showMessage("Student record not found.", "error");
        return;
    }

    // EDIT STUDENT

    if (action === "edit") {
        const student = students[index];

        nameInput.value = student.name;
        rollInput.value = student.roll;
        courseInput.value = student.course;
        marksInput.value = student.marks;

        editRoll = student.roll;

        formHeading.textContent = "Update Student Record";

        submitBtn.innerHTML = '<i class="fa-solid fa-pen"></i> Update Student';

        document.getElementById("addStudent").scrollIntoView({
            behavior: "smooth"
        });

        showMessage("Edit student details and click Update Student.", "info");
    }

    // DELETE STUDENT

    if (action === "delete") {
        const student = students[index];

        const confirmDelete = confirm(
            "Are you sure you want to delete " + student.name + "?"
        );

        if (!confirmDelete) {
            return;
        }

        const deletedStudent = students.splice(index, 1)[0];

        if (!saveData()) {
            students.splice(index, 0, deletedStudent);
            return;
        }

        displayStudents();

        showMessage("Student deleted successfully!", "success");

        // Cancel edit if deleted record was being edited

        if (editRoll === roll) {
            resetForm();
        }
    }
});


// ==========================================
// SIDEBAR NAVIGATION ACTIVE STATE
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function(link) {
    link.addEventListener("click", function() {
        navLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

loadData();

displayStudents();

console.log("StudentHub Student Management System loaded successfully!");