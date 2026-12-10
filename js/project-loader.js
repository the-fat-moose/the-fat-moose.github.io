// ==========================================================
// PROJECT DATA LOADER
// ==========================================================
//
// Responsible for retrieving project-specific JSON data
// and dynamically populating the shared project page.
//
// TABLE OF CONTENTS
//  1. Project Identification
//  2. Project Data Retrieval
//  3. Project Data Validation
//  4. Project Introduction Rendering
//  5. Project Hero Media Rendering
//  6. Project Facts Rendering
//  7. Written Content Rendering
//  8. Project Gallery Rendering
//  9. Shared Icon Generation
// 10. Shared Resource Button Generation
// 11. Project Documentation Rendering
// 12. External Project Links Rendering
// 13. Project Page State Management
// 14. Project Initialization
//
// ==========================================================


// ==========================================================
// 1. PROJECT IDENTIFICATION
// ==========================================================

// Retrieves the project identifier from the current page URL.
function getProjectId() {

    // Converts the URL's query string into an object
    // that allows individual parameters to be retrieved.
    const parameters = new URLSearchParams(window.location.search);

    // Retrieves the value associated with the "id" parameter.
    const projectId = parameters.get("id");

    // Ensures the identifier exists and contains only lowercase
    // letters, numbers, and hyphens.
    //
    // This prevents invalid identifiers and directory traversal.
    if (!projectId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectId)) {
        return null;
    }

    // Returns the validated project identifier.
    return projectId;
}


// ==========================================================
// 2. PROJECT DATA RETRIEVAL
// ==========================================================

// Retrieves and validates the JSON data for a selected project.
//
// The project identifier determines which JSON file is loaded
// from the project's centralized data directory.
async function loadProjectData(projectId) {

    // Constructs the relative path to the project's JSON file.
    const filePath = `../data/projects/${projectId}.json`;

    // Requests the project data from the server.
    const response = await fetch(filePath);

    // Ensures the requested JSON file was successfully retrieved.
    if (!response.ok) {
        throw new Error(`Unable to load project data: ${response.status}`);
    }

    // Converts the JSON response into a JavaScript object.
    const projectData = await response.json();

    // Validates all required and optional project properties
    // before allowing the data to reach the rendering functions.
    validateProjectData(projectData, projectId);

    // Returns the successfully retrieved and validated project data.
    return projectData;
}


// ==========================================================
// 3. PROJECT INTRODUCTION RENDERING
// ==========================================================

// Populates the project introduction using the loaded JSON data.
function renderProjectIntroduction(projectData) {

    // Updates the browser tab title to identify the selected project.
    document.title = `${projectData.title} | Shelby Leggott`;

    // Updates the page description used by search engines.
    const metaDescription = document.querySelector('meta[name="description"]');
    metaDescription.content = projectData.description;

    // Retrieves the HTML elements responsible for displaying
    // the project's introductory information.
    const projectTitle = document.getElementById("project-title");
    const projectMetadata = document.getElementById("project-metadata");
    const projectDescription = document.getElementById("project-description");
    const projectTechnologies = document.getElementById("project-technologies");

    // Displays the project name.
    projectTitle.textContent = projectData.title;

    // Combines the development role and year into a single line.
    projectMetadata.textContent = `${projectData.role} | ${projectData.year}`;

    // Displays the project's short description.
    projectDescription.textContent = projectData.description;

    // Removes any existing technology tags before generating new ones.
    projectTechnologies.replaceChildren();

    // Generates an individual list item for every technology
    // specified in the project's JSON file.
    projectData.technologies.forEach(technology => {

        // Creates a new HTML list item.
        const technologyTag = document.createElement("li");

        // Assigns the technology name as plain text.
        technologyTag.textContent = technology;

        // Adds the completed tag to the technology list.
        projectTechnologies.appendChild(technologyTag);

    });
}


// ==========================================================
// 4. PROJECT DATA VALIDATION
// ==========================================================

// Determines whether a value is a valid JSON object.
//
// Arrays and null values are excluded because JavaScript
// also identifies them as objects when using typeof.
function isValidObject(value) {

    return value !== null && typeof value === "object" && !Array.isArray(value);
}


// Determines whether a value is a nonempty string.
//
// Trimming whitespace prevents strings containing only
// spaces from being considered valid content.
function isNonEmptyString(value) {

    return typeof value === "string" && value.trim().length > 0;
}


// Determines whether a value is an array of nonempty strings.
//
// The every() method verifies that each individual array
// element satisfies the string validation requirements.
function isStringArray(value) {

    return Array.isArray(value) && value.every(item => isNonEmptyString(item));
}


// Determines whether a resource URL uses a supported protocol.
//
// Supports relative file paths within the portfolio and
// absolute HTTP or HTTPS URLs for external resources.
function isValidResourceUrl(value) {

    // Rejects missing, empty, or incorrectly typed values.
    if (!isNonEmptyString(value)) {
        return false;
    }

    try {

        // Resolves relative paths against the current project page.
        const resourceUrl = new URL(value, window.location.href);

        // Restricts resources to supported web protocols.
        return ["http:", "https:"].includes(resourceUrl.protocol);

    } catch (error) {

        // Rejects values that cannot be interpreted as URLs.
        return false;
    }
}


