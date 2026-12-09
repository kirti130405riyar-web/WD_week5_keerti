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


// ---------- 2. LOADING STUDENT DATA ----------

let students = [];

try {

    const savedData = localStorage.getItem("studentRecords");

    students = savedData ? JSON.parse(savedData) : [];

    if (!Array.isArray(students)) {
        students = [];
    }

} catch (error) {

    console.error("Error loading student data:", error);

    students = [];
}


// Variable used while editing a student.

let editRoll = null;


// ---------- 3. DYNAMIC MESSAGE ELEMENT ----------

// Create a new HTML element using DOM manipulation.

const messageBox = document.createElement("div");

messageBox.className = "status-message";

messageBox.setAttribute("role", "status");

studentForm.parentElement.insertBefore(
    messageBox,
    studentForm
);


// Display success, error and information messages.

function showMessage(message, type) {

    messageBox.textContent = message;

    messageBox.className = "status-message " + type;
}


// ---------- 4. SAVE DATA IN LOCAL STORAGE ----------

function saveData() {

    try {

        localStorage.setItem(
            "studentRecords",
            JSON.stringify(students)
        );

        return true;

    } catch (error) {

        console.error("Error saving student data:", error);

        showMessage(
            "Unable to save records. Browser storage may be unavailable.",
            "error"
        );

        return false;
    }
}


// ---------- 5. CALCULATE PERCENTAGE ----------

function calculatePercentage(marks) {

    return Number(marks).toFixed(2);
}


// ---------- 6. CHECK STUDENT RESULT ----------

function getResult(marks) {

    return Number(marks) >= 40 ? "Pass" : "Fail";
}


// ---------- 7. UPDATE DASHBOARD ----------

function updateDashboard() {

    const total = students.length;

    let totalMarks = 0;
    let passed = 0;

    students.forEach(function(student) {

        totalMarks += Number(student.marks);

        if (getResult(student.marks) === "Pass") {
            passed++;
        }
    });

    const average = total > 0
        ? (totalMarks / total).toFixed(2)
        : "0.00";

    totalCount.textContent = total;

    averageMarks.textContent = average + "%";

    passedCount.textContent = passed;

    totalStudents.textContent = total;
}


// ---------- 8. CREATE TABLE CELL ----------

function createCell(value, className) {

    const cell = document.createElement("td");

    cell.textContent = value;

    if (className) {
        cell.className = className;
    }

    return cell;
}


// ---------- 9. DISPLAY STUDENT RECORDS ----------

function displayStudents(records = students) {

    // Remove previous table elements.

    studentList.replaceChildren();

    // Show a message if no records are available.

    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 7;

        cell.className = "empty-row";

        cell.textContent = students.length === 0
            ? "No student records available. Please add a student."
            : "No matching student records found.";

        row.appendChild(cell);

        studentList.appendChild(row);

        updateDashboard();

        return;
    }

    // Create new table rows dynamically.

    records.forEach(function(student) {

        const row = document.createElement("tr");

        // Student Name

        row.appendChild(
            createCell(student.name, "student-name")
        );

        // Roll Number

        row.appendChild(
            createCell(student.roll)
        );

        // Course

        row.appendChild(
            createCell(student.course)
        );

        // Marks

        row.appendChild(
            createCell(student.marks + "/100")
        );

        // Percentage

        row.appendChild(
            createCell(
                calculatePercentage(student.marks) + "%"
            )
        );

        // Result Badge

        const resultCell = document.createElement("td");

        const resultBadge = document.createElement("span");

        const result = getResult(student.marks);

        resultBadge.textContent = result;

        resultBadge.className = result === "Pass"
            ? "result-badge result-pass"
            : "result-badge result-fail";

        resultCell.appendChild(resultBadge);

        row.appendChild(resultCell);

        // Action Buttons

        const actionCell = document.createElement("td");

        const actionContainer = document.createElement("div");

        actionContainer.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-button";

        editButton.dataset.action = "edit";

        editButton.dataset.roll = student.roll;

        editButton.type = "button";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-button";

        deleteButton.dataset.action = "delete";

        deleteButton.dataset.roll = student.roll;

        deleteButton.type = "button";

        actionContainer.appendChild(editButton);

        actionContainer.appendChild(deleteButton);

        actionCell.appendChild(actionContainer);

        row.appendChild(actionCell);

        // Add the row to the table.

        studentList.appendChild(row);
    });

    updateDashboard();
}


