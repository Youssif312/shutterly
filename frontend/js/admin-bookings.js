
// Member 2 - Admin Manage Bookings

// ==========================================
// 1. DOM Elements
// ==========================================

const messageBox = document.getElementById("message");

const refreshBtn = document.getElementById("refresh-btn");

const filterForm = document.getElementById("filter-form");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");

const applyFiltersBtn =
    document.getElementById("apply-filters-btn");

const clearFiltersBtn =
    document.getElementById("clear-filters-btn");

// Statistics

const statTotal = document.getElementById("stat-total");
const statRequested = document.getElementById("stat-requested");
const statConfirmed = document.getElementById("stat-confirmed");
const statDone = document.getElementById("stat-done");
const statCancelled = document.getElementById("stat-cancelled");

// Table elements

const tableContainer =
    document.getElementById("table-container");

const tableBody =
    document.getElementById("bookings-table-body");

const loadingState =
    document.getElementById("loading-state");

const emptyState =
    document.getElementById("empty-state");

const resultsCount =
    document.getElementById("results-count");

const tableInfo =
    document.getElementById("table-info");

// Details dialog

const detailsDialog =
    document.getElementById("details-dialog");

const detailsContent =
    document.getElementById("booking-details-content");

const closeDetailsBtn =
    document.getElementById("close-details-btn");

const doneDetailsBtn =
    document.getElementById("done-details-btn");

// Status dialog

const statusDialog =
    document.getElementById("status-dialog");

const statusBookingNumber =
    document.getElementById("status-booking-number");

const currentBookingStatus =
    document.getElementById("current-booking-status");

const statusForm =
    document.getElementById("status-form");

const newStatus =
    document.getElementById("new-status");

const statusError =
    document.getElementById("status-error");

const closeStatusBtn =
    document.getElementById("close-status-btn");

const saveStatusBtn =
    document.getElementById("save-status-btn");

// Delete dialog

const deleteDialog =
    document.getElementById("delete-dialog");

const deleteBookingNumber =
    document.getElementById("delete-booking-number");

const closeDeleteBtn =
    document.getElementById("close-delete-btn");

const confirmDeleteBtn =
    document.getElementById("confirm-delete-btn");


// ==========================================
// 2. Page variables
// ==========================================

let allBookings = [];

let displayedBookings = [];

let selectedBooking = null;

let isLoading = false;

let isUpdating = false;

let isDeleting = false;

let detailsRequestId = 0;

const validStatuses = [
    "requested",
    "confirmed",
    "done",
    "cancelled"
];

const cancellableStatuses = [
    "requested",
    "confirmed"
];


// ==========================================
// 3. Format dates
// ==========================================

function formatDate(value) {

    if (!value) {
        return "Not available";
    }

    const date = new Date(
        String(value).slice(0, 10) + "T00:00:00"
    );

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-GB", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });
}


// ==========================================
// 4. Create status badge
// ==========================================

function createStatusBadge(status) {

    const safeStatus = validStatuses.includes(status)
        ? status
        : "unknown";

    return `
        <span class="badge ${safeStatus}">
            ${escapeHtml(safeStatus)}
        </span>
    `;
}


// ==========================================
// 5. Update statistics
// ==========================================

function updateStatistics() {

    statTotal.textContent = allBookings.length;

    statRequested.textContent =
        allBookings.filter(function (booking) {

            return booking.status === "requested";

        }).length;

    statConfirmed.textContent =
        allBookings.filter(function (booking) {

            return booking.status === "confirmed";

        }).length;

    statDone.textContent =
        allBookings.filter(function (booking) {

            return booking.status === "done";

        }).length;

    statCancelled.textContent =
        allBookings.filter(function (booking) {

            return booking.status === "cancelled";

        }).length;
}


// ==========================================
// 6. Page loading states
// ==========================================

function showLoadingState() {

    loadingState.hidden = false;

    emptyState.hidden = true;

    tableContainer.hidden = true;

    tableInfo.textContent = "Loading reservations...";

    resultsCount.textContent = "Loading...";
}

function hideLoadingState() {

    loadingState.hidden = true;
}

function showEmptyState() {

    loadingState.hidden = true;

    tableContainer.hidden = true;

    emptyState.hidden = false;

    resultsCount.textContent = "0 bookings";

    tableInfo.textContent = "No matching reservations.";
}

function setFilterControlsDisabled(disabled) {

    refreshBtn.disabled = disabled;

    applyFiltersBtn.disabled = disabled;

    clearFiltersBtn.disabled = disabled;

    searchInput.disabled = disabled;

    statusFilter.disabled = disabled;
}