// Throws a descriptive error when a validation condition fails.
//
// Centralizing this behavior prevents repetitive conditional
// statements throughout the project validation functions.
function assertValid(condition, message) {

    if (!condition) {
        throw new Error(`Invalid project data: ${message}`);
    }
}


// Validates the required properties of a project JSON file.
//
// These properties must exist for every project, regardless
// of which optional sections the project includes.
function validateRequiredProjectProperties(projectData, projectId) {

    // Ensures the project data is a valid JSON object.
    assertValid(isValidObject(projectData), "Project data must be an object.");

    // Validates the project's unique identifier.
    assertValid(isNonEmptyString(projectData.id), "Project ID must be a nonempty string.");

    // Ensures the loaded project matches the requested project.
    assertValid(projectData.id === projectId, "Project ID does not match the requested project.");

    // Validates the project's display title.
    assertValid(isNonEmptyString(projectData.title), "Project title must be a nonempty string.");

    // Validates the developer's role within the project.
    assertValid(isNonEmptyString(projectData.role), "Project role must be a nonempty string.");

    // Validates the project's development year or year range.
    assertValid(isNonEmptyString(projectData.year), "Project year must be a nonempty string.");

    // Validates the project's introductory description.
    assertValid(isNonEmptyString(projectData.description), "Project description must be a nonempty string.");

    // Ensures the project contains a valid thumbnail object.
    assertValid(isValidObject(projectData.thumbnail), "Project thumbnail must be an object.");

    // Validates the thumbnail's image source.
    assertValid(isValidResourceUrl(projectData.thumbnail.src), "Project thumbnail must contain a valid image URL.");

    // Validates the thumbnail's accessibility description.
    assertValid(isNonEmptyString(projectData.thumbnail.alt), "Project thumbnail must contain alternative text.");

    // Ensures the technologies property contains valid strings.
    assertValid(isStringArray(projectData.technologies), "Project technologies must be an array of nonempty strings.");

    // Ensures at least one technology tag is provided.
    assertValid(projectData.technologies.length > 0, "Project must contain at least one technology.");
}


// Validates the project's optional hero media configuration.
//
// Hero media may contain either a promotional image or
// an embedded YouTube gameplay video.
function validateProjectHero(hero) {

    // Allows the hero property to be omitted or explicitly disabled.
    if (hero === undefined || hero === null) {
        return;
    }

    // Ensures the hero configuration is a valid JSON object.
    assertValid(isValidObject(hero), "Hero media must be an object.");

    // Restricts hero media to the supported media types.
    assertValid(["image", "video"].includes(hero.type), "Hero media type must be image or video.");

    // Ensures the media source uses a supported URL protocol.
    assertValid(isValidResourceUrl(hero.src), "Hero media must contain a valid resource URL.");

    // Ensures the media contains an accessibility description.
    assertValid(isNonEmptyString(hero.alt), "Hero media must contain alternative text.");

    // Validates the optional caption when one is provided.
    if (hero.caption !== undefined) {
        assertValid(isNonEmptyString(hero.caption), "Hero caption must be a nonempty string.");
    }

    // Applies additional validation to embedded video resources.
    if (hero.type === "video") {

        // Resolves the video URL into its individual components.
        const videoUrl = new URL(hero.src, window.location.href);

        // Defines the supported YouTube video hosting domains.
        const approvedHosts = ["www.youtube.com", "www.youtube-nocookie.com"];

        // Ensures embedded videos use a secure HTTPS connection.
        assertValid(videoUrl.protocol === "https:", "Hero video must use HTTPS.");

        // Prevents embedding videos from unsupported websites.
        assertValid(approvedHosts.includes(videoUrl.hostname), "Hero video must use an approved YouTube domain.");

        // Ensures the URL references an embedded YouTube video.
        assertValid(/^\/embed\/[A-Za-z0-9_-]{11}$/.test(videoUrl.pathname), "Hero video must use a valid YouTube embed URL.");
    }
}


// Validates the project's optional facts array.
//
// Each fact must contain a descriptive label and a
// corresponding value to display within the facts grid.
function validateProjectFacts(facts) {

    // Allows the facts property to be omitted.
    if (facts === undefined) {
        return;
    }

    // Ensures the supplied facts are stored in an array.
    assertValid(Array.isArray(facts), "Project facts must be an array.");

    // Validates every individual fact within the array.
    facts.forEach((fact, index) => {

        // Converts the zero-based array index into a readable number.
        const factNumber = index + 1;

        // Ensures the individual fact is a valid JSON object.
        assertValid(isValidObject(fact), `Fact ${factNumber} must be an object.`);

        // Ensures the fact contains a descriptive label.
        assertValid(isNonEmptyString(fact.label), `Fact ${factNumber} must contain a nonempty label.`);

        // Ensures the fact contains a corresponding display value.
        assertValid(isNonEmptyString(fact.value), `Fact ${factNumber} must contain a nonempty value.`);

    });
}