// ---------- 10. FORM SUBMIT EVENT ----------

studentForm.addEventListener("submit", function(event) {

    // Prevent page reload.

    event.preventDefault();

    // Get user input.

    const name = nameInput.value.trim();

    const roll = rollInput.value.trim();

    const course = courseInput.value.trim();

    const marks = Number(marksInput.value);

    // Validate required fields.

    if (!name || !roll || !course || marksInput.value === "") {

        showMessage(
            "Please fill in all student details.",
            "error"
        );

        return;
    }

    // Validate marks.

    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {

        showMessage(
            "Marks must be between 0 and 100.",
            "error"
        );

        return;
    }

    // Check for duplicate roll numbers.

    const duplicateStudent = students.some(function(student) {

        return student.roll.toLowerCase() === roll.toLowerCase()
            && student.roll !== editRoll;
    });

    if (duplicateStudent) {

        showMessage(
            "This roll number already exists. Enter a unique roll number.",
            "error"
        );

        return;
    }

    // Create a student object.

    const student = {
        name: name,
        roll: roll,
        course: course,
        marks: marks
    };

    // UPDATE EXISTING STUDENT

    if (editRoll !== null) {

        const index = students.findIndex(function(item) {

            return item.roll === editRoll;
        });

        if (index === -1) {

            showMessage(
                "Student record not found.",
                "error"
            );

            return;
        }

        const oldStudent = students[index];

        students[index] = student;

        if (!saveData()) {

            students[index] = oldStudent;

            return;
        }

        showMessage(
            "Student record updated successfully!",
            "success"
        );

    }

    // ADD NEW STUDENT

    else {

        students.push(student);

        if (!saveData()) {

            students.pop();

            return;
        }

        showMessage(
            "Student added successfully!",
            "success"
        );
    }

    // Reset the form.

    studentForm.reset();

    editRoll = null;

    submitBtn.textContent = "+ Add Student Record";

    formHeading.textContent = "Add New Student";

    // Refresh the webpage content dynamically.

    displayStudents();
});


// ---------- 11. INPUT EVENT - LIVE SEARCH ----------

searchInput.addEventListener("input", function() {

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    // Filter student records.

    const filteredStudents = students.filter(function(student) {

        return student.name.toLowerCase().includes(searchText)
            || student.roll.toLowerCase().includes(searchText)
            || student.course.toLowerCase().includes(searchText);
    });

    // Display filtered records.

    displayStudents(filteredStudents);
});


// ---------- 12. BUTTON CLICK EVENTS ----------

// Event delegation for dynamically created buttons.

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

        showMessage(
            "Student record not found.",
            "error"
        );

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

        submitBtn.textContent = "Update Student Record";

        formHeading.textContent = "Update Student Details";

        showMessage(
            "Edit the student details and click Update Student Record.",
            "info"
        );

        document.getElementById("addStudent").scrollIntoView({
            behavior: "smooth"
        });

        nameInput.focus();
    }

    // DELETE STUDENT

    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this student record?"
        );

        if (confirmDelete) {

            const deletedStudent = students[index];

            students.splice(index, 1);

            if (!saveData()) {

                students.splice(index, 0, deletedStudent);

                return;
            }

            // Reset form if deleted record was being edited.

            if (editRoll === roll) {

                studentForm.reset();

                editRoll = null;

                submitBtn.textContent = "+ Add Student Record";

                formHeading.textContent = "Add New Student";
            }

            showMessage(
                "Student record deleted successfully!",
                "success"
            );

            // Refresh table using current search text.

            searchInput.dispatchEvent(new Event("input"));
        }
    }
});


// ---------- 13. FORM RESET EVENT ----------

studentForm.addEventListener("reset", function() {

    editRoll = null;

    submitBtn.textContent = "+ Add Student Record";

    formHeading.textContent = "Add New Student";

    showMessage(
        "Form has been cleared.",
        "info"
    );
});


// ---------- 14. INITIAL PAGE DISPLAY ----------

// Load records and update dashboard when page opens.

displayStudents();

console.log(
    "StudentHub Student Management System loaded successfully."
);


