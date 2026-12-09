let students = JSON.parse(localStorage.getItem("students")) || [];

let editIndex = -1;

const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("search");
const totalStudents = document.getElementById("totalStudents");
const submitBtn = document.getElementById("submitBtn");

// Save student records in Local Storage
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Calculate student percentage
function calculatePercentage(marks) {
    return marks + "%";
}

// Check student result
function getResult(marks) {
    return marks >= 40 ? "Pass" : "Fail";
}

// Display student records
function displayStudents(studentArray = students) {
    studentList.innerHTML = "";

    studentArray.forEach((student) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.roll}</td>
            <td>${student.course}</td>
            <td>${student.marks}</td>
            <td>${calculatePercentage(student.marks)}</td>
            <td>${getResult(student.marks)}</td>
            <td>
                <button class="edit-btn"
                    onclick="editStudent(${students.indexOf(student)})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteStudent(${students.indexOf(student)})">
                    Delete
                </button>
            </td>
        `;

        studentList.appendChild(row);
    });

    totalStudents.textContent =
        "Total Students: " + students.length;
}

// Add new student or update existing record
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const course = document.getElementById("course").value.trim();
    const marks = Number(document.getElementById("marks").value);

    if (!name || !roll || !course) {
        alert("Please fill all the fields.");
        return;
    }

    if (marks < 0 || marks > 100 || !Number.isFinite(marks)) {
        alert("Marks must be between 0 and 100.");
        return;
    }

    const duplicateRoll = students.some((student, index) =>
        student.roll.toLowerCase() === roll.toLowerCase()
        && index !== editIndex
    );

    if (duplicateRoll) {
        alert("This roll number already exists.");
        return;
    }

    const student = {
        name: name,
        roll: roll,
        course: course,
        marks: marks
    };

    if (editIndex === -1) {
        students.push(student);
        alert("Student added successfully!");
    } else {
        students[editIndex] = student;
        alert("Student record updated!");
        editIndex = -1;
        submitBtn.textContent = "Add Student";
    }

    saveData();
    displayStudents();
    studentForm.reset();
});

// Edit student record
function editStudent(index) {
    const student = students[index];

    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("course").value = student.course;
    document.getElementById("marks").value = student.marks;

    editIndex = index;
    submitBtn.textContent = "Update Student";
}

// Delete student record
function deleteStudent(index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {
        students.splice(index, 1);
        editIndex = -1;
        submitBtn.textContent = "Add Student";

        saveData();
        displayStudents();
        studentForm.reset();
    }
}

// Search students by name or roll number
searchInput.addEventListener("input", function() {
    const searchText = searchInput.value.toLowerCase();

    const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(searchText)
        || student.roll.toLowerCase().includes(searchText)
    );

    displayStudents(filteredStudents);
});

// Display saved records when page loads
displayStudents();