// Validates an optional written content section.
//
// Parameters:
// blocks: Contains the section's individual content blocks.
// sectionName: Identifies the section in validation errors.
function validateWrittenContent(blocks, sectionName) {

    // Allows the written content section to be omitted.
    if (blocks === undefined) {
        return;
    }

    // Ensures the section contains an array of content blocks.
    assertValid(Array.isArray(blocks), `${sectionName} must be an array.`);

    // Defines the content block types supported by our renderer.
    const supportedTypes = ["heading", "paragraph", "list", "orderedList"];

    // Validates every individual content block.
    blocks.forEach((block, index) => {

        // Creates a descriptive identifier for validation errors.
        const blockName = `${sectionName} block ${index + 1}`;

        // Ensures the individual content block is a valid JSON object.
        assertValid(isValidObject(block), `${blockName} must be an object.`);

        // Ensures the content block uses a supported type.
        assertValid(supportedTypes.includes(block.type), `${blockName} contains an unsupported content type.`);

        // Validates the text used by headings and paragraphs.
        if (block.type === "heading" || block.type === "paragraph") {

            // Ensures the block contains meaningful display text.
            assertValid(isNonEmptyString(block.text), `${blockName} must contain nonempty text.`);

        } else {

            // Validates the items used by ordered and unordered lists.
            assertValid(isStringArray(block.items), `${blockName} must contain an array of nonempty strings.`);

            // Prevents individual list blocks from being empty.
            assertValid(block.items.length > 0, `${blockName} must contain at least one list item.`);
        }

    });
}


// Validates the project's optional image gallery.
//
// Each gallery image must contain a valid image source
// and alternative text. Captions are optional.
function validateProjectGallery(gallery) {

    // Allows the gallery property to be omitted.
    if (gallery === undefined) {
        return;
    }

    // Ensures the gallery contains an array of images.
    assertValid(Array.isArray(gallery), "Project gallery must be an array.");

    // Validates every individual image within the gallery.
    gallery.forEach((image, index) => {

        // Creates a descriptive identifier for validation errors.
        const imageName = `Gallery image ${index + 1}`;

        // Ensures the image configuration is a valid JSON object.
        assertValid(isValidObject(image), `${imageName} must be an object.`);

        // Ensures the image source uses a supported URL protocol.
        assertValid(isValidResourceUrl(image.src), `${imageName} must contain a valid image URL.`);

        // Ensures the image contains meaningful alternative text.
        assertValid(isNonEmptyString(image.alt), `${imageName} must contain alternative text.`);

        // Validates the optional caption when one is provided.
        if (image.caption !== undefined) {

            assertValid(isNonEmptyString(image.caption), `${imageName} caption must be a nonempty string.`);
        }

    });
}


// Validates the project's optional documentation array.
//
// Each document must contain the information necessary
// to generate its documentation card and resource buttons.
function validateProjectDocuments(documents) {

    // Allows the documents property to be omitted.
    if (documents === undefined) {
        return;
    }

    // Ensures the documentation contains an array of documents.
    assertValid(Array.isArray(documents), "Project documents must be an array.");

    // Validates every individual document within the array.
    documents.forEach((documentData, index) => {

        // Creates a descriptive identifier for validation errors.
        const documentName = `Document ${index + 1}`;

        // Ensures the document configuration is a valid JSON object.
        assertValid(isValidObject(documentData), `${documentName} must be an object.`);

        // Ensures the document contains a descriptive title.
        assertValid(isNonEmptyString(documentData.title), `${documentName} must contain a nonempty title.`);

        // Ensures the document contains a meaningful description.
        assertValid(isNonEmptyString(documentData.description), `${documentName} must contain a nonempty description.`);

        // Ensures an icon identifier has been provided.
        // Unsupported identifiers are handled by the icon generator.
        assertValid(isNonEmptyString(documentData.icon), `${documentName} must contain an icon identifier.`);

        // Ensures the document contains a display format.
        assertValid(isNonEmptyString(documentData.format), `${documentName} must contain a document format.`);

        // Allows unavailable documents to explicitly use null.
        // Available documents must contain a valid resource URL.
        assertValid(documentData.src === null || isValidResourceUrl(documentData.src), `${documentName} source must be a valid resource URL or null.`);

    });
}


// Validates the project's optional external links array.
//
// Each external link must contain the information necessary
// to generate its resource card and navigation button.
function validateProjectLinks(links) {

    // Allows the links property to be omitted.
    if (links === undefined) {
        return;
    }

    // Ensures the external resources are stored in an array.
    assertValid(Array.isArray(links), "Project links must be an array.");

    // Validates every individual external resource.
    links.forEach((link, index) => {

        // Creates a descriptive identifier for validation errors.
        const linkName = `External link ${index + 1}`;

        // Ensures the link configuration is a valid JSON object.
        assertValid(isValidObject(link), `${linkName} must be an object.`);

        // Ensures the resource contains a descriptive title.
        assertValid(isNonEmptyString(link.title), `${linkName} must contain a nonempty title.`);

        // Ensures the resource contains a meaningful description.
        assertValid(isNonEmptyString(link.description), `${linkName} must contain a nonempty description.`);

        // Ensures an icon identifier has been provided.
        // Unsupported identifiers are handled by the icon generator.
        assertValid(isNonEmptyString(link.icon), `${linkName} must contain an icon identifier.`);

        // Ensures the navigation button contains a visible label.
        assertValid(isNonEmptyString(link.buttonText), `${linkName} must contain nonempty button text.`);

        // Allows unavailable resources to explicitly use null.
        // Available resources must contain a valid resource URL.
        assertValid(link.url === null || isValidResourceUrl(link.url), `${linkName} URL must be a valid resource URL or null.`);

    });
}


