// DOM Elements
const qrPreview = document.getElementById("qrPreview");
const qrCanvas = document.getElementById("qrCanvas");

const previewPlaceholder = document.getElementById(
    "previewPlaceholder"
);

const historyContainer = document.getElementById(
    "historyContainer"
);

const errorMessage = document.getElementById(
    "errorMessage"
);

const downloadBtn = document.getElementById(
    "downloadBtn"
);


// Show Error Message
export function showError(message) {

    errorMessage.textContent = message;

}


// Clear Error Message
export function clearError() {

    errorMessage.textContent = "";

}


// Show QR Code
export function showQRCode() {

    previewPlaceholder.hidden = true;
    qrCanvas.hidden = false;

    downloadBtn.disabled = false;

}


// Reset QR Preview
export function resetQRCode() {

    const context = qrCanvas.getContext("2d");

    context.clearRect(
        0,
        0,
        qrCanvas.width,
        qrCanvas.height
    );

    qrCanvas.hidden = true;
    previewPlaceholder.hidden = false;

    downloadBtn.disabled = true;

}


// Toggle Input Fields
export function toggleInputMode(type) {

    const textGroup = document.getElementById(
        "textInputGroup"
    );

    const locationGroup = document.getElementById(
        "locationInputGroup"
    );

    if (type === "location") {

        textGroup.classList.add("hidden");

        locationGroup.classList.remove("hidden");

    } else {

        textGroup.classList.remove("hidden");

        locationGroup.classList.add("hidden");

    }

}


// Set Button Loading State
export function setGeneratingState(isGenerating) {

    const generateBtn = document.getElementById(
        "generateBtn"
    );

    generateBtn.disabled = isGenerating;

    generateBtn.textContent = isGenerating
        ? "Generating..."
        : "Generate QR Code";

}


// Render QR History
export function renderHistory(
    history,
    onDelete,
    onSelect
) {

    historyContainer.replaceChildren();

    // Empty History
    if (history.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent =
            "No QR codes generated yet.";

        emptyMessage.className = "empty-history";

        historyContainer.appendChild(emptyMessage);

        return;

    }


    // Create History Cards
    history.forEach(item => {

        const card = document.createElement("article");

        card.className = "history-card";


        // QR Information
        const information = document.createElement("div");

        information.className = "history-info";


        const type = document.createElement("span");

        type.className = "history-type";

        type.textContent = item.type === "location"
            ? "Location QR"
            : "Text / URL";


        const content = document.createElement("p");

        content.className = "history-content";

        content.textContent = item.content;


        const date = document.createElement("small");

        date.className = "history-date";

        const parsedDate = new Date(item.createdAt);

        date.textContent = Number.isNaN(parsedDate.getTime())
            ? "Date unavailable"
            : parsedDate.toLocaleString();


        information.append(
            type,
            content,
            date
        );


        // Select Button
        const selectButton = document.createElement("button");

        selectButton.type = "button";

        selectButton.className = "history-select-btn";

        selectButton.textContent = "Generate Again";

        selectButton.addEventListener("click", () => {

            onSelect(item);

        });


        // Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "history-delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {

            onDelete(item.id);

        });


        // Actions
        const actions = document.createElement("div");

        actions.className = "history-actions";

        actions.append(
            selectButton,
            deleteButton
        );


        // Build Card
        card.append(
            information,
            actions
        );

        historyContainer.appendChild(card);

    });

}