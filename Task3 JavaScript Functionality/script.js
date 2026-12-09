


const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const courseInput = document.getElementById("course");
const marksInput = document.getElementById("marks");

const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("search");

const totalCount = document.getElementById("totalCount");
const averageMarks = document.getElementById("averageMarks");
const passedCount = document.getElementById("passedCount");
const totalStudents = document.getElementById("totalStudents");

const submitBtn = document.getElementById("submitBtn");
const formHeading = document.getElementById("formHeading");

const STORAGE_KEY = "studentRecords";

// ARRAY

let students = [];

// VARIABLE TO TRACK EDIT MODE

let editRoll = null;


// =========================================
// LOCAL STORAGE FUNCTIONS
// =========================================

// Load saved records

function loadStudents() {
    try {
        const savedStudents = localStorage.getItem(STORAGE_KEY);

        if (savedStudents) {
            const parsedStudents = JSON.parse(savedStudents);

            students = Array.isArray(parsedStudents)
                ? parsedStudents
                : [];
        }
    } catch (error) {
        console.error("Unable to load student records:", error);
        students = [];
    }
}


// Save records

function saveStudents() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(students)
        );

        return true;
    } catch (error) {
        showMessage("Unable to save records in browser storage.", "error");
        return false;
    }
}


// =========================================
// FUNCTIONS
// =========================================

// Calculate percentage

function calculatePercentage(marks) {
    return Number(marks);
}


// Calculate result using condition

function calculateResult(marks) {
    if (marks >= 40) {
        return "Pass";
    } else {
        return "Fail";
    }
}


// Display messages

function showMessage(message, type) {
    const messageBox = document.getElementById("statusMessage");

    messageBox.textContent = message;
    messageBox.className = "message " + type;
}


// Create table cell using DOM

function createCell(value) {
    const cell = document.createElement("td");

    cell.textContent = value;

    return cell;
}


// =========================================
// DASHBOARD CALCULATION
// =========================================

function updateDashboard() {
    let totalMarks = 0;
    let passedStudents = 0;

    // LOOP: forEach

    students.forEach(function(student) {
        totalMarks += Number(student.marks);

        if (calculateResult(Number(student.marks)) === "Pass") {
            passedStudents++;
        }
    });

    const total = students.length;

    // CONDITIONAL STATEMENT

    let average = 0;

    if (total > 0) {
        average = totalMarks / total;
    }

    totalCount.textContent = total;
    averageMarks.textContent = average.toFixed(1) + "%";
    passedCount.textContent = passedStudents;
    totalStudents.textContent = total;
}


// =========================================
// DISPLAY STUDENT RECORDS
// =========================================

function displayStudents(records = students) {
    studentList.replaceChildren();

    // Conditional statement

    if (records.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.className = "empty-row";
        cell.textContent = "No student records found.";

        row.appendChild(cell);
        studentList.appendChild(row);

        updateDashboard();
        return;
    }

    // LOOP: forEach

    records.forEach(function(student) {
        const row = document.createElement("tr");

        // Object properties

        row.appendChild(createCell(student.name));
        row.appendChild(createCell(student.roll));
        row.appendChild(createCell(student.course));
        row.appendChild(createCell(student.marks));

        row.appendChild(
            createCell(calculatePercentage(student.marks) + "%")
        );

        // Result badge

        const resultCell = document.createElement("td");
        const badge = document.createElement("span");

        const result = calculateResult(Number(student.marks));

        badge.textContent = result;

        if (result === "Pass") {
            badge.className = "result-badge pass";
        } else {
            badge.className = "result-badge fail";
        }

        resultCell.appendChild(badge);
        row.appendChild(resultCell);

        // Action buttons

        const actionCell = document.createElement("td");
        const actionBox = document.createElement("div");

        actionBox.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";
        editButton.dataset.roll = student.roll;

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.roll = student.roll;

        actionBox.appendChild(editButton);
        actionBox.appendChild(deleteButton);

        actionCell.appendChild(actionBox);
        row.appendChild(actionCell);

        studentList.appendChild(row);
    });

    updateDashboard();
}