// ==========================================
// 7. Action button icons
// ==========================================

const actionIcons = {

    view: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="M2 12s3.6-7 10-7
                     10 7 10 7
                     -3.6 7-10 7
                     -10-7-10-7z"></path>

            <circle cx="12" cy="12" r="3"></circle>

        </svg>
    `,

    edit: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="m16 3 5 5-12 12-6 1 1-6z"></path>

            <path d="m13 6 5 5"></path>

        </svg>
    `,

    delete: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="M3 6h18M8 6V3h8v3"></path>

            <path d="m5 6 1 15h12l1-15"></path>

            <path d="M10 10v7M14 10v7"></path>

        </svg>
    `
};


// ==========================================
// 8. Create booking table row
// ==========================================

function createBookingRow(booking) {

    const row = document.createElement("tr");

    row.innerHTML = `

        <td>
            <span class="booking-reference">
                ${escapeHtml(booking.booking_number || "—")}
            </span>
        </td>

        <td>
            <span class="customer-name">
                ${escapeHtml(booking.customer_name)}
            </span>

            <span class="customer-contact">
                ${escapeHtml(booking.phone || "—")}
            </span>

            <span class="customer-contact">
                ${escapeHtml(booking.email || "No email")}
            </span>
        </td>

        <td>
            <span class="package-name">
                ${escapeHtml(booking.package_name)}
            </span>
        </td>

        <td>
            <span class="booking-date">
                ${escapeHtml(formatDate(booking.session_date))}
            </span>
        </td>

        <td>
            <span class="booking-amount">
                ${escapeHtml(money(booking.total))}
            </span>
        </td>

        <td>
            ${createStatusBadge(booking.status)}
        </td>

        <td>

            <div class="booking-actions">

                <button
                    type="button"
                    class="action-btn view-btn"
                    title="View booking details"
                    aria-label="View booking details"
                >
                    ${actionIcons.view}
                </button>

                <button
                    type="button"
                    class="action-btn edit-btn"
                    title="Update booking status"
                    aria-label="Update booking status"
                >
                    ${actionIcons.edit}
                </button>

                <button
                    type="button"
                    class="action-btn delete-btn"
                    title="Delete booking"
                    aria-label="Delete booking"
                >
                    ${actionIcons.delete}
                </button>

            </div>

        </td>

    `;

    const viewBtn = row.querySelector(".view-btn");

    const editBtn = row.querySelector(".edit-btn");

    const deleteBtn = row.querySelector(".delete-btn");

    viewBtn.addEventListener("click", function () {

        openDetailsDialog(booking.id);

    });

    editBtn.addEventListener("click", function () {

        openStatusDialog(booking);

    });

    deleteBtn.addEventListener("click", function () {

        openDeleteDialog(booking);

    });

    return row;
}


// ==========================================
// 9. Render booking table
// ==========================================

function renderBookings() {

    tableBody.innerHTML = "";

    hideLoadingState();

    if (displayedBookings.length === 0) {

        showEmptyState();

        return;
    }

    emptyState.hidden = true;

    tableContainer.hidden = false;

    displayedBookings.forEach(function (booking) {

        const row = createBookingRow(booking);

        tableBody.appendChild(row);

    });

    const count = displayedBookings.length;

    resultsCount.textContent =
        `${count} ${count === 1 ? "booking" : "bookings"}`;

    tableInfo.textContent =
        `Showing ${count} of ${allBookings.length} bookings.`;
}


// ==========================================
// 10. Load bookings from API
// ==========================================

async function loadBookings(clearMessage = true) {

    if (isLoading || isUpdating || isDeleting) {
        return;
    }

    isLoading = true;

    if (clearMessage) {

        messageBox.innerHTML = "";

    }

    setFilterControlsDisabled(true);

    showLoadingState();

    try {

        // Get all bookings for statistics

        allBookings = await api.get("/bookings");

        updateStatistics();

        // Read filters

        const search = searchInput.value.trim();

        const status = statusFilter.value;

        const params = new URLSearchParams();

        if (search) {

            params.set("search", search);

        }

        if (status) {

            params.set("status", status);

        }

        const query = params.toString();

        // Get filtered bookings when needed

        if (query) {

            displayedBookings = await api.get(
                `/bookings?${query}`
            );

        } else {

            displayedBookings = [...allBookings];

        }

        renderBookings();

    } catch (error) {

        hideLoadingState();

        tableContainer.hidden = true;

        emptyState.hidden = true;

        tableBody.innerHTML = "";

        resultsCount.textContent = "Unavailable";

        tableInfo.textContent =
            "Unable to load reservations.";

        showMessage(error.message, "error");

    } finally {

        isLoading = false;

        setFilterControlsDisabled(false);
    }
}


// ==========================================
// 11. Search and filter events
// ==========================================

filterForm.addEventListener("submit", function (event) {

    event.preventDefault();

    loadBookings();

});

statusFilter.addEventListener("change", function () {

    loadBookings();

});

clearFiltersBtn.addEventListener("click", function () {

    filterForm.reset();

    loadBookings();

});

refreshBtn.addEventListener("click", function () {

    loadBookings();

});


// ==========================================
// 12. Create booking detail item
// ==========================================

function createDetailItem(label, value, fullWidth = false) {

    return `

        <div class="detail-item ${fullWidth ? "full-width" : ""}">

            <span>${escapeHtml(label)}</span>

            <strong>${escapeHtml(value)}</strong>

        </div>

    `;
}


// ==========================================
// 13. Render booking details
// ==========================================

function renderBookingDetails(booking) {

    const hours = Number(booking.extra_hours || 0);

    detailsContent.innerHTML = `

        <div class="details-reference">

            <span>Booking reference</span>

            <strong>
                ${escapeHtml(booking.booking_number)}
            </strong>

        </div>

        <div class="details-grid">

            ${createDetailItem(
                "Customer name",
                booking.customer_name
            )}

            ${createDetailItem(
                "Phone number",
                booking.phone
            )}

            ${createDetailItem(
                "Email address",
                booking.email || "Not provided",
                true
            )}

            ${createDetailItem(
                "Photography package",
                booking.package_name,
                true
            )}

            ${createDetailItem(
                "Session date",
                formatDate(booking.session_date)
            )}

            ${createDetailItem(
                "Extra hours",
                `${hours} ${hours === 1 ? "hour" : "hours"}`
            )}

            ${createDetailItem(
                "Session location",
                booking.location || "Not provided",
                true
            )}

            ${createDetailItem(
                "Created at",
                formatDate(booking.created_at)
            )}

            <div class="detail-item">

                <span>Booking status</span>

                ${createStatusBadge(booking.status)}

            </div>

        </div>

        <div class="details-total">

            <span>Total booking amount</span>

            <strong>
                ${escapeHtml(money(booking.total))}
            </strong>

        </div>

    `;
}


// ==========================================
// 14. Get booking details by ID
// ==========================================

async function openDetailsDialog(bookingId) {

    if (isLoading || isUpdating || isDeleting) {
        return;
    }

    const requestId = ++detailsRequestId;

    messageBox.innerHTML = "";

    detailsContent.innerHTML = `

        <div class="admin-state">

            <div class="admin-spinner"></div>

            <p>Loading booking details...</p>

        </div>

    `;

    detailsDialog.showModal();

    try {

        const booking = await api.get(
            `/bookings/${bookingId}`
        );

        if (
            detailsDialog.open &&
            requestId === detailsRequestId
        ) {

            renderBookingDetails(booking);

        }

    } catch (error) {

        if (
            detailsDialog.open &&
            requestId === detailsRequestId
        ) {

            detailsDialog.close();

            showMessage(error.message, "error");

        }
    }
}

closeDetailsBtn.addEventListener("click", function () {

    detailsDialog.close();

});

doneDetailsBtn.addEventListener("click", function () {

    detailsDialog.close();

});

detailsDialog.addEventListener("close", function () {

    detailsRequestId++;

});


// ==========================================
// 15. Open status update dialog
// ==========================================

function openStatusDialog(booking) {

    if (isLoading || isUpdating || isDeleting) {
        return;
    }

    selectedBooking = booking;

    statusBookingNumber.textContent =
        booking.booking_number;

    currentBookingStatus.innerHTML =
        createStatusBadge(booking.status);

    statusError.textContent = "";

    newStatus.removeAttribute("aria-invalid");

    // Reset all status options

    Array.from(newStatus.options).forEach(function (option) {

        option.disabled = false;

    });

    // Do not allow invalid cancellation

    const cancelledOption =
        newStatus.querySelector('option[value="cancelled"]');

    cancelledOption.disabled =
        !cancellableStatuses.includes(booking.status);

    // Require the admin to choose a different status

    const currentOption =
        Array.from(newStatus.options).find(function (option) {

            return option.value === booking.status;

        });

    if (currentOption) {

        currentOption.disabled = true;

    }

    newStatus.value = "";

    statusDialog.showModal();
}


// ==========================================
// 16. Validate new status
// ==========================================

function validateNewStatus(status) {

    statusError.textContent = "";

    newStatus.removeAttribute("aria-invalid");

    if (!validStatuses.includes(status)) {

        statusError.textContent =
            "Please select a valid booking status.";

        newStatus.setAttribute("aria-invalid", "true");

        return false;
    }

    if (status === selectedBooking.status) {

        statusError.textContent =
            "Please select a different status.";

        newStatus.setAttribute("aria-invalid", "true");

        return false;
    }

    if (
        status === "cancelled" &&
        !cancellableStatuses.includes(selectedBooking.status)
    ) {

        statusError.textContent =
            "This booking cannot be cancelled.";

        newStatus.setAttribute("aria-invalid", "true");

        return false;
    }

    return true;
}

newStatus.addEventListener("change", function () {

    statusError.textContent = "";

    newStatus.removeAttribute("aria-invalid");

});


// ==========================================
// 17. Update booking status using PATCH
// ==========================================

statusForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!selectedBooking || isUpdating) {
        return;
    }

    const status = newStatus.value;

    if (!validateNewStatus(status)) {
        return;
    }

    const bookingId = selectedBooking.id;

    const bookingNumber =
        selectedBooking.booking_number;

    isUpdating = true;

    saveStatusBtn.disabled = true;

    closeStatusBtn.disabled = true;

    newStatus.disabled = true;

    saveStatusBtn.textContent = "Saving...";

    messageBox.innerHTML = "";

    let success = false;

    try {

        await api.patch(
            `/bookings/${bookingId}/status`,
            {
                status: status
            }
        );

        success = true;

        statusDialog.close();

        showMessage(
            `Booking ${bookingNumber} updated to ${status}.`,
            "success"
        );

    } catch (error) {

        statusError.textContent = error.message;

    } finally {

        isUpdating = false;

        saveStatusBtn.disabled = false;

        closeStatusBtn.disabled = false;

        newStatus.disabled = false;

        saveStatusBtn.textContent = "Save changes";
    }

    // Reload data without reloading the page

    if (success) {

        await loadBookings(false);

    }

});

closeStatusBtn.addEventListener("click", function () {

    if (!isUpdating) {

        statusDialog.close();

    }
});

statusDialog.addEventListener("cancel", function (event) {

    if (isUpdating) {

        event.preventDefault();

    }
});

statusDialog.addEventListener("close", function () {

    selectedBooking = null;

});


// ==========================================
// 18. Open delete confirmation dialog
// ==========================================

function openDeleteDialog(booking) {

    if (isLoading || isUpdating || isDeleting) {
        return;
    }

    selectedBooking = booking;

    deleteBookingNumber.textContent =
        booking.booking_number;

    deleteDialog.showModal();
}


// ==========================================
// 19. Delete booking using DELETE API
// ==========================================

confirmDeleteBtn.addEventListener("click", async function () {

    if (!selectedBooking || isDeleting) {
        return;
    }

    const bookingId = selectedBooking.id;

    const bookingNumber =
        selectedBooking.booking_number;

    isDeleting = true;

    confirmDeleteBtn.disabled = true;

    closeDeleteBtn.disabled = true;

    confirmDeleteBtn.textContent = "Deleting...";

    messageBox.innerHTML = "";

    let success = false;

    try {

        await api.delete(
            `/bookings/${bookingId}`
        );

        success = true;

        deleteDialog.close();

        showMessage(
            `Booking ${bookingNumber} deleted successfully.`,
            "success"
        );

    } catch (error) {

        deleteDialog.close();

        showMessage(error.message, "error");

    } finally {

        isDeleting = false;

        confirmDeleteBtn.disabled = false;

        closeDeleteBtn.disabled = false;

        confirmDeleteBtn.textContent = "Delete booking";
    }

    // Refresh table and statistics

    if (success) {

        await loadBookings(false);

    }

});

closeDeleteBtn.addEventListener("click", function () {

    if (!isDeleting) {

        deleteDialog.close();

    }
});

deleteDialog.addEventListener("cancel", function (event) {

    if (isDeleting) {

        event.preventDefault();

    }
});

deleteDialog.addEventListener("close", function () {

    selectedBooking = null;

});


// ==========================================
// 20. Initialize page
// ==========================================

loadBookings();