// Validates all optional properties within a project JSON file.
//
// Each individual validator is responsible for determining
// whether its corresponding property is present and valid.
function validateOptionalProjectProperties(projectData) {

    // Validates the project's hero image or embedded video.
    validateProjectHero(projectData.hero);

    // Validates the project's informational facts.
    validateProjectFacts(projectData.facts);

    // Validates each written content section using the
    // shared content block validation function.
    validateWrittenContent(projectData.overview, "Project Overview");
    validateWrittenContent(projectData.contributions, "My Contributions");
    validateWrittenContent(projectData.technicalHighlights, "Technical Highlights");
    validateWrittenContent(projectData.challenges, "Challenges & Solutions");

    // Validates the project's image gallery.
    validateProjectGallery(projectData.gallery);

    // Validates the project's downloadable documentation.
    validateProjectDocuments(projectData.documents);

    // Validates the project's external resource links.
    validateProjectLinks(projectData.links);
}


// Validates the complete project JSON structure before rendering.
//
// Required properties are validated first to ensure the
// project data contains a valid object and core information.
//
// Optional properties are then validated to ensure all
// supplied project sections can be rendered correctly.
function validateProjectData(projectData, projectId) {

    // Validates the project's required properties.
    validateRequiredProjectProperties(projectData, projectId);

    // Validates the project's optional properties.
    validateOptionalProjectProperties(projectData);
}


// ==========================================================
// 5. PROJECT HERO MEDIA RENDERING
// ==========================================================

// Generates the featured image or video for the selected project.
function renderProjectHero(projectData) {

    // Retrieves the hero section and its media container.
    const heroSection = document.getElementById("project-hero");
    const heroMedia = document.getElementById("project-hero-media");

    // Retrieves the hero information from the project JSON file.
    const hero = projectData.hero;

    // Removes any previously generated media.
    heroMedia.replaceChildren();

    // Hides the entire section if no hero media is provided.
    if (!hero || !hero.src) {
        heroSection.hidden = true;
        return;
    }

    // Stores the media element that will be generated.
    let mediaElement;

    // Generates an image when the hero type is "image".
    if (hero.type === "image") {

        // Creates an HTML image element.
        mediaElement = document.createElement("img");

        // Assigns the image path and accessible alternative text.
        mediaElement.src = hero.src;
        mediaElement.alt = hero.alt || projectData.title;

    }

    // Generates an embedded video when the hero type is "video".
    else if (hero.type === "video") {

        // Creates an iframe for the previously validated YouTube video.
        mediaElement = document.createElement("iframe");

        // Assigns the validated embedded video URL.
        mediaElement.src = hero.src;

        // Provides an accessible description of the embedded video.
        mediaElement.title = hero.alt;

        // Allows the viewer to enter fullscreen mode.
        mediaElement.allowFullscreen = true;
    }

    // Prevents unsupported media types from being rendered.
    else {
        throw new Error(`Unsupported hero media type: ${hero.type}`);
    }

    // Adds the generated media element to the figure.
    heroMedia.appendChild(mediaElement);

    // Generates a caption only when one is provided.
    if (hero.caption) {

        // Creates a semantic figure caption.
        const caption = document.createElement("figcaption");

        // Assigns the caption using plain text.
        caption.textContent = hero.caption;

        // Adds the caption beneath the featured media.
        heroMedia.appendChild(caption);

    }

    // Reveals the completed hero section.
    heroSection.hidden = false;
}


// ==========================================================
// 6. PROJECT FACTS RENDERING
// ==========================================================

// Generates individual fact cards using the project's JSON data.
function renderProjectFacts(projectData) {

    // Retrieves the project facts section and its content container.
    const factsSection = document.getElementById("project-facts-section");
    const factsContent = document.getElementById("project-facts-content");

    // Retrieves the facts array from the project JSON file.
    const facts = projectData.facts;

    // Removes any previously generated fact cards.
    factsContent.replaceChildren();

    // Hides the entire section if no project facts are provided.
    if (!Array.isArray(facts) || facts.length === 0) {
        factsSection.hidden = true;
        return;
    }

    // Generates an individual card for every project fact.
    facts.forEach(fact => {

        // Creates the container responsible for the card's visual styling.
        const factCard = document.createElement("div");
        factCard.className = "project-fact";

        // Creates a description term containing the fact's label.
        const factLabel = document.createElement("dt");
        factLabel.textContent = fact.label;

        // Creates a description detail containing the fact's value.
        const factValue = document.createElement("dd");
        factValue.textContent = fact.value;

        // Adds the label and value to the completed fact card.
        factCard.appendChild(factLabel);
        factCard.appendChild(factValue);

        // Adds the completed card to the project facts grid.
        factsContent.appendChild(factCard);

    });

    // Reveals the completed project facts section.
    factsSection.hidden = false;
}


// ==========================================================
// 7. WRITTEN CONTENT RENDERING
// ==========================================================

