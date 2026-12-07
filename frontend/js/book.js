// Member 2 - Book a Session

// ==========================================
// 1. DOM Elements
// ==========================================

const bookingForm = document.getElementById("booking-form");
const nameInput = document.getElementById("customer-name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const packageSelect = document.getElementById("package");
const dateInput = document.getElementById("session-date");
const hoursInput = document.getElementById("extra-hours");
const locationInput = document.getElementById("location");

const decreaseBtn = document.getElementById("decrease-hours");
const increaseBtn = document.getElementById("increase-hours");
const submitBtn = document.getElementById("submit-btn");

const messageBox = document.getElementById("message");

const summaryPackage = document.getElementById("summary-package");
const summaryHours = document.getElementById("summary-hours");
const summaryPrice = document.getElementById("summary-price");
const summaryExtraHours = document.getElementById("summary-extra-hours");
const summaryExtraCost = document.getElementById("summary-extra-cost");
const summaryTotal = document.getElementById("summary-total");

// Store packages received from the backend
let packages = [];

let isSubmitting = false;
let packagesLoaded = false;


// ==========================================
// 2. Minimum booking date
// ==========================================

function getMinimumDate() {
    const date = new Date();

    date.setDate(date.getDate() + 2);

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, "0");

    const day = String(date.getDate())
        .padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function setMinimumDate() {
    dateInput.min = getMinimumDate();
}


// ==========================================
// 3. Load packages from the database
// ==========================================

async function loadPackages() {

    submitBtn.disabled = true;
    packageSelect.disabled = true;

    try {

        packages = await api.get(
            "/bookings/package-options"
        );

        packageSelect.innerHTML = "";

        const defaultOption = document.createElement("option");

        defaultOption.value = "";
        defaultOption.textContent = "Choose a photography package";

        packageSelect.appendChild(defaultOption);

        packages.forEach(function (pkg) {

            const option = document.createElement("option");

            option.value = pkg.id;

            option.textContent =
                `${pkg.name} — ${money(pkg.price)}`;

            packageSelect.appendChild(option);

        });

        if (packages.length === 0) {

            showMessage(
                "No packages are currently available.",
                "error"
            );

            return;
        }

        // Preselect package from URL
        const packageId = qs("package_id") || qs("id");

        if (packageId) {

            const exists = packages.some(function (pkg) {
                return String(pkg.id) === packageId;
            });

            if (exists) {
                packageSelect.value = packageId;
            }
        }

        packagesLoaded = true;
        packageSelect.disabled = false;
        submitBtn.disabled = false;

        updateSummary();

    } catch (error) {

        packageSelect.innerHTML = "";

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Unable to load packages";

        packageSelect.appendChild(option);

        showMessage(error.message, "error");
    }
}


// ==========================================
// 4. Find selected package
// ==========================================

function getSelectedPackage() {

    return packages.find(function (pkg) {

        return String(pkg.id) === packageSelect.value;

    });
}


// ==========================================
// 5. Calculate booking price
// ==========================================

function calculatePrice(pkg, extraHours) {

    const basePrice = Number(pkg.price);
    const packageHours = Number(pkg.hours);

    const hourlyRate = basePrice / packageHours;

    const rawExtraCost = hourlyRate * extraHours;

    const total = Math.round(
        (basePrice + rawExtraCost) * 100
    ) / 100;

    const extraCost = Math.round(
        (total - basePrice) * 100
    ) / 100;

    return {
        basePrice: basePrice,
        extraCost: extraCost,
        total: total
    };
}


// ==========================================
// 6. Update live price summary
// ==========================================

function updateSummary() {

    const pkg = getSelectedPackage();

    const value = Number(hoursInput.value);

    const extraHours =
        Number.isInteger(value) &&
        value >= 0 &&
        value <= 5
            ? value
            : 0;

    summaryExtraHours.textContent = extraHours;

    if (!pkg) {

        summaryPackage.textContent = "Choose your package";

        summaryHours.textContent = "Session duration: —";

        summaryPrice.textContent = money(0);

        summaryExtraCost.textContent = money(0);

        summaryTotal.textContent = money(0);

        return;
    }

    const prices = calculatePrice(pkg, extraHours);

    const totalHours = Number(pkg.hours) + extraHours;

    summaryPackage.textContent = pkg.name;

    summaryHours.textContent =
        `Session duration: ${totalHours} hours`;

    summaryPrice.textContent = money(prices.basePrice);

    summaryExtraCost.textContent = money(prices.extraCost);

    summaryTotal.textContent = money(prices.total);
}


// ==========================================
// 7. Extra hours controls
// ==========================================

function updateHoursButtons() {

    const hours = Number(hoursInput.value);

    decreaseBtn.disabled = hours <= 0;

    increaseBtn.disabled = hours >= 5;
}

function changeHours(amount) {

    const currentHours = Number(hoursInput.value);

    const safeHours = Number.isInteger(currentHours)
        ? currentHours
        : 0;

    let newHours = safeHours + amount;

    newHours = Math.max(0, Math.min(5, newHours));

    hoursInput.value = newHours;

    clearFieldError(hoursInput, "hours-error");

    updateHoursButtons();

    updateSummary();
}

decreaseBtn.addEventListener("click", function () {

    changeHours(-1);

});

increaseBtn.addEventListener("click", function () {

    changeHours(1);

});

hoursInput.addEventListener("input", function () {

    updateHoursButtons();

    updateSummary();

});

packageSelect.addEventListener("change", function () {

    updateSummary();

});


// ==========================================
// 8. Validation messages
// ==========================================

function setFieldError(input, errorId, message) {

    const errorElement = document.getElementById(errorId);

    errorElement.textContent = message;

    input.classList.add("invalid");

    input.setAttribute("aria-invalid", "true");
}

function clearFieldError(input, errorId) {

    const errorElement = document.getElementById(errorId);

    errorElement.textContent = "";

    input.classList.remove("invalid");

    input.removeAttribute("aria-invalid");
}

function clearAllErrors() {

    clearFieldError(nameInput, "name-error");
    clearFieldError(phoneInput, "phone-error");
    clearFieldError(emailInput, "email-error");
    clearFieldError(packageSelect, "package-error");
    clearFieldError(dateInput, "date-error");
    clearFieldError(hoursInput, "hours-error");
    clearFieldError(locationInput, "location-error");
}


// ==========================================
// 9. Validate booking form
// ==========================================

function validateForm() {

    clearAllErrors();

    let isValid = true;

    const customerName = nameInput.value.trim();

    const phone = phoneInput.value.trim();

    const email = emailInput.value.trim();

    const sessionDate = dateInput.value;

    const extraHours = Number(hoursInput.value);

    const location = locationInput.value.trim();

    // Validate customer name

const namePattern = /^\p{L}[\p{L}\p{M}\s'-]*$/u;

if (
    customerName.length < 2 ||
    customerName.length > 100 ||
    !namePattern.test(customerName)
) {

    setFieldError(
        nameInput,
        "name-error",
        "Please enter a valid name using letters only."
    );

    isValid = false;
}


    // Validate Egyptian phone number

    const phonePattern = /^01\d{9}$/;

    if (!phonePattern.test(phone)) {

        setFieldError(
            phoneInput,
            "phone-error",
            "Enter an 11-digit phone number starting with 01."
        );

        isValid = false;
    }


    // Validate optional email

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        email &&
        (!emailPattern.test(email) || email.length > 150)
    ) {

        setFieldError(
            emailInput,
            "email-error",
            "Please enter a valid email address."
        );

        isValid = false;
    }


    // Validate selected package

    if (!getSelectedPackage()) {

        setFieldError(
            packageSelect,
            "package-error",
            "Please select a photography package."
        );

        isValid = false;
    }


    // Validate session date

    if (!sessionDate) {

        setFieldError(
            dateInput,
            "date-error",
            "Please select a session date."
        );

        isValid = false;

    } else if (sessionDate < getMinimumDate()) {

        setFieldError(
            dateInput,
            "date-error",
            "Book at least two days in advance."
        );

        isValid = false;
    }


    // Validate extra hours

    if (
        hoursInput.value.trim() === "" ||
        !Number.isInteger(extraHours) ||
        extraHours < 0 ||
        extraHours > 5
    ) {

        setFieldError(
            hoursInput,
            "hours-error",
            "Extra hours must be between 0 and 5."
        );

        isValid = false;
    }


    // Validate location

    if (!location || location.length > 255) {

        setFieldError(
            locationInput,
            "location-error",
            "Please enter a valid session location."
        );

        isValid = false;
    }

    return isValid;
}


// ==========================================
// 10. Clear errors while editing
// ==========================================

const validationFields = [
    [nameInput, "name-error"],
    [phoneInput, "phone-error"],
    [emailInput, "email-error"],
    [packageSelect, "package-error"],
    [dateInput, "date-error"],
    [hoursInput, "hours-error"],
    [locationInput, "location-error"]
];

validationFields.forEach(function (field) {

    const input = field[0];
    const errorId = field[1];

    input.addEventListener("input", function () {

        clearFieldError(input, errorId);

    });
});


// ==========================================
// 11. Submit booking to backend
// ==========================================

bookingForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (isSubmitting || !packagesLoaded) {
        return;
    }

    messageBox.innerHTML = "";

    if (!validateForm()) {

        const firstInvalidField =
            bookingForm.querySelector(".invalid");

        if (firstInvalidField) {
            firstInvalidField.focus();
        }

        return;
    }

    const bookingData = {

        customer_name: nameInput.value.trim(),

        phone: phoneInput.value.trim(),

        email: emailInput.value.trim() || null,

        package_id: Number(packageSelect.value),

        session_date: dateInput.value,

        extra_hours: Number(hoursInput.value),

        location: locationInput.value.trim()

    };

    isSubmitting = true;

    submitBtn.disabled = true;

    const originalButtonContent = submitBtn.innerHTML;

    submitBtn.textContent = "Submitting your booking...";

    try {

        const result = await api.post(
            "/bookings",
            bookingData
        );

        showMessage(
            `Booking successful! Your booking number is ` +
            `${result.booking_number}. ` +
            `Total: ${money(result.total)}. ` +
            `Status: ${result.status}.`,
            "success"
        );

        bookingForm.reset();

        clearAllErrors();

        setMinimumDate();

        updateHoursButtons();

        updateSummary();

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {

        showMessage(error.message, "error");

        messageBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } finally {

        isSubmitting = false;

        submitBtn.disabled = !packagesLoaded;

        submitBtn.innerHTML = originalButtonContent;
    }

});


// ==========================================
// 12. Initialize page
// ==========================================

setMinimumDate();

updateHoursButtons();

updateSummary();

loadPackages();
