/* ==========================================================
   MAIN JAVASCRIPT FILE
   ==========================================================

   Manages interactive functionality and dynamic behavior
   shared across the portfolio website.

   Contents:
    1. Dynamic Copyright Year
    2. Email Copy Functionality
   ========================================================== */


/* ==========================================================
   1. DYNAMIC COPYRIGHT YEAR
   ========================================================== */

/**
 * Updates the copyright year displayed in the website footer.
 *
 * This prevents the copyright year from becoming outdated
 * and eliminates the need to manually update every webpage
 * at the beginning of each calendar year.
 */
function updateCopyrightYear() {

    // Retrieve the HTML element with the specified ID.
    // The document object represents the current HTML document.
    const copyrightYearElement = document.getElementById("copyright-year");

    // Verify that the element exists before modifying it.
    // This prevents errors on pages without a footer.
    if (copyrightYearElement !== null) {

        // Create a Date object representing the current
        // date and time according to the visitor's device.
        const currentDate = new Date();

        // Retrieve the four-digit calendar year.
        const currentYear = currentDate.getFullYear();

        // Replace the element's displayed text with the year.
        copyrightYearElement.textContent = currentYear;
    }
}


// Execute the function when this script runs.
//
// The defer attribute in our HTML script element ensures
// that the HTML document has been parsed before execution.
updateCopyrightYear();

/* ==========================================================
   2. EMAIL COPY FUNCTIONALITY
   ========================================================== */

/**
 * Initializes the email copy button and its associated
 * clipboard functionality.
 *
 * Visitors can copy the professional email address without
 * requiring a configured default email application.
 */
function initializeEmailCopy() {

    // Retrieve the HTML elements required for clipboard functionality.
    const emailAddressElement = document.getElementById("contact-email-address");
    const copyButton = document.getElementById("copy-email-button");
    const copyStatus = document.getElementById("copy-email-status");

    // Verify that all required elements exist.
    // This prevents errors on pages without the contact section.
    if (emailAddressElement === null || copyButton === null || copyStatus === null) {
        return;
    }

    // Retrieve the displayed email address.
    // trim() removes surrounding whitespace and line breaks.
    const emailAddress = emailAddressElement.textContent.trim();

    // Store the identifier of the active feedback timer.
    // This allows an existing timer to be cancelled if necessary.
    let feedbackTimeout = null;

    // Register a function that executes whenever the button is clicked.
    // The async keyword allows the function to await asynchronous operations.
    copyButton.addEventListener("click", async function () {

        // Cancel any existing feedback timer.
        clearTimeout(feedbackTimeout);

        // Attempt to copy the email address to the visitor's clipboard.
        try {

            // The Clipboard API provides access to the system clipboard.
            // await pauses this function until the copy operation finishes.
            await navigator.clipboard.writeText(emailAddress);

            // Update the button text to confirm successful copying.
            copyButton.textContent = "Copied!";

            // Add a CSS class to provide additional visual feedback.
            copyButton.classList.add("copied");

            // Announce successful copying to the visitor.
            copyStatus.textContent = "Email address copied to clipboard.";

        } catch (error) {

            // Handle cases where clipboard access is unavailable
            // or denied by the visitor's browser.
            copyButton.textContent = "Copy Email";
            copyButton.classList.remove("copied");

            // The visible email address remains available
            // for manual selection and copying.
            copyStatus.textContent = "Unable to copy automatically. Please copy the email address manually.";

            // Log the error to assist with development and debugging.
            console.warn("Unable to copy email address:", error);
        }

        // Restore the button and clear the feedback message
        // after 2,000 milliseconds (2 seconds).
        feedbackTimeout = setTimeout(function () {

            copyButton.textContent = "Copy Email";
            copyButton.classList.remove("copied");
            copyStatus.textContent = "";

        }, 2000);
    });
}


// Initialize email copy functionality when the script executes.
initializeEmailCopy();