// Converts supported inline formatting into HTML elements.
//
// Supported formatting:
// **text** creates bold text.
// *text* creates italic text.
//
// All other content is treated as plain text rather than HTML.
function appendFormattedText(parentElement, text) {

    // Defines the formatting patterns supported by the renderer.
    // Bold formatting is checked before italic formatting.
    const formattingPattern = /\*\*(.+?)\*\*|\*([^*]+)\*/g;

    // Tracks the position of the last processed character.
    let currentIndex = 0;

    // Stores each formatting match found within the text.
    let match;

    // Searches the text for supported formatting patterns.
    while ((match = formattingPattern.exec(text)) !== null) {

        // Retrieves any unformatted text preceding the match.
        const plainText = text.slice(currentIndex, match.index);

        // Adds the unformatted text without interpreting it as HTML.
        parentElement.appendChild(document.createTextNode(plainText));

        // Determines whether the matched text uses bold formatting.
        const isBold = match[1] !== undefined;

        // Creates the appropriate semantic HTML element.
        const formattedElement = document.createElement(isBold ? "strong" : "em");

        // Assigns the text contained within the formatting markers.
        formattedElement.textContent = isBold ? match[1] : match[2];

        // Adds the formatted element to its parent.
        parentElement.appendChild(formattedElement);

        // Advances past the processed formatting markers.
        currentIndex = formattingPattern.lastIndex;
    }

    // Retrieves any remaining unformatted text.
    const remainingText = text.slice(currentIndex);

    // Adds the remaining text to the parent element.
    parentElement.appendChild(document.createTextNode(remainingText));
}


// Generates an HTML element from an individual JSON content block.
//
// Supported block types:
// - heading: Creates a subsection heading.
// - paragraph: Creates a paragraph of formatted text.
// - list: Creates an unordered bullet list.
// - orderedList: Creates a numbered list.
function createContentBlock(block) {

    // Stores the HTML element generated for the content block.
    let contentElement;

    // Determines which HTML element should be generated
    // based on the content block's specified type.
    switch (block.type) {

        case "heading":

            // Creates a subsection heading.
            contentElement = document.createElement("h3");

            // Populates the heading with formatted text.
            appendFormattedText(contentElement, block.text);

            break;

        case "paragraph":

            // Creates a standard paragraph.
            contentElement = document.createElement("p");

            // Populates the paragraph with formatted text.
            appendFormattedText(contentElement, block.text);

            break;

        case "list":
        case "orderedList":

            // Determines whether the list uses bullets or numbers.
            const listType = block.type === "list" ? "ul" : "ol";

            // Creates the appropriate HTML list element.
            contentElement = document.createElement(listType);

            // Generates an individual list item for each entry.
            block.items.forEach(item => {

                // Creates a new list item.
                const listItem = document.createElement("li");

                // Populates the list item with formatted text.
                appendFormattedText(listItem, item);

                // Adds the completed item to the list.
                contentElement.appendChild(listItem);

            });

            break;

        default:

            // Reports unsupported content block types
            // to assist with debugging invalid JSON data.
            throw new Error(`Unsupported content block type: ${block.type}`);
    }

    // Returns the completed HTML element to the calling function.
    return contentElement;
}


// Generates the written content for an individual case study section.
//
// Parameters:
// sectionId: Identifies the outer HTML section.
// contentId: Identifies the container receiving generated content.
// blocks: Contains the content blocks defined in the project JSON file.
function renderWrittenSection(sectionId, contentId, blocks) {

    // Retrieves the section and its associated content container.
    const section = document.getElementById(sectionId);
    const content = document.getElementById(contentId);

    // Removes any previously generated content.
    content.replaceChildren();

    // Hides the entire section if no content blocks are provided.
    // This allows individual projects to omit unnecessary sections.
    if (!Array.isArray(blocks) || blocks.length === 0) {
        section.hidden = true;
        return;
    }

    // Creates a temporary document fragment to hold generated elements
    // before inserting them into the visible webpage.
    const fragment = document.createDocumentFragment();

    // Processes each content block in the order defined in the JSON file.
    blocks.forEach(block => {

        // Generates the appropriate HTML element for the content block.
        const contentElement = createContentBlock(block);

        // Adds the generated element to the temporary fragment.
        fragment.appendChild(contentElement);

    });

    // Inserts all generated content into the section's container.
    content.appendChild(fragment);

    // Reveals the completed case study section.
    section.hidden = false;
}


// ==========================================================
// 8. PROJECT GALLERY RENDERING
// ==========================================================

