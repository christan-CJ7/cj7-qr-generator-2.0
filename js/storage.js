const STORAGE_KEY = "cj7_qr_history";
const MAX_HISTORY = 30;



// Get QR History
export function getHistory() {

    try {

        const history = localStorage.getItem(STORAGE_KEY);

        if (!history) {
            return [];
        }

        const parsedHistory = JSON.parse(history);

        if (!Array.isArray(parsedHistory)) {
            return [];
        }

        return parsedHistory.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.content === "string" &&
            ["text", "location"].includes(item.type)
        );

    } catch (error) {

        console.error("Unable to load QR history:", error);
        return [];

    }

}



// Save QR History
export function saveHistory(history) {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );

        return true;

    } catch (error) {

        console.error("Unable to save QR history:", error);
        return false;

    }

}


// Add New QR Entry
export function addHistory(entry) {

    const history = getHistory();

    const newEntry = {

        id: crypto.randomUUID(),

        content: entry.content,
        type: entry.type,

        qrColor: entry.qrColor,
        bgColor: entry.bgColor,

        createdAt: new Date().toISOString()

    };

    history.unshift(newEntry);

    // Keep only latest 30 entries
    const updatedHistory = history.slice(0, MAX_HISTORY);

    return saveHistory(updatedHistory);

}


// Delete Individual Entry
export function deleteHistory(id) {

    const history = getHistory();

    const updatedHistory = history.filter(
        item => item.id !== id
    );

    return saveHistory(updatedHistory);

}


// Clear All History
export function clearHistory() {

    try {

        localStorage.removeItem(STORAGE_KEY);
        return true;

    } catch (error) {

        console.error("Unable to clear history:", error);
        return false;

    }

}