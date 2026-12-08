/* ==========================================================
   MAIN JAVASCRIPT FILE
   ==========================================================

   Manages interactive functionality and dynamic behavior
   shared across the portfolio website.

   Contents:
   1. Dynamic Copyright Year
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