// Generates gallery image cards using the project's JSON data.
function renderProjectGallery(projectData) {

    // Retrieves the gallery section and responsive image grid.
    const gallerySection = document.getElementById("project-gallery-section");
    const galleryGrid = document.getElementById("project-gallery-grid");

    // Retrieves the gallery images from the project JSON file.
    const gallery = projectData.gallery;

    // Removes any previously generated gallery items.
    galleryGrid.replaceChildren();

    // Hides the entire gallery if no images are provided.
    if (!Array.isArray(gallery) || gallery.length === 0) {
        gallerySection.hidden = true;
        return;
    }

    // Creates a temporary container for the generated gallery items.
    const fragment = document.createDocumentFragment();

    // Generates an individual gallery card for every image.
    gallery.forEach(image => {

        // Creates the figure containing the image and its caption.
        const galleryItem = document.createElement("figure");
        galleryItem.className = "project-gallery-item";

        // Creates the interactive button used to enlarge the image.
        const galleryButton = document.createElement("button");
        galleryButton.type = "button";
        galleryButton.className = "project-gallery-button";

        // Provides accessibility information for screen readers.
        galleryButton.setAttribute("aria-label", `Enlarge ${image.alt}`);
        galleryButton.setAttribute("aria-haspopup", "dialog");

        // Creates the gallery image using the supplied file path.
        const galleryImage = document.createElement("img");
        galleryImage.src = image.src;
        galleryImage.alt = image.alt;

        // Delays image loading until the image approaches the viewport.
        galleryImage.loading = "lazy";

        // Creates the overlay displayed when hovering over the image.
        const galleryOverlay = document.createElement("span");
        galleryOverlay.className = "project-gallery-overlay";
        galleryOverlay.textContent = "View Image ↗";

        // Prevents screen readers from announcing redundant overlay text.
        galleryOverlay.setAttribute("aria-hidden", "true");

        // Adds the image and overlay to the interactive button.
        galleryButton.appendChild(galleryImage);
        galleryButton.appendChild(galleryOverlay);

        // Adds the completed image button to the gallery item.
        galleryItem.appendChild(galleryButton);

        // Generates a caption if one is provided in the JSON file.
        if (image.caption) {

            const galleryCaption = document.createElement("figcaption");
            galleryCaption.textContent = image.caption;

            galleryItem.appendChild(galleryCaption);
        }

        // Adds the completed gallery item to the temporary container.
        fragment.appendChild(galleryItem);

    });

    // Inserts all generated gallery items into the responsive grid.
    galleryGrid.appendChild(fragment);

    // Reveals the completed project gallery.
    gallerySection.hidden = false;
}


// ==========================================================
// 9. SHARED ICON GENERATION
// ==========================================================

// Generates an SVG icon using a supported icon identifier.
function createProjectIcon(iconName) {

    // Defines the namespace required when creating SVG elements.
    const svgNamespace = "http://www.w3.org/2000/svg";

    // Stores the drawing instructions for each supported icon.
    // Each string describes the lines and shapes of an SVG path.
    const iconPaths = {

        "file-text": [
            "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z",
            "M14 2v6h6",
            "M8 13h8",
            "M8 17h8"
        ],

        "file-code": [
            "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z",
            "M14 2v6h6",
            "m10 12-3 3 3 3",
            "m14 12 3 3-3 3"
        ],

        "github": [
            "M9 19c-4.3 1.4-4.3-2.5-6-3",
            "M15 22v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 18.8 5a4.9 4.9 0 0 0-.1-3.7S17.6 1 15 2.7a13.4 13.4 0 0 0-7 0C5.4 1 4.3 1.3 4.3 1.3A4.9 4.9 0 0 0 4.2 5a5.3 5.3 0 0 0-1.4 3.7c0 5.3 3.1 6.5 6.1 6.8a3.4 3.4 0 0 0-.9 2.6V22"
        ],

        "youtube": [
            "M22 12c0 2.4-.3 4.5-.7 5.5a2.8 2.8 0 0 1-2 1.9C17.5 20 12 20 12 20s-5.5 0-7.3-.6a2.8 2.8 0 0 1-2-1.9C2.3 16.5 2 14.4 2 12s.3-4.5.7-5.5a2.8 2.8 0 0 1 2-1.9C6.5 4 12 4 12 4s5.5 0 7.3.6a2.8 2.8 0 0 1 2 1.9c.4 1 .7 3.1.7 5.5Z",
            "m10 8 6 4-6 4Z"
        ],

        "gamepad": [
            "M6 12h4",
            "M8 10v4",
            "M15 13h.01",
            "M18 11h.01",
            "M6 6h12a4 4 0 0 1 4 3.5l1 6a3 3 0 0 1-5 2.7L15 15H9l-3 3.2A3 3 0 0 1 1 15.5l1-6A4 4 0 0 1 6 6Z"
        ],

        "external-link": [
            "M13 5h6v6",
            "m19 5-9 9",
            "M19 13v6H5V5h6"
        ]
    };

    // Selects the requested icon if it is supported.
    // Unsupported identifiers use the generic external link icon.
    const paths = Object.hasOwn(iconPaths, iconName) ? iconPaths[iconName] : iconPaths["external-link"];

    // Creates the root SVG element.
    const svg = document.createElementNS(svgNamespace, "svg");

    // Establishes the icon's internal coordinate system.
    svg.setAttribute("viewBox", "0 0 24 24");

    // Uses outlined shapes rather than solid filled shapes.
    svg.setAttribute("fill", "none");

    // Inherits the icon color from its parent CSS container.
    svg.setAttribute("stroke", "currentColor");

    // Establishes consistent line thickness and rounded edges.
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    // Marks the icon as decorative because accompanying text
    // already describes the associated document or resource.
    svg.setAttribute("aria-hidden", "true");

    // Converts each drawing instruction into an SVG path element.
    paths.forEach(pathData => {

        // Creates an individual SVG path.
        const path = document.createElementNS(svgNamespace, "path");

        // Assigns the drawing instructions to the path.
        path.setAttribute("d", pathData);

        // Adds the completed path to the SVG icon.
        svg.appendChild(path);

    });

    // Returns the completed icon to the calling function.
    return svg;
}


// ==========================================================
// 10. SHARED RESOURCE BUTTON GENERATION
// ==========================================================

