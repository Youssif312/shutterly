
// Member 2 - My Bookings

// ==========================================
// 1. DOM Elements
// ==========================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const searchError = document.getElementById("search-error");

const messageBox = document.getElementById("message");

const resultsHeader = document.getElementById("results-header");
const resultsCount = document.getElementById("results-count");

const initialState = document.getElementById("initial-state");
const loadingState = document.getElementById("loading-state");
const emptyState = document.getElementById("empty-state");

const bookingList = document.getElementById("booking-list");

// Cancellation dialog

const cancelDialog = document.getElementById("cancel-dialog");

const cancelBookingNumber =
    document.getElementById("cancel-booking-number");

const keepBookingBtn =
    document.getElementById("keep-booking-btn");

const confirmCancelBtn =
    document.getElementById("confirm-cancel-btn");


// ==========================================
// 2. Page variables
// ==========================================

let bookings = [];

let currentSearch = "";

let selectedBooking = null;

let isSearching = false;

let isCancelling = false;

const cancellableStatuses = [
    "requested",
    "confirmed"
];

const validStatuses = [
    "requested",
    "confirmed",
    "done",
    "cancelled"
];


// ==========================================
// 3. Search validation
// ==========================================

function validateSearch(value) {

    clearSearchError();

    if (!value) {

        showSearchError(
            "Please enter your phone number or email."
        );

        return false;
    }

    const phonePattern = /^01\d{9}$/;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const validPhone = phonePattern.test(value);

    const validEmail =
        value.length <= 150 &&
        emailPattern.test(value);

    if (!validPhone && !validEmail) {

        showSearchError(
            "Enter a valid email or an 11-digit phone number starting with 01."
        );

        return false;
    }

    return true;
}

function showSearchError(message) {

    searchError.textContent = message;

    searchInput.classList.add("invalid");

    searchInput.setAttribute("aria-invalid", "true");
}

function clearSearchError() {

    searchError.textContent = "";

    searchInput.classList.remove("invalid");

    searchInput.removeAttribute("aria-invalid");
}

searchInput.addEventListener("input", function () {

    clearSearchError();

});


// ==========================================
// 4. Control page states
// ==========================================

function hideAllStates() {

    initialState.hidden = true;

    loadingState.hidden = true;

    emptyState.hidden = true;

    resultsHeader.hidden = true;

    bookingList.innerHTML = "";
}

function showLoadingState() {

    hideAllStates();

    loadingState.hidden = false;
}

function showEmptyState() {

    hideAllStates();

    emptyState.hidden = false;
}


// ==========================================
// 5. Format session date
// ==========================================

function formatSessionDate(value) {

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

        month: "long",

        year: "numeric"

    });
}


// ==========================================
// 6. Status messages
// ==========================================

function getStatusNote(status) {

    switch (status) {

        case "requested":
            return "Waiting for studio confirmation.";

        case "confirmed":
            return "Your session has been confirmed.";

        case "done":
            return "Your photography session is complete.";

        case "cancelled":
            return "This booking has been cancelled.";

        default:
            return "Booking status unavailable.";
    }
}


// ==========================================
// 7. Icons used in booking cards
// ==========================================

const bookingIcons = {

    calendar: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <rect x="3" y="5" width="18"
                  height="16" rx="2"></rect>

            <path d="M16 3v4M8 3v4M3 10h18"></path>

        </svg>
    `,

    clock: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <circle cx="12" cy="12" r="9"></circle>

            <path d="M12 7v5l3 2"></path>

        </svg>
    `,

    phone: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="M22 16.9v3a2 2 0 0 1-2.2 2
                     18 18 0 0 1-7.8-2.8
                     18 18 0 0 1-5.5-5.5
                     18 18 0 0 1-2.8-7.8
                     A2 2 0 0 1 5.7 3h3
                     a2 2 0 0 1 2 1.7
                     l.5 3a2 2 0 0 1-.6 2
                     L9.3 11a14 14 0 0 0 5.7 5.7
                     l1.3-1.3a2 2 0 0 1 2-.6
                     l3 .5a2 2 0 0 1 1.7 1.6z"></path>

        </svg>
    `,

    mail: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <rect x="3" y="5" width="18"
                  height="14" rx="2"></rect>

            <path d="m3 7 9 6 9-6"></path>

        </svg>
    `,

    location: `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.7"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            <path d="M20 10c0 5-8 11-8 11
                     S4 15 4 10a8 8 0 1 1 16 0z"></path>

            <circle cx="12" cy="10" r="2.5"></circle>

        </svg>
    `
};


