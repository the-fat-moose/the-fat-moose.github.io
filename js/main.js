/* ==========================================================
   MAIN JAVASCRIPT FILE
   ==========================================================

   Manages interactive functionality and dynamic behavior
   shared across the portfolio website.

    Contents:
    1. Dynamic Copyright Year
    2. Email Copy Functionality
    3. Project Gallery Functionality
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


/* ==========================================================
   3. PROJECT GALLERY FUNCTIONALITY
   ========================================================== */

/**
 * Initializes interactive project gallery images and their
 * associated enlarged image preview dialog.
 *
 * This functionality is shared across all individual project
 * pages and automatically supports additional gallery images.
 */
function initializeProjectGallery() {

    // Retrieve all interactive gallery image buttons.
    // querySelectorAll returns a collection of matching elements.
    const galleryButtons = document.querySelectorAll(".project-gallery-button");

    // Retrieve the HTML elements required for the image preview.
    const galleryDialog = document.getElementById("gallery-dialog");
    const galleryDialogImage = document.getElementById("gallery-dialog-image");
    const galleryDialogCaption = document.getElementById("gallery-dialog-caption");
    const galleryDialogClose = document.getElementById("gallery-dialog-close");

    // Verify that all required elements exist.
    // This prevents errors on pages without a project gallery.
    if (galleryButtons.length === 0 || galleryDialog === null || galleryDialogImage === null || galleryDialogCaption === null || galleryDialogClose === null) {
        return;
    }

    // Store the gallery button that opened the image preview.
    // This allows keyboard focus to be restored when it closes.
    let activeGalleryButton = null;

    // Store the body's previous overflow value so that its
    // original scrolling behavior can be restored.
    let previousBodyOverflow = "";

    // Iterate through every gallery button on the current page.
    galleryButtons.forEach(function (galleryButton) {

        // Register a click event for the current gallery button.
        galleryButton.addEventListener("click", function () {

            // Retrieve the image contained within the button.
            const selectedImage = galleryButton.querySelector("img");

            // Retrieve the parent figure containing the image
            // and its associated descriptive caption.
            const galleryItem = galleryButton.closest(".project-gallery-item");

            // Verify that the required image and figure exist.
            if (selectedImage === null || galleryItem === null) {
                return;
            }

            // Retrieve the caption associated with the selected image.
            const selectedCaption = galleryItem.querySelector("figcaption");

            // Remember which gallery button opened the dialog.
            activeGalleryButton = galleryButton;

            // Assign the selected image to the enlarged preview.
            // currentSrc retrieves the image currently displayed
            // by the browser, while src provides a fallback.
            galleryDialogImage.src = selectedImage.currentSrc || selectedImage.src;

            // Preserve the original alternative text for accessibility.
            galleryDialogImage.alt = selectedImage.alt;

            // Display the image's caption if one exists.
            // Otherwise, use the image's alternative text.
            if (selectedCaption !== null) {
                galleryDialogCaption.textContent = selectedCaption.textContent.trim();
            } else {
                galleryDialogCaption.textContent = selectedImage.alt;
            }

            // Open the native HTML dialog as a modal.
            // This prevents interaction with the underlying webpage.
            galleryDialog.showModal();

            // Store the current scrolling behavior before modifying it.
            previousBodyOverflow = document.body.style.overflow;

            // Prevent the underlying webpage from scrolling
            // while the enlarged image preview is open.
            document.body.style.overflow = "hidden";

            // Move keyboard focus to the dialog's close button.
            galleryDialogClose.focus();

        });

    });

    // Close the image preview when the close button is clicked.
    galleryDialogClose.addEventListener("click", function () {

        galleryDialog.close();

    });

    // Detect clicks outside the visible dialog container.
    galleryDialog.addEventListener("click", function (event) {

        // Retrieve the position and dimensions of the dialog.
        const dialogBounds = galleryDialog.getBoundingClientRect();

        // Determine whether the click occurred outside
        // the visible boundaries of the dialog.
        const clickedOutside = event.clientX < dialogBounds.left || event.clientX > dialogBounds.right || event.clientY < dialogBounds.top || event.clientY > dialogBounds.bottom;

        // Close the dialog when its surrounding backdrop is clicked.
        if (event.target === galleryDialog && clickedOutside) {
            galleryDialog.close();
        }

    });

    // Execute cleanup whenever the dialog closes.
    //
    // This event also executes when the visitor presses Escape,
    // which is handled automatically by the native dialog element.
    galleryDialog.addEventListener("close", function () {

        // Restore the webpage's original scrolling behavior.
        document.body.style.overflow = previousBodyOverflow;

        // Clear the previously displayed image and caption.
        galleryDialogImage.removeAttribute("src");
        galleryDialogImage.alt = "";
        galleryDialogCaption.textContent = "";

        // Return keyboard focus to the gallery button
        // that originally opened the image preview.
        if (activeGalleryButton !== null) {

            activeGalleryButton.focus({ preventScroll: true });

            // Clear the stored reference after restoring focus.
            activeGalleryButton = null;

        }

    });

}


// Initialize project gallery functionality when the script executes.
initializeProjectGallery();