// Generates a resource button based on resource availability.
//
// Parameters:
// text: Defines the visible button label.
// url: Defines the resource location, or null if unavailable.
// variant: Determines whether primary or secondary styling is used.
// download: Determines whether the resource should be downloaded.
function createResourceButton(text, url, variant = "secondary", download = false) {

    // Stores the generated button or anchor element.
    let button;

    // Determines whether the resource is currently available.
    if (url) {

        // Resolves relative resource paths against the current page.
        const resourceUrl = new URL(url, window.location.href);

        // Prevents unsupported or potentially unsafe URL protocols.
        if (!["http:", "https:"].includes(resourceUrl.protocol)) {
            throw new Error(`Unsupported resource URL: ${url}`);
        }

        // Creates an anchor element for an available resource.
        button = document.createElement("a");
        button.href = resourceUrl.href;

        // Determines how the resource should be accessed.
        if (download) {

            // Requests that the browser download the resource.
            button.setAttribute("download", "");

        } else {

            // Opens the resource in a separate browser tab.
            button.target = "_blank";

            // Prevents the opened page from accessing the original page.
            button.rel = "noopener noreferrer";
        }

    } else {

        // Creates a disabled button for an unavailable resource.
        button = document.createElement("button");
        button.type = "button";
        button.disabled = true;
    }

    // Applies the existing shared button styling.
    button.className = `button button-${variant}`;

    // Assigns the visible button label.
    button.textContent = text;

    // Returns the completed resource button.
    return button;
}


// ==========================================================
// 11. PROJECT DOCUMENTATION RENDERING
// ==========================================================

// Generates an individual documentation card using JSON data.
function createDocumentationCard(documentData) {

    // Creates the card using our existing shared resume card styling.
    const documentCard = document.createElement("article");
    documentCard.className = "resume-card project-document-card";

    // Creates the container responsible for styling the document icon.
    const documentIcon = document.createElement("div");
    documentIcon.className = "resume-icon";
    documentIcon.setAttribute("aria-hidden", "true");

    // Generates the SVG icon using the shared icon generation function.
    documentIcon.appendChild(createProjectIcon(documentData.icon));

    // Creates the heading containing the document's title.
    const documentTitle = document.createElement("h3");
    documentTitle.className = "resume-title";
    documentTitle.textContent = documentData.title;

    // Creates the paragraph describing the document's contents.
    const documentDescription = document.createElement("p");
    documentDescription.className = "resume-description";
    documentDescription.textContent = documentData.description;

    // Creates the supplementary label identifying the document format.
    const documentFormat = document.createElement("p");
    documentFormat.className = "resume-format";
    documentFormat.textContent = documentData.format;

    // Creates the container holding the document's action buttons.
    const documentActions = document.createElement("div");
    documentActions.className = "resume-actions";

    // Generates the download button using the shared resource function.
    const downloadButton = createResourceButton("Download", documentData.src, "primary", true);

    // Generates the button responsible for opening the PDF in a new tab.
    const viewButton = createResourceButton("View PDF", documentData.src, "secondary");

    // Adds both resource buttons to the action container.
    documentActions.appendChild(downloadButton);
    documentActions.appendChild(viewButton);

    // Assembles the completed documentation card in display order.
    documentCard.appendChild(documentIcon);
    documentCard.appendChild(documentTitle);
    documentCard.appendChild(documentDescription);
    documentCard.appendChild(documentFormat);
    documentCard.appendChild(documentActions);

    // Returns the completed card to the calling function.
    return documentCard;
}


// Generates the entire project documentation section.
function renderProjectDocumentation(projectData) {

    // Retrieves the documentation section and its card container.
    const documentationSection = document.getElementById("project-documentation-section");
    const documentationContent = document.getElementById("project-documentation-content");

    // Retrieves the documents array from the project JSON file.
    const documents = projectData.documents;

    // Removes any previously generated documentation cards.
    documentationContent.replaceChildren();

    // Hides the entire section if no documents are provided.
    if (!Array.isArray(documents) || documents.length === 0) {
        documentationSection.hidden = true;
        return;
    }

    // Creates a temporary container for the generated cards.
    const fragment = document.createDocumentFragment();

    // Generates an individual card for every document.
    documents.forEach(documentData => {

        // Creates the documentation card using the shared card generator.
        const documentCard = createDocumentationCard(documentData);

        // Adds the completed card to the temporary container.
        fragment.appendChild(documentCard);

    });

    // Inserts all generated cards into the responsive documentation grid.
    documentationContent.appendChild(fragment);

    // Reveals the completed documentation section.
    documentationSection.hidden = false;
}


// ==========================================================
// 12. EXTERNAL PROJECT LINKS RENDERING
// ==========================================================

