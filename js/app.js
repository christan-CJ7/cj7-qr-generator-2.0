import {
    getHistory,
    addHistory,
    deleteHistory,
    clearHistory
} from "./storage.js";

import {
    showError,
    clearError,
    showQRCode,
    resetQRCode,
    toggleInputMode,
    setGeneratingState,
    renderHistory
} from "./ui.js";


// ===================================
// DOM ELEMENTS
// ===================================

const qrType = document.getElementById("qrType");

const qrText = document.getElementById("qrText");

const locationInput = document.getElementById(
    "locationInput"
);

const qrColor = document.getElementById("qrColor");

const bgColor = document.getElementById("bgColor");

const generateBtn = document.getElementById(
    "generateBtn"
);

const downloadBtn = document.getElementById(
    "downloadBtn"
);

const clearHistoryBtn = document.getElementById(
    "clearHistoryBtn"
);

const qrCanvas = document.getElementById("qrCanvas");


// ===================================
// APPLICATION CONFIGURATION
// ===================================

const QR_API_URL = "https://api.qrserver.com/v1/create-qr-code/";

const QR_SIZE = 320;


// ===================================
// GET INPUT CONTENT
// ===================================

function getQRContent() {

    const type = qrType.value;

    if (type === "location") {

        const location = locationInput.value.trim();

        if (!location) {
            throw new Error("Please enter a location.");
        }

        return {
            type: "location",

            content:
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(location)
        };

    }

    const text = qrText.value.trim();

    if (!text) {
        throw new Error("Please enter some text or a URL.");
    }

    return {
        type: "text",
        content: text
    };

}


// ===================================
// GENERATE QR IMAGE
// ===================================

async function generateQRImage(content) {

    const parameters = new URLSearchParams({

        size: `${QR_SIZE}x${QR_SIZE}`,

        data: content,

        color: qrColor.value.replace("#", ""),

        bgcolor: bgColor.value.replace("#", ""),

        ecc: "M",

        format: "png"

    });

    const response = await fetch(
        `${QR_API_URL}?${parameters.toString()}`
    );

    if (!response.ok) {
        throw new Error("QR service is currently unavailable.");
    }

    const imageBlob = await response.blob();

    if (!imageBlob.type.startsWith("image/")) {
        throw new Error("Invalid QR image received.");
    }

    const imageBitmap = await createImageBitmap(imageBlob);

    const context = qrCanvas.getContext("2d");

    context.clearRect(
        0,
        0,
        QR_SIZE,
        QR_SIZE
    );

    context.drawImage(
        imageBitmap,
        0,
        0,
        QR_SIZE,
        QR_SIZE
    );

    imageBitmap.close();

    showQRCode();

}


// ===================================
// MAIN QR GENERATION FUNCTION
// ===================================

async function generateQRCode(saveToHistory = true) {

    clearError();

    try {

        setGeneratingState(true);

        const qrData = getQRContent();

        await generateQRImage(qrData.content);

        // Save QR history
        if (saveToHistory) {

            const saved = addHistory({

                content: qrData.content,

                type: qrData.type,

                qrColor: qrColor.value,

                bgColor: bgColor.value

            });

            if (!saved) {
                showError("QR generated, but history could not be saved.");
            }

        }

        updateHistory();

    } catch (error) {

        resetQRCode();

        showError(
            error.message || "Something went wrong."
        );

        console.error("QR Generation Error:", error);

    } finally {

        setGeneratingState(false);

    }

}


// ===================================
// UPDATE HISTORY
// ===================================

function updateHistory() {

    const history = getHistory();

    renderHistory(
        history,
        handleDeleteHistory,
        handleSelectHistory
    );

}


// ===================================
// DELETE HISTORY
// ===================================

function handleDeleteHistory(id) {

    const deleted = deleteHistory(id);

    if (deleted) {
        updateHistory();
    } else {
        showError("Unable to delete history.");
    }

}


// ===================================
// SELECT HISTORY
// ===================================

async function handleSelectHistory(item) {

    qrType.value = item.type;

    toggleInputMode(item.type);

    if (item.type === "location") {

        try {

            const url = new URL(item.content);

            locationInput.value =
                url.searchParams.get("query") || "";

        } catch {

            showError("Invalid saved location.");

            return;

        }

    } else {

        qrText.value = item.content;

    }

    qrColor.value = item.qrColor || "#000000";

    bgColor.value = item.bgColor || "#ffffff";

    await generateQRCode(false);

}


// ===================================
// DOWNLOAD QR CODE
// ===================================

function downloadQRCode() {

    if (qrCanvas.hidden) {
        showError("Generate a QR code first.");
        return;
    }

    try {

        const downloadLink = document.createElement("a");

        downloadLink.download =
            `CJ7-QR-${Date.now()}.png`;

        downloadLink.href = qrCanvas.toDataURL("image/png");

        downloadLink.click();

    } catch (error) {

        showError("Unable to download QR code.");

        console.error(error);

    }

}


// ===================================
// CLEAR ALL HISTORY
// ===================================

function handleClearHistory() {

    const history = getHistory();

    if (history.length === 0) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete all QR history?"
    );

    if (!confirmed) {
        return;
    }

    if (clearHistory()) {

        updateHistory();

        clearError();

    } else {

        showError("Unable to clear QR history.");

    }

}


// ===================================
// EVENT LISTENERS
// ===================================

// Generate QR
generateBtn.addEventListener("click", () => {

    generateQRCode();

});


// Switch QR Type
qrType.addEventListener("change", () => {

    toggleInputMode(qrType.value);

    clearError();

});


// Download QR
downloadBtn.addEventListener("click", () => {

    downloadQRCode();

});


// Clear History
clearHistoryBtn.addEventListener("click", () => {

    handleClearHistory();

});


// ===================================
// APPLICATION INITIALIZATION
// ===================================

function initializeApp() {

    toggleInputMode(qrType.value);

    resetQRCode();

    updateHistory();

    console.log("CJ7 QR Generator initialized successfully.");

}


// Start Application
initializeApp();