// ==========================================
// 8. Create booking detail
// ==========================================

function createDetail(icon, label, value, fullWidth = false) {

    return `

        <div class="booking-detail ${fullWidth ? "full-width" : ""}">

            <span class="detail-icon">

                ${bookingIcons[icon] || ""}

            </span>

            <div class="detail-text">

                <span>${escapeHtml(label)}</span>

                <strong>${escapeHtml(value)}</strong>

            </div>

        </div>

    `;
}


// ==========================================
// 9. Create booking card
// ==========================================

function createBookingCard(booking) {

    const status = validStatuses.includes(booking.status)
        ? booking.status
        : "unknown";

    const canCancel =
        cancellableStatuses.includes(status);

    const card = document.createElement("article");

    card.className = "booking-card";

    card.dataset.status = status;

    const extraHours = Number(booking.extra_hours || 0);

    card.innerHTML = `

        <div class="booking-card-header">

            <span class="booking-reference">

                ${escapeHtml(booking.booking_number || "Unavailable")}

            </span>

            <span class="badge ${status}">

                ${escapeHtml(status)}

            </span>

        </div>

        <h3 class="booking-card-title">

            ${escapeHtml(booking.package_name || "Photography session")}

        </h3>

        <p class="booking-card-customer">

            Booked by ${escapeHtml(booking.customer_name)}

        </p>

        <div class="booking-details">

            ${createDetail(
                "calendar",
                "Session date",
                formatSessionDate(booking.session_date)
            )}

            ${createDetail(
                "clock",
                "Extra hours",
                `${extraHours} ${extraHours === 1 ? "hour" : "hours"}`
            )}

            ${createDetail(
                "phone",
                "Phone number",
                booking.phone || "Not provided"
            )}

            ${createDetail(
                "mail",
                "Email address",
                booking.email || "Not provided"
            )}

            ${createDetail(
                "location",
                "Session location",
                booking.location || "Not provided",
                true
            )}

        </div>

        <p class="booking-status-note">

            ${escapeHtml(getStatusNote(status))}

        </p>

        <div class="booking-card-footer">

            <div class="booking-total">

                <span>Total amount</span>

                <strong>

                    ${escapeHtml(money(booking.total))}

                </strong>

            </div>

            ${canCancel ? `

                <button
                    type="button"
                    class="cancel-booking-btn"
                >

                    Cancel booking

                </button>

            ` : ""}

        </div>

    `;

    // Add cancellation event only when allowed

    if (canCancel) {

        const cancelButton =
            card.querySelector(".cancel-booking-btn");

        cancelButton.addEventListener("click", function () {

            openCancelDialog(booking);

        });
    }

    return card;
}


// ==========================================
// 10. Render booking cards
// ==========================================

function renderBookings() {

    hideAllStates();

    if (bookings.length === 0) {

        showEmptyState();

        return;
    }

    resultsHeader.hidden = false;

    resultsCount.textContent =
        `${bookings.length} ${
            bookings.length === 1
                ? "booking"
                : "bookings"
        } found`;

    bookings.forEach(function (booking) {

        const card = createBookingCard(booking);

        bookingList.appendChild(card);

    });
}


// ==========================================
// 11. Search bookings from API
// ==========================================

