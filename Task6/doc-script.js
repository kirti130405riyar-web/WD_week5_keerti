
/* StudentHub Documentation JavaScript */

// Screenshot preview functionality

function setupScreenshotPreview(inputId, previewId) {
    const fileInput = document.getElementById(inputId);
    const previewImage = document.getElementById(previewId);

    fileInput.addEventListener("change", function() {
        const file = fileInput.files[0];

        if (!file) {
            previewImage.style.display = "none";
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file.");
            fileInput.value = "";
            previewImage.style.display = "none";
            return;
        }

        const imageURL = URL.createObjectURL(file);

        previewImage.src = imageURL;
        previewImage.style.display = "block";
    });
}


// Set up screenshot previews

setupScreenshotPreview("dashboardImage", "dashboardPreview");

setupScreenshotPreview("formImage", "formPreview");

setupScreenshotPreview("recordsImage", "recordsPreview");


// Documentation loaded message

console.log("StudentHub project documentation loaded successfully!");