// =========================================
// FORM VALIDATION
// =========================================

function validateStudent(name, roll, course, marks) {
    if (name === "" || roll === "" || course === "") {
        showMessage("Please fill in all fields.", "error");
        return false;
    }

    if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
        showMessage("Please enter a valid student name.", "error");
        return false;
    }

    if (marks < 0 || marks > 100 || !Number.isFinite(marks)) {
        showMessage("Marks must be between 0 and 100.", "error");
        return false;
    }

    // ARRAY METHOD: some()

    const duplicate = students.some(function(student) {
        return student.roll.toLowerCase() === roll.toLowerCase()
            && student.roll !== editRoll;
    });

    if (duplicate) {
        showMessage("Roll number already exists!", "error");
        return false;
    }

    return true;
}


// =========================================
// ADD OR UPDATE STUDENT
// =========================================

studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    // VARIABLES

    const name = nameInput.value.trim();
    const roll = rollInput.value.trim();
    const course = courseInput.value;
    const marks = Number(marksInput.value);

    // CALL FUNCTION

    if (!validateStudent(name, roll, course, marks)) {
        return;
    }

    // OBJECT

    const student = {
        name: name,
        roll: roll,
        course: course,
        marks: marks
    };

    // CONDITIONAL STATEMENT

    if (editRoll !== null) {

        // ARRAY METHOD: findIndex()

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

        if (!saveStudents()) {
            students[index] = oldStudent;
            return;
        }

        showMessage("Student updated successfully!", "success");

    } else {

        // ARRAY METHOD: push()

        students.push(student);

        if (!saveStudents()) {
            students.pop();
            return;
        }

        showMessage("Student added successfully!", "success");
    }

    resetForm();
    displayStudents();

    searchInput.value = "";

    document.getElementById("records").scrollIntoView({
        behavior: "smooth"
    });
});


// =========================================
// RESET FORM
// =========================================

function resetForm() {
    studentForm.reset();

    editRoll = null;

    formHeading.textContent = "Add New Student";
    submitBtn.textContent = "Add Student";
}


// Form reset event

studentForm.addEventListener("reset", function() {
    editRoll = null;

    formHeading.textContent = "Add New Student";
    submitBtn.textContent = "Add Student";
});


// =========================================
// SEARCH STUDENTS
// =========================================

// EVENT: input

searchInput.addEventListener("input", function() {
    const searchText = searchInput.value.toLowerCase().trim();

    // ARRAY METHOD: filter()

    const filteredStudents = students.filter(function(student) {
        return student.name.toLowerCase().includes(searchText)
            || student.roll.toLowerCase().includes(searchText)
            || student.course.toLowerCase().includes(searchText);
    });

    displayStudents(filteredStudents);
});


// =========================================
// EDIT AND DELETE STUDENTS
// =========================================

// EVENT DELEGATION

studentList.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const roll = button.dataset.roll;

    // ARRAY METHOD: findIndex()

    const index = students.findIndex(function(student) {
        return student.roll === roll;
    });

    if (index === -1) {
        showMessage("Student not found.", "error");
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

        formHeading.textContent = "Update Student";
        submitBtn.textContent = "Update Student";

        document.getElementById("studentFormSection").scrollIntoView({
            behavior: "smooth"
        });

        showMessage("Edit the details and click Update Student.", "info");
    }

    // DELETE STUDENT

    if (action === "delete") {
        const confirmDelete = confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        // ARRAY METHOD: splice()

        const deletedStudent = students.splice(index, 1)[0];

        if (!saveStudents()) {
            students.splice(index, 0, deletedStudent);
            return;
        }

        displayStudents();

        showMessage("Student deleted successfully!", "success");

        if (editRoll === roll) {
            resetForm();
        }
    }
});


// =========================================
// INITIALIZE APPLICATION
// =========================================

// Load saved data

loadStudents();

// Display records

displayStudents();

// CONSOLE OUTPUT

console.log("StudentHub Application Started Successfully!");
console.log("Total Student Records:", students.length);