// Generates an individual external resource card using JSON data.
function createExternalLinkCard(linkData) {

    // Creates the card using our existing external resource styling.
    const linkCard = document.createElement("article");
    linkCard.className = "project-external-card";

    // Creates the container responsible for styling the resource icon.
    const linkIcon = document.createElement("div");
    linkIcon.className = "project-external-icon";
    linkIcon.setAttribute("aria-hidden", "true");

    // Generates the SVG icon using the shared icon generation function.
    linkIcon.appendChild(createProjectIcon(linkData.icon));

    // Creates the container holding the resource's written content.
    const linkContent = document.createElement("div");
    linkContent.className = "project-external-content";

    // Creates the heading containing the resource's title.
    const linkTitle = document.createElement("h3");
    linkTitle.textContent = linkData.title;

    // Creates the paragraph describing the external resource.
    const linkDescription = document.createElement("p");
    linkDescription.textContent = linkData.description;

    // Adds the title and description to the content container.
    linkContent.appendChild(linkTitle);
    linkContent.appendChild(linkDescription);

    // Adds an external navigation arrow to the supplied button label.
    const buttonText = `${linkData.buttonText} ↗`;

    // Generates the resource button using the shared button function.
    // Available resources open in a new tab.
    // Unavailable resources generate a disabled button.
    const linkButton = createResourceButton(buttonText, linkData.url, "secondary");

    // Assembles the completed external resource card in display order.
    linkCard.appendChild(linkIcon);
    linkCard.appendChild(linkContent);
    linkCard.appendChild(linkButton);

    // Returns the completed card to the calling function.
    return linkCard;
}


// Generates the entire external project links section.
function renderProjectLinks(projectData) {

    // Retrieves the project links section and its card container.
    const linksSection = document.getElementById("project-links-section");
    const linksContent = document.getElementById("project-links-content");

    // Retrieves the external links array from the project JSON file.
    const links = projectData.links;

    // Removes any previously generated external resource cards.
    linksContent.replaceChildren();

    // Hides the entire section if no external links are provided.
    if (!Array.isArray(links) || links.length === 0) {
        linksSection.hidden = true;
        return;
    }

    // Creates a temporary container for the generated resource cards.
    const fragment = document.createDocumentFragment();

    // Generates an individual card for every external resource.
    links.forEach(linkData => {

        // Creates the resource card using the external link card generator.
        const linkCard = createExternalLinkCard(linkData);

        // Adds the completed card to the temporary container.
        fragment.appendChild(linkCard);

    });

    // Inserts all generated resource cards into the links container.
    linksContent.appendChild(fragment);

    // Reveals the completed external project links section.
    linksSection.hidden = false;
}


// ==========================================================
// 13. PROJECT PAGE STATE MANAGEMENT
// ==========================================================

// Controls the visibility of project content and feedback panels.
//
// Supported states:
// "loading" - Project information is being retrieved.
// "success" - Project information has successfully loaded.
// "error"   - Project information could not be loaded.
//
// The shared project content container allows all project
// sections to be hidden without modifying their individual
// visibility rules.
function setProjectPageState(state) {

    // Retrieves the elements controlled by the page state.
    const projectContent = document.getElementById("project-content");
    const loadingState = document.getElementById("project-loading-state");
    const errorState = document.getElementById("project-error-state");
    const projectStatus = document.getElementById("project-status");

    // Defines the accessible announcement for each supported state.
    const statusMessages = {
        loading: "Loading project information.",
        success: "Project information successfully loaded.",
        error: "Unable to load the selected project."
    };

    // Prevents unsupported page states from being applied.
    if (!Object.hasOwn(statusMessages, state)) {
        throw new Error(`Unsupported project page state: ${state}`);
    }

    // Displays project content only after successful initialization.
    projectContent.hidden = state !== "success";

    // Displays the loading panel only during the loading state.
    loadingState.hidden = state !== "loading";

    // Displays the error panel only during the error state.
    errorState.hidden = state !== "error";

    // Communicates whether project content is currently being updated.
    projectContent.setAttribute("aria-busy", String(state === "loading"));

    // Announces the current page state to assistive technologies.
    projectStatus.textContent = statusMessages[state];
}


// ==========================================================
// 14. PROJECT INITIALIZATION
// ==========================================================

// Initializes the shared individual project page.
//
// Coordinates project identification, data retrieval,
// validation, content rendering, gallery initialization,
// and page state management.
async function initializeProjectPage() {

    // Displays the loading panel while hiding project content.
    setProjectPageState("loading");

    try {

        // Retrieves the project identifier from the page URL.
        const projectId = getProjectId();

        // Prevents initialization when no valid project was selected.
        if (!projectId) {
            throw new Error("No valid project was selected.");
        }

        // Retrieves and validates the selected project's JSON data.
        const projectData = await loadProjectData(projectId);

        // Renders the project's core information and hero media.
        renderProjectIntroduction(projectData);
        renderProjectHero(projectData);

        // Renders the project's informational facts.
        renderProjectFacts(projectData);

        // Renders each written content section.
        renderWrittenSection("project-overview-section", "project-overview-content", projectData.overview);
        renderWrittenSection("project-contributions-section", "project-contributions-content", projectData.contributions);
        renderWrittenSection("project-technical-section", "project-technical-content", projectData.technicalHighlights);
        renderWrittenSection("project-challenges-section", "project-challenges-content", projectData.challenges);

        // Renders the project's gallery and resource sections.
        renderProjectGallery(projectData);
        renderProjectDocumentation(projectData);
        renderProjectLinks(projectData);

        // Initializes image enlargement and gallery interactions
        // after all dynamically generated images have been created.
        initializeProjectGallery();

        // Reveals the successfully initialized project content
        // and hides the loading and error panels.
        setProjectPageState("success");

    } catch (error) {

        // Records detailed diagnostic information for development.
        console.error("Project initialization failed:", error);

        // Displays the visitor-friendly error panel while
        // hiding any incomplete or partially rendered content.
        setProjectPageState("error");
    }
}

// Initializes the project page when the script executes.
initializeProjectPage();