async function searchBookings(search) {

    if (isSearching || isCancelling) {
        return;
    }

    isSearching = true;

    currentSearch = search;

    bookings = [];

    messageBox.innerHTML = "";

    searchBtn.disabled = true;

    searchInput.disabled = true;

    const originalContent = searchBtn.innerHTML;

    searchBtn.textContent = "Searching...";

    showLoadingState();

    try {

        const data = await api.get(
            `/bookings?search=${encodeURIComponent(search)}`
        );

        // Keep only exact phone or email matches

        const normalizedSearch =
            search.trim().toLowerCase();

        bookings = data.filter(function (booking) {

            const phone = String(
                booking.phone || ""
            ).trim();

            const email = String(
                booking.email || ""
            ).trim().toLowerCase();

            return (
                phone === normalizedSearch ||
                email === normalizedSearch
            );

        });

        renderBookings();

    } catch (error) {

        hideAllStates();

        showMessage(error.message, "error");

    } finally {

        isSearching = false;

        searchBtn.disabled = false;

        searchInput.disabled = false;

        searchBtn.innerHTML = originalContent;
    }
}


// ==========================================
// 12. Search form submit event
// ==========================================

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (isSearching || isCancelling) {
        return;
    }

    const search = searchInput.value.trim();

    messageBox.innerHTML = "";

    if (!validateSearch(search)) {

        bookings = [];

        hideAllStates();

        initialState.hidden = false;

        searchInput.focus();

        return;
    }

    await searchBookings(search);

});


// ==========================================
// 13. Open cancellation dialog
// ==========================================

function openCancelDialog(booking) {

    if (isCancelling || isSearching) {
        return;
    }

    if (!cancellableStatuses.includes(booking.status)) {

        showMessage(
            "This booking cannot be cancelled.",
            "error"
        );

        return;
    }

    selectedBooking = booking;

    cancelBookingNumber.textContent =
        booking.booking_number;

    cancelDialog.showModal();
}


// ==========================================
// 14. Close cancellation dialog
// ==========================================

keepBookingBtn.addEventListener("click", function () {

    if (isCancelling) {
        return;
    }

    cancelDialog.close();

});

cancelDialog.addEventListener("cancel", function (event) {

    if (isCancelling) {
        event.preventDefault();
    }

});

cancelDialog.addEventListener("close", function () {

    selectedBooking = null;

});


// ==========================================
// 15. Cancel booking using PATCH API
// ==========================================

confirmCancelBtn.addEventListener("click", async function () {

    if (!selectedBooking || isCancelling) {
        return;
    }

    const bookingId = selectedBooking.id;

    const bookingNumber = selectedBooking.booking_number;

    isCancelling = true;

    confirmCancelBtn.disabled = true;

    keepBookingBtn.disabled = true;

    const originalContent =
        confirmCancelBtn.textContent;

    confirmCancelBtn.textContent = "Cancelling...";

    messageBox.innerHTML = "";

    try {

        const updatedBooking = await api.patch(
            `/bookings/${bookingId}/status`,
            {
                status: "cancelled"
            }
        );

        // Update the matching booking in the array

        bookings = bookings.map(function (booking) {

            if (Number(booking.id) === Number(bookingId)) {

                return {
                    ...booking,
                    ...updatedBooking,
                    status: "cancelled"
                };
            }

            return booking;

        });

        cancelDialog.close();

        // Update the cards without reloading the page

        renderBookings();

        showMessage(
            `Booking ${bookingNumber} has been cancelled successfully.`,
            "success"
        );

        messageBox.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });

    } catch (error) {

        cancelDialog.close();

        showMessage(
            error.message,
            "error"
        );

        messageBox.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });

    } finally {

        isCancelling = false;

        confirmCancelBtn.disabled = false;

        keepBookingBtn.disabled = false;

        confirmCancelBtn.textContent = originalContent;
    }

});


// ==========================================
// 16. Initialize page
// ==========================================

hideAllStates();

initialState.hidden = false;
