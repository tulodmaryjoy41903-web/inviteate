// SUPABASE CONNECTION
const SUPABASE_URL = "https://rckoovzeewkipfasgnul.supabase.co";

const SUPABASE_KEY = "sb_publishable_JnzgTwgrkOFRIpzgdDu0SQ_BkyH-LeD";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


function chooseTemplate(templateName) {
        // Check if couple is logged in
    if (!window.currentCouple) {
        window.pendingInvitationTemplate = templateName;

        const loginSection = document.getElementById("coupleLogin");

        if (loginSection) {
            loginSection.style.display = "block";
            loginSection.scrollIntoView({ behavior: "smooth" });
        }

        return;
    }
    const preview = document.getElementById("invitationPreview");
    const card = document.getElementById("invitationCard");
    const colorPicker = document.getElementById("weddingColor");

    let selectedColor = "#fff0f3";
    let selectedTheme = "blush-floral";

    if (templateName === "Minimalist Luxury") {
    selectedColor = "#f5f0e8";
    selectedTheme = "minimalist-luxury";

} else if (templateName === "Garden Romance") {
    selectedColor = "#eaf0e5";
    selectedTheme = "garden-romance";

} else if (templateName === "Sweet Pastel") {
    selectedColor = "#eee6f7";
    selectedTheme = "sweet-pastel";

} else if (templateName === "Burgundy & Gold") {
    selectedColor = "#541c2b";
    selectedTheme = "burgundy-gold";
}

    card.dataset.theme = selectedTheme;

    setWeddingColor(selectedColor);

    // Remember the selected template
    window.selectedInvitationTemplate = templateName;
    updateTemplateSelection();

    // Highlight the selected template card
    document.querySelectorAll(".template-card").forEach(function (item) {
        item.classList.remove("selected-template");
    });

    document.querySelectorAll(".template-card").forEach(function (item) {
        const title = item.querySelector(".card-info h3");

        if (title && title.textContent.trim() === templateName) {
            item.classList.add("selected-template");
        }
    });

    preview.style.display = "block";
    preview.scrollIntoView({ behavior: "smooth" });
}



function updateTemplateSelection() {
    const selectedTemplate = window.selectedInvitationTemplate;

    document.querySelectorAll(".template-card").forEach(function(card) {
        const title = card.querySelector(".card-info h3");
        const button = card.querySelector(".card-info button");

        if (!title || !button) return;

        const isSelected = title.textContent.trim() === selectedTemplate;

        card.classList.toggle("selected-template", isSelected);

        let badge = card.querySelector(".template-current-badge");

        if (isSelected) {
            if (!badge) {
                badge = document.createElement("span");
                badge.className = "template-current-badge";
                badge.textContent = "✓ Currently Using";
                card.querySelector(".card-info").prepend(badge);
            }

            button.textContent = "Currently Using";
            button.disabled = true;

        } else {
            if (badge) badge.remove();

            button.textContent = "Choose Template";
            button.disabled = false;
        }
    });
}




function showLogin() {
    document.getElementById("coupleLogin").style.display = "block";

    document.getElementById("home").style.display = "none";
    document.getElementById("templates").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("coupleDashboard").style.display = "none";
    document.getElementById("guestView").style.display = "none";
    document.getElementById("invitationPreview").style.display = "none";

    document.getElementById("coupleLogin").scrollIntoView({
        behavior: "smooth"
    });
}


// Live invitation preview
function updateInvitation() {
  const name1 = document.getElementById("name1").value || "Partner 1";
  const name2 = document.getElementById("name2").value || "Partner 2";
  const date = document.getElementById("weddingDate").value;
  const time = document.getElementById("weddingTime").value;
  const venue = document.getElementById("weddingVenue").value;
  const message = document.getElementById("weddingMessage").value;

  document.getElementById("previewNames").textContent =
    name1 + " & " + name2;

  document.getElementById("previewMessage").textContent = message;

  // FORMAT WEDDING DATE

if (date) {
    
    const weddingDate = new Date(date + "T00:00:00");
    
    const month = weddingDate.toLocaleDateString("en-US", {
        month: "long"
    });
    
    const weekday = weddingDate.toLocaleDateString("en-US", {
        weekday: "long"
    });
    
    const day = weddingDate.getDate();
    
    const year = weddingDate.getFullYear();
    
    // Add ordinal suffix: 1ST, 2ND, 3RD, 4TH...
    const suffix =
        day % 100 >= 11 && day % 100 <= 13 ?
        "TH" :
        day % 10 === 1 ?
        "ST" :
        day % 10 === 2 ?
        "ND" :
        day % 10 === 3 ?
        "RD" :
        "TH";
    
    document.getElementById("previewWeekday").textContent =
        weekday.toUpperCase();
    
    document.getElementById("previewMonth").textContent =
        month.toUpperCase();
    
    document.getElementById("previewDate").textContent =
        day + suffix;
    
    document.getElementById("previewYear").textContent =
        year;
    
} else {
    
    document.getElementById("previewWeekday").textContent = "";
    document.getElementById("previewMonth").textContent = "MONTH";
    document.getElementById("previewDate").textContent = "DAY";
    document.getElementById("previewYear").textContent = "YEAR";
    
}

document.getElementById("previewTime").textContent =
    time || "TIME";
  document.getElementById("previewVenue").textContent =
    venue || "Wedding Venue";
}

document.querySelectorAll(
  "#name1, #name2, #weddingDate, #weddingTime, #weddingVenue, #weddingMessage"
).forEach(input => {
  input.addEventListener("input", updateInvitation);
});




async function compressInvitationImage(file) {
    try {
        const bitmap = await createImageBitmap(file);

        const maxWidth = 1600;
        const scale = Math.min(1, maxWidth / bitmap.width);

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);

        const context = canvas.getContext("2d");

        context.drawImage(
            bitmap,
            0,
            0,
            canvas.width,
            canvas.height
        );

        bitmap.close();

        const compressedBlob = await new Promise(resolve => {
            canvas.toBlob(resolve, "image/webp", 0.82);
        });

        if (!compressedBlob || compressedBlob.size >= file.size) {
            return file;
        }

        return new File(
            [compressedBlob],
            file.name.replace(/\.[^.]+$/, ".webp"),
            { type: "image/webp" }
        );

    } catch (error) {
        console.warn("Image compression unavailable:", error);
        return file;
    }
}


 // COUPLE PHOTO UPLOAD - SUPABASE STORAGE

const couplePhotoInput = document.getElementById("couplePhoto");

if (couplePhotoInput) {

    couplePhotoInput.addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            this.value = "";
            return;
        }

        if (file.size > 15 * 1024 * 1024) {
    alert("Please choose an image smaller than 15MB.");
    this.value = "";
    return;
}

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading photos.");
            this.value = "";
            return;
        }

        try {

            this.disabled = true;

            const compressedFile = await compressInvitationImage(file);
const extension = compressedFile.type === "image/webp" ?
    "webp" :
    file.name.split(".").pop().toLowerCase();

            const filePath =
                window.currentCouple.id +
                "/couple-photos/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
.upload(filePath, compressedFile, {
    cacheControl: "31536000",
    upsert: false,
    contentType: compressedFile.type
});

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            const photo = document.getElementById("previewPhoto");

            if (photo) {
                photo.src = publicData.publicUrl;
                photo.dataset.storagePath = data.path;
                photo.style.display = "block";
            }

        } catch (error) {

            console.error("Couple photo upload error:", error);
            alert("Unable to upload couple photo. Please try again.");

        } finally {

            this.disabled = false;

        }

    });

}


// =================================
// SHARING PREVIEW IMAGE - SUPABASE STORAGE
// =================================

const shareImageInput = document.getElementById("shareImageUpload");
const shareImagePreview = document.getElementById("shareImagePreview");
const shareImageContainer = document.getElementById("shareImagePreviewContainer");
const removeShareImageBtn = document.getElementById("removeShareImageBtn");

if (shareImageInput) {

    shareImageInput.addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            alert("Please select a JPG, PNG, or WEBP image.");
            this.value = "";
            return;
        }

        if (file.size > 15 * 1024 * 1024) {
            alert("Please choose an image smaller than 15MB.");
            this.value = "";
            return;
        }

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading images.");
            this.value = "";
            return;
        }

        try {

            this.disabled = true;

            const extension = file.name.split(".").pop().toLowerCase();

            const filePath =
                window.currentCouple.id +
                "/sharing-images/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
                .upload(filePath, file, {
                    cacheControl: "31536000",
                    upsert: false,
                    contentType: file.type
                });

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            shareImagePreview.src = publicData.publicUrl;
            shareImagePreview.dataset.storagePath = data.path;
            shareImageContainer.style.display = "block";

        } catch (error) {

            console.error("Sharing image upload error:", error);
            alert("Unable to upload sharing image. Please try again.");

        } finally {

            this.disabled = false;

        }

    });

}

if (removeShareImageBtn) {

    removeShareImageBtn.addEventListener("click", function () {

        shareImagePreview.src = "";
        shareImagePreview.dataset.storagePath = "";
        shareImageContainer.style.display = "none";
        shareImageInput.value = "";

    });

}



// =================================
// INVITATION MUSIC UPLOAD
// =================================

const invitationMusicInput =
    document.getElementById("invitationMusic");

if (invitationMusicInput) {

    invitationMusicInput.addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        



        if (file.size > 20 * 1024 * 1024) {
            alert("Please choose a music file smaller than 20MB.");
            this.value = "";
            return;
        }

// Check actual MP3 file signature
const header = new Uint8Array(
    await file.slice(0, 4).arrayBuffer()
);

const hasID3 =
    header[0] === 0x49 &&
    header[1] === 0x44 &&
    header[2] === 0x33;

const hasMpegFrame =
    header[0] === 0xFF &&
    (header[1] & 0xE0) === 0xE0;

if (!hasID3 && !hasMpegFrame) {
    alert("This file does not appear to be a valid MP3 file.");
    this.value = "";
    return;
}


        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading music.");
            this.value = "";
            return;
        }

        try {

            this.disabled = true;

            const filePath =
                window.currentCouple.id +
                "/music/" +
                Date.now() +
                "-" +
                Math.random().toString(36).slice(2, 10) +
                ".mp3";

const { data, error } = await supabaseClient
    .storage
    .from("invitation-music")
    .upload(filePath, file, {
        cacheControl: "31536000",
        upsert: false,
        contentType: "audio/mpeg"
    });

if (error) {
    console.error("Supabase upload error:", error);
    alert("Upload failed: " + error.message);
    return;
}

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-music")
                .getPublicUrl(data.path);

            // Keep music information available for saving later
            window.invitationMusicData = {
                url: publicData.publicUrl,
                path: data.path,
                fileName: file.name
            };

            const fileNameDisplay =
                document.getElementById("musicFileName");

            const preview =
                document.getElementById("musicPreview");

            const player =
                document.getElementById("musicPreviewPlayer");

            if (fileNameDisplay) {
                fileNameDisplay.textContent = "♫ " + file.name;
                fileNameDisplay.style.display = "block";
            }

            if (player) {
                player.src = publicData.publicUrl;
            }

            if (preview) {
                preview.style.display = "block";
            }

            alert("Music uploaded successfully!");

        } catch (error) {

            console.error("Music upload error:", error);
            alert("Unable to upload music. Please try again.");

        } finally {

            this.disabled = false;

        }

    });

}




/* WEDDING COLOR PICKER */

function setWeddingColor(color) {
    const card = document.getElementById("invitationCard");
    const colorPicker = document.getElementById("weddingColor");

    if (!card || !colorPicker) return;

    const themes = {
        "#fff0f3": {
            heading: "#65434d",
            text: "#705b61",
            accent: "#b76e79",
            border: "#e8b8c4"
        },

        "#eaf0e5": {
            heading: "#40543b",
            text: "#596653",
            accent: "#718b65",
            border: "#c5d4bc"
        },

        "#f5f0e8": {
            heading: "#685b48",
            text: "#756b5c",
            accent: "#b59a65",
            border: "#dfd1b8"
        },

        "#eee6f7": {
            heading: "#59466e",
            text: "#6e6080",
            accent: "#9b80b5",
            border: "#d5c4e5"
        },

        "#ead0d5": {
            heading: "#762c3b",
            text: "#704650",
            accent: "#9b4055",
            border: "#d7aab4"
        },

        "#f5e6b8": {
            heading: "#70551b",
            text: "#75633e",
            accent: "#bd963e",
            border: "#e4d09a"
        },

        "#dce7f0": {
            heading: "#405c78",
            text: "#566d83",
            accent: "#668eaf",
            border: "#b8ccdd"
        },

        "#edc9b5": {
            heading: "#814a35",
            text: "#765646",
            accent: "#b66e4c",
            border: "#dfb39c"
        },

        "#dce2cb": {
            heading: "#4d5938",
            text: "#626c50",
            accent: "#82915d",
            border: "#c1cba9"
        },

        "#e5cbd9": {
            heading: "#70465d",
            text: "#765c6c",
            accent: "#a66e8d",
            border: "#d5afc3"
        }
    };

    // Use a default theme for custom colors
    const theme = themes[color] || {
        heading: "#65434d",
        text: "#705b61",
        accent: color,
        border: color
    };

    card.style.setProperty("--theme-bg", color);
    card.style.setProperty("--theme-heading", theme.heading);
    card.style.setProperty("--theme-text", theme.text);
    card.style.setProperty("--theme-accent", theme.accent);
    card.style.setProperty("--theme-border", theme.border);


// UPDATE GUEST ENVELOPE COLORS
const guestEnvelope = document.getElementById("guestEnvelope");

if (guestEnvelope) {
    const isBurgundyGold = color.toLowerCase() === "#ead0d5";

    if (isBurgundyGold) {
        // BURGUNDY & GOLD ENVELOPE
        guestEnvelope.style.setProperty("--envelope-bg", "#541c2b");
        guestEnvelope.style.setProperty(
            "--envelope-front",
            "linear-gradient(145deg, #702b40, #4b1726)"
        );
        guestEnvelope.style.setProperty(
            "--envelope-flap",
            "linear-gradient(160deg, #fff0bd, #e6c779 45%, #bd9145)"
        );
        guestEnvelope.style.setProperty(
            "--envelope-seal",
            "radial-gradient(circle at 32% 25%, #fff0bd, #e0bd6d 45%, #ad7d32 85%, #8b6128)"
        );
        guestEnvelope.style.setProperty("--envelope-seal-text", "#541c2b");

    } else {
        // ALL OTHER THEMES - PRESERVE THEIR COLORS
        guestEnvelope.style.setProperty("--envelope-bg", color);
        guestEnvelope.style.setProperty("--envelope-flap", theme.border);
        guestEnvelope.style.setProperty("--envelope-front", color);
        guestEnvelope.style.setProperty("--envelope-seal", theme.accent);
        guestEnvelope.style.setProperty("--envelope-seal-text", theme.heading);
    }
}

    colorPicker.value = color;
}

// =================================
// INDIVIDUAL INVITATION PAGE DESIGNS
// =================================

window.invitationPageDesigns =
    window.invitationPageDesigns || {};
    
    

// =================================
// INDIVIDUAL PAGE COLOR CUSTOMIZATION
// =================================

const pageColorSelect =
    document.getElementById("pageColorSelect");

const pageBackgroundColor =
    document.getElementById("pageBackgroundColor");

const resetPageColor =
    document.getElementById("resetPageColor");

const applyAllPageColors =
    document.getElementById("applyAllPageColors");

const invitationPageIds = [
    "detailsPage",
    "storyPage",
    "entouragePage",
    "dressCodePage",
    "galleryPage",
    "giftPage",
    "rsvpPage",
    "locationsPage"
];

// Apply saved page colors to the preview
function applyInvitationPageDesigns() {

    invitationPageIds.forEach(function(pageId) {

        const page = document.getElementById(pageId);

        if (!page) return;

        const design =
            window.invitationPageDesigns[pageId];

        if (design && design.background) {
            page.style.backgroundColor = design.background;
        } else {
            page.style.removeProperty("background-color");
        }

    });
}

// Update color picker when selecting a page
function updatePageColorPicker() {

    if (!pageColorSelect || !pageBackgroundColor) return;

    const selectedPage = pageColorSelect.value;

    const design =
        window.invitationPageDesigns[selectedPage];

    const card = document.getElementById("invitationCard");

    const defaultColor =
        card?.style.getPropertyValue("--theme-bg") || "#fff0f3";

    pageBackgroundColor.value =
        design?.background || defaultColor;
}

// Change selected page background
if (pageColorSelect && pageBackgroundColor) {

    pageColorSelect.addEventListener("change", function() {
        updatePageColorPicker();
    });

    pageBackgroundColor.addEventListener("input", function() {

        const selectedPage = pageColorSelect.value;

        window.invitationPageDesigns[selectedPage] = {
            background: this.value
        };

        applyInvitationPageDesigns();

    });

}

// Reset selected page
if (resetPageColor) {

    resetPageColor.addEventListener("click", function() {

        const selectedPage = pageColorSelect.value;

        delete window.invitationPageDesigns[selectedPage];

        applyInvitationPageDesigns();
        updatePageColorPicker();

    });

}

// Apply selected color to all pages
if (applyAllPageColors) {

    applyAllPageColors.addEventListener("click", function() {

        const selectedColor = pageBackgroundColor.value;

        invitationPageIds.forEach(function(pageId) {

            window.invitationPageDesigns[pageId] = {
                background: selectedColor
            };

        });

        applyInvitationPageDesigns();

    });

}

// Initialize preview
applyInvitationPageDesigns();
updatePageColorPicker();
    
    



const weddingColorInput = document.getElementById("weddingColor");

if (weddingColorInput) {
    weddingColorInput.addEventListener("input", function () {
        setWeddingColor(this.value);
    });

    weddingColorInput.addEventListener("change", function () {
        setWeddingColor(this.value);
    });
}
// INVITATION SECTION TOGGLES

const sectionToggles = [
    { toggle: "storyToggle", section: "storySection", editor: "storyEditor" },
    { toggle: "entourageToggle", section: "entourageSection", editor: "entourageEditor" },
    { toggle: "dressCodeToggle", section: "dressCodeSection", editor: "dressCodeEditor" },
    { toggle: "galleryToggle", section: "gallerySection", editor: "galleryEditor" },
    { toggle: "giftToggle", section: "giftSection", editor: "giftEditor" },
    { toggle: "rsvpToggle", section: "rsvpSection", editor: "rsvpEditor" },
    { toggle: "mapToggle", section: "mapSection", editor: "locationsEditor" }
];

sectionToggles.forEach(function(item) {
    const toggle = document.getElementById(item.toggle);
    const section = document.getElementById(item.section);
    const editor = document.getElementById(item.editor);
    
    function updateVisibility() {
        if (section) {
            section.style.display = toggle.checked ? "block" : "none";
        }
        
        if (editor) {
            editor.style.display = toggle.checked ? "block" : "none";
        }
    }
    
    if (toggle) {
        updateVisibility();
        
        toggle.addEventListener("change", updateVisibility);
    }
});
// LIVE LOVE STORY PREVIEW

const loveStoryInput = document.getElementById("loveStoryInput");
const previewStory = document.getElementById("previewStory");
const fullStoryContent = document.getElementById("fullStoryContent");

if (loveStoryInput && previewStory) {
    
    function updateLoveStoryPreview() {
        const fullText = loveStoryInput.value.trim();
        
        const defaultText =
            "Every love story is beautiful, but ours is our favorite.";
        
        if (!fullText) {
            previewStory.textContent = defaultText;
            if (fullStoryContent) fullStoryContent.textContent = "";
            return;
        }
        
        const paragraphs = fullText.split(/\n\s*\n/).filter(p => p.trim());
        
        previewStory.textContent = paragraphs[0] || defaultText;
        
        if (fullStoryContent) {
            fullStoryContent.innerHTML = "";
            
            paragraphs.slice(1).forEach(paragraph => {
                const p = document.createElement("p");
                p.textContent = paragraph;
                fullStoryContent.appendChild(p);
            });
            
            const expandedParagraph = fullStoryContent.querySelector("p");

if (expandedParagraph) {
    const style = window.getComputedStyle(expandedParagraph);

    previewStory.style.fontFamily = style.fontFamily;
    previewStory.style.fontSize = style.fontSize;
    previewStory.style.fontWeight = style.fontWeight;
    previewStory.style.lineHeight = style.lineHeight;
    previewStory.style.color = style.color;
}
        }
    }
    
    loveStoryInput.addEventListener("input", updateLoveStoryPreview);
    
    updateLoveStoryPreview();
}


// EXPAND / COLLAPSE FULL LOVE STORY

function toggleFullStory() {
    const fullStory = document.getElementById("fullStoryContainer");
    const toggleBtn = document.getElementById("toggleStoryBtn");

    if (!fullStory || !toggleBtn) return;

    const isHidden = fullStory.style.display === "none";

    fullStory.style.display = isHidden ? "block" : "none";

    toggleBtn.textContent = isHidden
        ? "Read Less ↑"
        : "Read Our Full Story ♡";
}




// LIVE ENTOURAGE PREVIEW

const entourageFields = [
    "brideParents",
    "groomParents",
    "principalSponsors",

    // Secondary Sponsors
    "cordSponsors",
    "veilSponsors",
    "candleSponsors",

    // Wedding Party
    "bestMan",
    "maidOfHonor",
    "bridesmaids",
    "groomsmen"
];



function updateEntourage() {
    const preview = document.getElementById("previewEntourage");
    if (!preview) return;

    // Get names from builder fields
    function getNames(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return [];

        return field.value
            .split("\n")
            .map(name => name.trim())
            .filter(Boolean);
    }

    // Render one entourage group
    function renderGroup(title, fieldId, className) {
        const names = getNames(fieldId);

        if (!names.length) return "";

        return `
            <div class="entourage-preview-group ${className}">
                <h3>${title}</h3>
                <div class="entourage-names">
                    ${names.map(name =>
                        `<p>${escapeHTML(name)}</p>`
                    ).join("")}
                </div>
            </div>
        `;
    }

// Render Principal Sponsors in Male and Female columns
function renderPrincipalSponsors() {
    
    const names = getNames("principalSponsors");
    
    if (!names.length) return "";
    
    const separatorIndex = names.indexOf("---");
    
    // Keep the existing layout if no separator is entered
    if (separatorIndex === -1) {
        return renderGroup(
            "Principal Sponsors",
            "principalSponsors",
            "principal-sponsors"
        );
    }
    
    const maleSponsors = names.slice(0, separatorIndex);
    const femaleSponsors = names.slice(separatorIndex + 1);
    
    return `
        <div class="entourage-preview-group principal-sponsors">
            <h3>Principal Sponsors</h3>

            <div class="principal-sponsors-grid">
                <div class="sponsor-column">
                    ${maleSponsors.map(name =>
                        `<p>${escapeHTML(name)}</p>`
                    ).join("")}
                </div>

                <div class="sponsor-column">
                    ${femaleSponsors.map(name =>
                        `<p>${escapeHTML(name)}</p>`
                    ).join("")}
                </div>
            </div>
        </div>
    `;
}

    preview.innerHTML = `
        <div class="entourage-preview-layout">

            <!-- PARENTS -->
            <div class="entourage-family-grid">
                ${renderGroup(
                    "Parents of the Groom",
                    "groomParents",
                    "family"
                )}

                ${renderGroup(
                    "Parents of the Bride",
                    "brideParents",
                    "family"
                )}
            </div>

            <!-- PRINCIPAL SPONSORS -->
            ${renderPrincipalSponsors()}

            <!-- SECONDARY SPONSORS -->
            <div class="entourage-secondary-grid">
                ${renderGroup(
                    "Cord",
                    "cordSponsors",
                    "secondary-sponsor"
                )}

                ${renderGroup(
                    "Veil",
                    "veilSponsors",
                    "secondary-sponsor"
                )}

                ${renderGroup(
                    "Candle",
                    "candleSponsors",
                    "secondary-sponsor"
                )}
            </div>

            <!-- WEDDING PARTY -->
            <div class="entourage-pair-grid">
                ${renderGroup(
                    "Best Man",
                    "bestMan",
                    "wedding-party"
                )}

                ${renderGroup(
                    "Maid of Honor",
                    "maidOfHonor",
                    "wedding-party"
                )}

                ${renderGroup(
                    "Bridesmaids",
                    "bridesmaids",
                    "wedding-party"
                )}

                ${renderGroup(
                    "Groomsmen",
                    "groomsmen",
                    "wedding-party"
                )}
            </div>

        </div>
    `;
}


function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
}

entourageFields.forEach(function (id) {
    const field = document.getElementById(id);

    if (field) {
        field.addEventListener("input", updateEntourage);
    }
});

updateEntourage();


// LIVE DRESS CODE PREVIEW

const dressCodeInput = document.getElementById("dressCodeInput");
const dressCodeNoteInput = document.getElementById("dressCodeNoteInput");

const previewDressCode = document.getElementById("previewDressCode");
const previewDressCodeNote = document.getElementById("previewDressCodeNote");

const dressCodeColorEditorList = document.getElementById("dressCodeColorEditorList");
const addDressCodeColor = document.getElementById("addDressCodeColor");
const previewDressCodeColors = document.getElementById("previewDressCodeColors");
const previewDressCodeImage = document.getElementById("previewDressCodeImage");

if (dressCodeInput && previewDressCode) {
    dressCodeInput.addEventListener("input", function () {
        previewDressCode.textContent =
            this.value.trim() || "Formal Attire";
    });
}

if (dressCodeNoteInput && previewDressCodeNote) {
    dressCodeNoteInput.addEventListener("input", function () {
        previewDressCodeNote.textContent =
            this.value.trim() ||
            "We kindly invite our guests to follow our wedding theme.";
    });
}

// DRESS CODE COLORS

let dressCodeColors = [];
let selectedDressCodeColor = null;

function renderDressCodeColors() {

    if (!dressCodeColorEditorList || !previewDressCodeColors) return;

    dressCodeColorEditorList.innerHTML = "";
    previewDressCodeColors.innerHTML = "";

    dressCodeColors.forEach((item, index) => {

        // EDITOR ITEM

        const editorItem = document.createElement("div");
        editorItem.className = "dress-color-editor-item";

        editorItem.innerHTML = `
            <h5>Color ${index + 1}</h5>

            <label>Color Name</label>
            <input
                type="text"
                class="dress-color-name"
                placeholder="Example: Burgundy"
                value="${item.name}"
            >

<label>Choose Color</label>
<input
    type="color"
    class="dress-color-picker"
    value="${item.color}"
>

<label>HEX Color Code</label>
<input
    type="text"
    class="dress-color-hex"
    value="${item.color}"
    placeholder="#511B2C"
    maxlength="7"
>

            <label>Outfit Inspiration Image</label>
            <input
                type="file"
                class="dress-color-image"
                accept="image/*"
            >

            <div class="dress-color-upload-preview"></div>

            <button type="button" class="remove-dress-color">
                Remove Color
            </button>
        `;

        const nameInput = editorItem.querySelector(".dress-color-name");
        const colorInput = editorItem.querySelector(".dress-color-picker");
        const hexInput = editorItem.querySelector(".dress-color-hex");
        const imageInput = editorItem.querySelector(".dress-color-image");
        const imagePreview = editorItem.querySelector(".dress-color-upload-preview");
        const removeButton = editorItem.querySelector(".remove-dress-color");

        nameInput.addEventListener("input", function () {
            item.name = this.value;
            renderDressCodeColors();
        });

        colorInput.addEventListener("input", function() {
    item.color = this.value;
    hexInput.value = this.value;
    updateDressCodeSwatches();
});

hexInput.addEventListener("input", function() {
    const hex = this.value.trim();
    
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
        item.color = hex;
        colorInput.value = hex;
        updateDressCodeSwatches();
    }
});

        
imageInput.addEventListener("change", async function () {

    const file = this.files[0];

    if (!file) return;

    // Validate image type
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        alert("Please upload a PNG, JPG, or WebP image.");
        this.value = "";
        return;
    }

// Maximum 15MB
if (file.size > 15 * 1024 * 1024) {
    alert("Please choose an image smaller than 15MB.");
    this.value = "";
    return;
}

    // Check couple account
    if (!window.currentCouple || !window.currentCouple.id) {
        alert("Please log in before uploading outfit images.");
        this.value = "";
        return;
    }

    try {

        imageInput.disabled = true;
        imagePreview.textContent = "Uploading image...";

        const extension =
            file.type === "image/png" ? "png" :
            file.type === "image/webp" ? "webp" : "jpg";

        const filePath =
            window.currentCouple.id +
            "/dress-code-colors/" +
            Date.now() + "-" +
            Math.random().toString(36).slice(2, 10) +
            "." + extension;

        const { data, error } = await supabaseClient
            .storage
            .from("invitation-assets")
            .upload(filePath, file, {
                cacheControl: "31536000",
                upsert: false,
                contentType: file.type
            });

        if (error) throw error;

        const { data: publicData } = supabaseClient
            .storage
            .from("invitation-assets")
            .getPublicUrl(data.path);

        // Save URL and storage path for this color
        item.image = publicData.publicUrl;
        item.storagePath = data.path;

alert("Outfit inspiration image uploaded successfully! ♡");

        renderDressCodeColors();

    } catch (error) {

        console.error("Dress Code image upload error:", error);
        alert("Unable to upload outfit image. Please try again.");

        imagePreview.textContent = "Upload failed.";

    } finally {

        imageInput.disabled = false;
        imageInput.value = "";

    }

});


        removeButton.addEventListener("click", function () {
            dressCodeColors.splice(index, 1);

            if (selectedDressCodeColor === item) {
                selectedDressCodeColor = null;
            }

            renderDressCodeColors();
        });

        if (item.image) {
            imagePreview.innerHTML = `
                <img
                    src="${item.image}"
                    alt="Outfit inspiration"
                    style="width:100%; max-width:180px; border-radius:10px;"
                >
            `;
        }

        dressCodeColorEditorList.appendChild(editorItem);

        // GUEST COLOR SWATCH

        const swatch = document.createElement("button");
        swatch.type = "button";
        swatch.className = "dress-color";
        swatch.style.backgroundColor = item.color;
        swatch.title = item.name || `Color ${index + 1}`;
        swatch.setAttribute("aria-label", item.name || `Color ${index + 1}`);

        swatch.addEventListener("mouseenter", function() {
    showDressCodeColorImage(item);
});

swatch.addEventListener("click", function() {
    showDressCodeColorImage(item);
});

        previewDressCodeColors.appendChild(swatch);

    });

    if (dressCodeColors.length === 0 && previewDressCodeImage) {
        previewDressCodeImage.innerHTML = "";
    }
}

// SHOW SELECTED COLOR IMAGE

function showDressCodeColorImage(item) {

    if (!previewDressCodeImage) return;

    selectedDressCodeColor = item;

    previewDressCodeImage.innerHTML = "";

    if (!item.image) {
        previewDressCodeImage.innerHTML = `
            <p>${item.name || "Selected Color"} — No image uploaded yet.</p>
        `;
        return;
    }

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = `${item.name || "Color"} outfit inspiration`;
    image.style.width = "100%";
    image.style.maxWidth = "380px";
    image.style.borderRadius = "12px";

    const title = document.createElement("h4");
    title.textContent = item.name || "Outfit Inspiration";

    previewDressCodeImage.appendChild(title);
    previewDressCodeImage.appendChild(image);
}

// ADD COLOR

if (addDressCodeColor) {
    addDressCodeColor.addEventListener("click", function () {

        if (dressCodeColors.length >= 10) {
            alert("You can add up to 10 colors.");
            return;
        }

        dressCodeColors.push({
            name: "",
            color: "#D8C3A5",
            image: ""
        });

        renderDressCodeColors();
    });
}

// INITIAL COLORS

if (dressCodeColors.length === 0) {
    dressCodeColors = [
        {
            name: "Color 1",
            color: "#EAD6D1",
            image: ""
        },
        {
            name: "Color 2",
            color: "#C99B91",
            image: ""
        },
        {
            name: "Color 3",
            color: "#A87578",
            image: ""
        },
        {
            name: "Color 4",
            color: "#806044",
            image: ""
        },
        {
            name: "Color 5",
            color: "#E4CDA0",
            image: ""
        }
    ];

    renderDressCodeColors();
}


function updateDressCodeSwatches() {
    if (!previewDressCodeColors) return;

    const swatches = previewDressCodeColors.querySelectorAll(".dress-color");

    swatches.forEach((swatch, index) => {
        if (dressCodeColors[index]) {
            swatch.style.backgroundColor = dressCodeColors[index].color;
        }
    });
}


 // =================================
 // PHOTO GALLERY - SUPABASE STORAGE
 // =================================

const galleryPhotos = document.getElementById("galleryPhotos");
const previewGallery = document.getElementById("previewGallery");
const galleryUploadPreview = document.getElementById("galleryUploadPreview");

const galleryPhotoDetails = document.getElementById("galleryPhotoDetails");
const galleryPhotoDate = document.getElementById("galleryPhotoDate");
const galleryPhotoCaption = document.getElementById("galleryPhotoCaption");
const saveGalleryPhotoBtn = document.getElementById("saveGalleryPhotoBtn");

let weddingGallery = [];
let pendingGalleryPhoto = null;


// UPLOAD ONE PHOTO - TEMPORARY PREVIEW
if (galleryPhotos) {

    galleryPhotos.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            alert("Please upload a PNG, JPG, or WebP image.");
            this.value = "";
            return;
        }

        // Maximum 15MB
if (file.size > 15 * 1024 * 1024) {
    alert("Please choose an image smaller than 15MB.");
    this.value = "";
    return;
}

        if (weddingGallery.length >= 15) {
            alert("You can upload a maximum of 15 photos.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            pendingGalleryPhoto = file;

            galleryPhotoDetails.style.display = "block";

            galleryPhotoDate.value = "";
            galleryPhotoCaption.value = "";

            galleryUploadPreview.innerHTML = "";

            const image = document.createElement("img");
            image.src = event.target.result;
            image.alt = "Photo waiting to be saved";

            galleryUploadPreview.appendChild(image);

            const message = document.createElement("p");
            message.textContent =
                "Add the date and caption, then save your photo.";

            galleryUploadPreview.appendChild(message);
        };

        reader.readAsDataURL(file);

        this.value = "";
    });
}


// SAVE PHOTO TO SUPABASE STORAGE
if (saveGalleryPhotoBtn) {

    saveGalleryPhotoBtn.addEventListener("click", async function () {

        if (!pendingGalleryPhoto) {
            alert("Please upload a photo first.");
            return;
        }

        if (weddingGallery.length >= 15) {
            alert("You can upload a maximum of 15 photos.");
            return;
        }

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before saving gallery photos.");
            return;
        }

        try {

            saveGalleryPhotoBtn.disabled = true;

            const file = pendingGalleryPhoto;

            const extension =
                file.type === "image/png" ? "png" :
                file.type === "image/webp" ? "webp" : "jpg";

            const filePath =
                window.currentCouple.id +
                "/gallery-photos/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
                .upload(filePath, file, {
                    cacheControl: "31536000",
                    upsert: false,
                    contentType: file.type
                });

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            // SAVE PUBLIC URL AND PHOTO DETAILS
            weddingGallery.push({
                src: publicData.publicUrl,
                storagePath: data.path,
                date: galleryPhotoDate.value.trim(),
                caption: galleryPhotoCaption.value.trim()
            });

            pendingGalleryPhoto = null;

            galleryPhotoDetails.style.display = "none";
            galleryPhotoDate.value = "";
            galleryPhotoCaption.value = "";

            updateGallery();

            alert("Gallery photo saved successfully!");

        } catch (error) {

            console.error("Gallery photo upload error:", error);
            alert("Unable to save gallery photo. Please try again.");

        } finally {

            saveGalleryPhotoBtn.disabled = false;

        }

    });
}



// =================================
// CINEMATIC GALLERY NAVIGATION
// =================================

window.galleryCarouselIndex = window.galleryCarouselIndex || 0;

function updateGalleryCarousel() {

    const viewport = document.getElementById("galleryViewport");
    const gallery = document.getElementById("previewGallery");
    const counter = document.getElementById("galleryCounter");
    const prevBtn = document.getElementById("galleryPrevBtn");
    const nextBtn = document.getElementById("galleryNextBtn");

    if (!viewport || !gallery) return;
    
    const galleryInstruction =
    document.querySelector(".gallery-instruction");

    const cards = gallery.querySelectorAll(".gallery-memory");
    const total = cards.length;

    if (total === 0) {
        window.galleryCarouselIndex = 0;
        gallery.style.transform = "translateX(0)";
        if (counter) counter.textContent = "0 / 0";
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
    }

    // Keep current index within available photos
    window.galleryCarouselIndex = Math.max(
        0,
        Math.min(window.galleryCarouselIndex, total - 1)
    );

    const activeIndex = window.galleryCarouselIndex;
    const activeCard = cards[activeIndex];

    // Highlight active center photo
    cards.forEach(function(card, index) {
        card.classList.toggle("active", index === activeIndex);
    });

    // Center active photo inside viewport
    const centerPosition =
        activeCard.offsetLeft + activeCard.offsetWidth / 2;

    const offset =
        viewport.clientWidth / 2 - centerPosition;

    gallery.style.transform = `translateX(${offset}px)`;

    // Update photo counter
    if (counter) {
        counter.textContent =
            `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }

    // Update navigation buttons
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === total - 1;
}


function hideGalleryInstruction() {
    const instruction =
        document.querySelector(".gallery-instruction");

    if (!instruction) return;

    instruction.classList.add("hidden");
}

// =================================
// GALLERY CONTROLS
// =================================


function setupGalleryCarousel() {
    const viewport = document.getElementById("galleryViewport");
    const prevBtn = document.getElementById("galleryPrevBtn");
    const nextBtn = document.getElementById("galleryNextBtn");

    // PREVIOUS BUTTON
    if (prevBtn && prevBtn.dataset.carouselReady !== "true") {
        prevBtn.dataset.carouselReady = "true";

        prevBtn.addEventListener("click", function() {
            if (window.galleryCarouselIndex > 0) {
                window.galleryCarouselIndex--;
                hideGalleryInstruction();
                updateGalleryCarousel();
            }
        });
    }

    // NEXT BUTTON
    if (nextBtn && nextBtn.dataset.carouselReady !== "true") {
        nextBtn.dataset.carouselReady = "true";

        nextBtn.addEventListener("click", function() {
            const total = document.querySelectorAll(
                "#previewGallery .gallery-memory"
            ).length;

            if (window.galleryCarouselIndex < total - 1) {
                window.galleryCarouselIndex++;
                hideGalleryInstruction();
                updateGalleryCarousel();
            }
        });
    }

    // MOBILE SWIPE
    if (viewport && viewport.dataset.carouselReady !== "true") {
        viewport.dataset.carouselReady = "true";
        let touchStartX = 0;

        viewport.addEventListener("touchstart", function(event) {
            touchStartX = event.changedTouches[0].screenX;
        }, { passive: true });

        viewport.addEventListener("touchend", function(event) {
            const touchEndX = event.changedTouches[0].screenX;
            const difference = touchStartX - touchEndX;

            if (Math.abs(difference) < 40) return;

            const total = document.querySelectorAll(
                "#previewGallery .gallery-memory"
            ).length;

            if (difference > 0 &&
                window.galleryCarouselIndex < total - 1) {
                window.galleryCarouselIndex++;
            } else if (difference < 0 &&
                window.galleryCarouselIndex > 0) {
                window.galleryCarouselIndex--;
            } else {
                return;
            }

            hideGalleryInstruction();
            updateGalleryCarousel();
        }, { passive: true });
    }

    // RESPONSIVE RESIZE
    if (!window.galleryCarouselResizeReady) {
        window.galleryCarouselResizeReady = true;

        window.addEventListener("resize", function() {
            updateGalleryCarousel();
        });
    }

    updateGalleryCarousel();
}



// =================================
// UPDATE GALLERY PREVIEWS
// =================================

function updateGallery() {

    if (!previewGallery || !galleryUploadPreview) return;

    previewGallery.innerHTML = "";
    galleryUploadPreview.innerHTML = "";

    weddingGallery.forEach(function(photo, index) {

        // GUEST VIEW
        const memory = document.createElement("div");
        memory.className = "gallery-memory";

        const image = document.createElement("img");
image.src = photo.src;
image.alt = "Wedding memory";
image.loading = "lazy";
image.decoding = "async";

        memory.appendChild(image);
        
        memory.style.cursor = "pointer";

memory.addEventListener("click", function() {
    if (index !== window.galleryCarouselIndex) {
        window.galleryCarouselIndex = index;
    } else if (index < weddingGallery.length - 1) {
        window.galleryCarouselIndex++;
    } else {
        return;
    }

    updateGalleryCarousel();
});

        if (photo.date) {
            const date = document.createElement("p");
            date.className = "gallery-memory-date";
            date.textContent = photo.date;
            memory.appendChild(date);
        }

        if (photo.caption) {
            const caption = document.createElement("p");
            caption.className = "gallery-memory-caption";
            caption.textContent = photo.caption;
            memory.appendChild(caption);
        }

        previewGallery.appendChild(memory);

        // BUILDER SAVED PHOTO
        const wrapper = document.createElement("div");
        wrapper.className = "gallery-upload-item";

        const thumbnail = document.createElement("img");
        thumbnail.src = photo.src;
        thumbnail.alt = "Saved wedding photo";

        const details = document.createElement("p");
        details.textContent = [photo.date, photo.caption]
            .filter(Boolean)
            .join(" — ");

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function() {
            weddingGallery.splice(index, 1);

            if (window.galleryCarouselIndex >= weddingGallery.length) {
                window.galleryCarouselIndex = Math.max(
                    0,
                    weddingGallery.length - 1
                );
            }

            updateGallery();
        });

        wrapper.appendChild(thumbnail);
        wrapper.appendChild(details);
        wrapper.appendChild(removeButton);

        galleryUploadPreview.appendChild(wrapper);
    });

    setupGalleryCarousel();
}


// =================================
// UPDATE GUEST GALLERY
// =================================

function updateGuestGallery() {

    if (!previewGallery) return;

    previewGallery.innerHTML = "";

    weddingGallery.forEach(function(photo) {

        const card = document.createElement("div");
        card.className = "gallery-memory";

        const image = document.createElement("img");
image.src = photo.src;
image.alt = "Wedding memory";
image.loading = "lazy";
image.decoding = "async";

        card.appendChild(image);
        
        card.style.cursor = "pointer";

card.addEventListener("click", function() {
    const index = Array.from(
        previewGallery.querySelectorAll(".gallery-memory")
    ).indexOf(card);

    if (index !== window.galleryCarouselIndex) {
        window.galleryCarouselIndex = index;
    } else if (index < weddingGallery.length - 1) {
        window.galleryCarouselIndex++;
    } else {
        return;
    }

    updateGalleryCarousel();
});


        if (photo.date) {
            const date = document.createElement("p");
            date.className = "gallery-memory-date";
            date.textContent = photo.date;
            card.appendChild(date);
        }

        if (photo.caption) {
            const caption = document.createElement("p");
            caption.className = "gallery-memory-caption";
            caption.textContent = photo.caption;
            card.appendChild(caption);
        }

        previewGallery.appendChild(card);
    });

    setupGalleryCarousel();
}


// LIVE GIFT INFORMATION PREVIEW

const giftMessageInput = document.getElementById("giftMessageInput");
const giftPreferenceInput = document.getElementById("giftPreferenceInput");
const giftDetailsInput = document.getElementById("giftDetailsInput");

const previewGiftMessage = document.getElementById("previewGiftMessage");
const previewGiftDetails = document.getElementById("previewGiftDetails");

if (giftMessageInput && previewGiftMessage) {
    giftMessageInput.addEventListener("input", function () {
        previewGiftMessage.textContent =
            this.value.trim() ||
            "Your presence is the greatest gift. Thank you for celebrating with us!";
    });
}


function updateGiftDetails() {
    if (!previewGiftDetails) return;

    const preference = giftPreferenceInput
        ? giftPreferenceInput.value
        : "No preference";

    const details = giftDetailsInput
        ? giftDetailsInput.value.trim()
        : "";

    // UPDATE GIFT PREFERENCE
    const previewPreference = document.getElementById("previewGiftPreference");

    if (previewPreference) {
        previewPreference.textContent = preference || "No preference";
    }

    // UPDATE GIFT DETAILS
    previewGiftDetails.innerHTML = "";

    if (details) {
        const detailsText = document.createElement("p");

detailsText.textContent = details;

detailsText.style.color =
    "var(--custom-section-card-body, var(--card-text, #705b61))";

previewGiftDetails.appendChild(detailsText);
    }
}


if (giftPreferenceInput) {
    giftPreferenceInput.addEventListener("change", updateGiftDetails);
}

if (giftDetailsInput) {
    giftDetailsInput.addEventListener("input", updateGiftDetails);
}




const rsvpMessageInput = document.getElementById("rsvpMessageInput");
const rsvpDeadlineInput = document.getElementById("rsvpDeadlineInput");

const previewRsvpMessage = document.getElementById("previewRsvpMessage");
const previewRsvpDeadline = document.getElementById("previewRsvpDeadline");

if (rsvpMessageInput && previewRsvpMessage) {
    rsvpMessageInput.addEventListener("input", function () {
        previewRsvpMessage.textContent =
            this.value.trim() || "We hope you can celebrate with us!";
    });
}

if (rsvpDeadlineInput && previewRsvpDeadline) {
    rsvpDeadlineInput.addEventListener("change", function () {
        if (!this.value) {
            previewRsvpDeadline.textContent = "Please set RSVP deadline";
            return;
        }

        const date = new Date(this.value + "T00:00:00");

        previewRsvpDeadline.textContent = date.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    });
}

// ENABLE / DISABLE RSVP ATTENDEE COUNT

document.addEventListener("change", function(event) {

    if (event.target.id !== "guestAttendance") return;

    const guestRsvpForm = event.target.closest("#guestRsvpForm");

    if (!guestRsvpForm) return;

    const guestCountInput =
        guestRsvpForm.querySelector("#guestCount");

    if (!guestCountInput) return;

    const isAttending =
        event.target.value === "Joyfully accepts";

    guestCountInput.disabled = !isAttending;

    if (isAttending && Number(guestCountInput.value) < 1) {
        guestCountInput.value = 1;
    }
});



// SAVE GUEST RSVP TO SUPABASE
document.addEventListener("submit", async function(event) {

    if (event.target.id !== "guestRsvpForm") return;

    event.preventDefault();

const form = event.target;

// CHECK SAVED RSVP DEADLINE
const savedDeadline =
    window.publicGuestInvitation?.content?.formData?.rsvpDeadlineInput?.value ||
    window.currentInvitationContent?.formData?.rsvpDeadlineInput?.value ||
    "";

if (savedDeadline) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const deadlineDate = new Date(savedDeadline + "T00:00:00");
    deadlineDate.setHours(0, 0, 0, 0);
    
    if (today > deadlineDate) {
        alert("We're sorry! The RSVP deadline has passed. Thank you for your response.");
        return;
    }
}

    
    const submitButton = form.querySelector('button[type="submit"]');
    const confirmation = form.querySelector("#rsvpConfirmation");

    const invitationId =
        window.publicGuestInvitation?.id ||
        window.currentInvitation?.id;

    if (!invitationId) {
        alert("Invitation information not found. Please open the invitation link again.");
        return;
    }

    const guestName = form.querySelector("#guestName")
    .value
    .trim()
    .replace(/\s+/g, " ");
    const attendance = form.querySelector("#guestAttendance").value;
    const guestCount = Number(form.querySelector("#guestCount").value);

    const nameParts = guestName.split(" ");

const validName =
    nameParts.length >= 2 &&
    nameParts.every(part =>
        /^[\p{L}\p{M}]+(?:[.'’-][\p{L}\p{M}]+)*$/u.test(part)
    );

if (
    !validName ||
    !attendance ||
    !Number.isInteger(guestCount) ||
    guestCount < 1 ||
    guestCount > 10
) {
    alert("Please enter a valid full name using your first and last name, and make sure all required fields are completed.");
    return;
}

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
        const { error } = await supabaseClient
            .from("rsvps")
            .insert({
                invitation_id: invitationId,
                guest_name: guestName,
                attending: attendance === "Joyfully accepts",
                guest_count: attendance === "Joyfully accepts" ?
    guestCount :
    0
            });

        if (error) throw error;

        confirmation.style.display = "block";
        form.reset();

    } catch (error) {
    console.error("RSVP submission error:", error);

    if (
        error.code === "23505" &&
        error.message.includes("DUPLICATE_RSVP")
    ) {
        alert(
            "It looks like you've already submitted your RSVP. Please contact the couple if you need to make changes."
        );
    } else {
        alert("Unable to send your RSVP. Please try again.");
    }
} finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send My Response ♡";
    }
});


function updateVenuePreview(type) {
    const venue = document.getElementById(type + "VenueInput");
    const address = document.getElementById(type + "AddressInput");
    const map = document.getElementById(type + "MapInput");

    const previewVenue = document.getElementById("preview" +
        type.charAt(0).toUpperCase() + type.slice(1) + "Venue");

    const previewAddress = document.getElementById("preview" +
        type.charAt(0).toUpperCase() + type.slice(1) + "Address");

    const previewMap = document.getElementById("preview" +
        type.charAt(0).toUpperCase() + type.slice(1) + "Map");

    if (venue && previewVenue) {
        previewVenue.textContent = venue.value.trim() ||
            (type === "ceremony" ? "Ceremony venue" : "Reception venue");
    }

    if (address && previewAddress) {
        previewAddress.textContent = address.value.trim() ||
            (type === "ceremony" ? "Ceremony address" : "Reception address");
    }

    if (map && previewMap) {
        const link = map.value.trim();

        if (link) {
            try {
                const parsedLink = new URL(link);

                if (parsedLink.protocol === "https:" &&
                    ["google.com", "www.google.com", "maps.google.com",
                     "maps.app.goo.gl", "goo.gl"].includes(parsedLink.hostname)) {
                    previewMap.href = parsedLink.href;
                    previewMap.style.display = "inline-block";
                } else {
                    previewMap.style.display = "none";
                }
            } catch (error) {
                previewMap.style.display = "none";
            }
        } else {
            previewMap.style.display = "none";
        }
    }
}

["ceremony", "reception"].forEach(function (type) {
    ["Venue", "Address", "Map"].forEach(function (field) {
        const input = document.getElementById(type + field + "Input");

        if (input) {
            input.addEventListener("input", function () {
                updateVenuePreview(type);
            });
        }
    });

    updateVenuePreview(type);
});



const languageSelect = document.getElementById("languageSelect");

const invitationTranslations = {
    english: {
        title: "You're Invited!",
        message: "Together with our families, we joyfully invite you to celebrate our wedding.",
        date: "Wedding Date",
        time: "Wedding Time",
        venue: "Wedding Venue"
    },

    filipino: {
        title: "Inaanyayahan Kayo!",
        message: "Kasama ang aming mga pamilya, malugod namin kayong inaanyayahang makiisa sa pagdiriwang ng aming kasal.",
        date: "Petsa ng Kasal",
        time: "Oras ng Kasal",
        venue: "Lugar ng Kasal"
    },

    taglish: {
        title: "You're Invited!",
        message: "Together with our families, iniimbitahan namin kayo to celebrate our special day!",
        date: "Wedding Date",
        time: "Wedding Time",
        venue: "Wedding Venue"
    }
};

function updateInvitationLanguage() {
    if (!languageSelect) return;

    const language = languageSelect.value;
    const translation = invitationTranslations[language];

    document.getElementById("previewInvitationTitle").textContent =
        translation.title;

    document.getElementById("previewInvitationMessage").textContent =
        translation.message;
}

if (languageSelect) {
    languageSelect.addEventListener("change", updateInvitationLanguage);
}

(function () {
    const fields = [
        {
            input: "weddingTime",
            preview: "previewTime",
            fallback: "Wedding Time"
        },
        {
            input: "weddingVenue",
            preview: "previewVenue",
            fallback: "Wedding Venue"
        }
    ];

    fields.forEach(function (field) {
        const input = document.getElementById(field.input);
        const preview = document.getElementById(field.preview);

        if (!input || !preview) {
            console.log("Missing element:", field.input, field.preview);
            return;
        }

        function updatePreview() {
            preview.textContent = input.value.trim() || field.fallback;
        }

        input.addEventListener("input", updatePreview);
        input.addEventListener("change", updatePreview);

        updatePreview();
    });
})();


const builderTabs = document.querySelectorAll(".builder-tab");
const builderPanels = document.querySelectorAll(".builder-panel");

builderTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
        const selectedTab = this.dataset.tab;

        builderTabs.forEach(function (button) {
            button.classList.remove("active");
        });

        builderPanels.forEach(function (panel) {
            panel.classList.remove("active");
        });

        this.classList.add("active");

        const selectedPanel = document.getElementById("tab-" + selectedTab);

        if (selectedPanel) {
            selectedPanel.classList.add("active");
            console.log("Opened panel:", selectedPanel.id);
        } else {
            console.log("Panel not found:", selectedTab);
        }
    });
});

// INVITATION PAGE NAVIGATION

const invitationPages = [
    { page: "detailsPage" },
    { page: "storyPage", toggle: "storyToggle" },
    { page: "entouragePage", toggle: "entourageToggle" },
    { page: "dressCodePage", toggle: "dressCodeToggle" },
    { page: "galleryPage", toggle: "galleryToggle" },
    { page: "giftPage", toggle: "giftToggle" },
    { page: "rsvpPage", toggle: "rsvpToggle" },
    { page: "locationsPage", toggle: "mapToggle" }
];

let currentPageIndex = 0;

const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageIndicator = document.getElementById("pageIndicator");

function getVisibleInvitationPages() {
    return invitationPages.filter(function (item) {
        if (!item.toggle) return true;

        const toggle = document.getElementById(item.toggle);
        return toggle && toggle.checked;
    });
}

function showInvitationPage(index) {
    const visiblePages = getVisibleInvitationPages();

    if (visiblePages.length === 0) return;

    currentPageIndex = Math.max(
        0,
        Math.min(index, visiblePages.length - 1)
    );

    document.querySelectorAll(".invitation-page").forEach(function (page) {
        page.classList.remove("active");
    });

    const currentPage = document.getElementById(
        visiblePages[currentPageIndex].page
    );

    if (currentPage) {
        currentPage.classList.add("active");
    }

    pageIndicator.textContent =
        "Page " + (currentPageIndex + 1) +
        " of " + visiblePages.length;

    prevPageBtn.disabled = currentPageIndex === 0;
    nextPageBtn.disabled =
        currentPageIndex === visiblePages.length - 1;
}

prevPageBtn.addEventListener("click", function () {
    showInvitationPage(currentPageIndex - 1);
});

nextPageBtn.addEventListener("click", function () {
    showInvitationPage(currentPageIndex + 1);
});

// Update navigation when a section is enabled or disabled
invitationPages.forEach(function (item) {
    if (!item.toggle) return;

    const toggle = document.getElementById(item.toggle);

    if (toggle) {
        toggle.addEventListener("change", function () {
            showInvitationPage(currentPageIndex);
        });
    }
});

showInvitationPage(0);



// =================================
// INVITATION DECORATIONS - MULTIPLE
// =================================

const decorationUpload = document.getElementById("decorationUpload");
const decorationSelect = document.getElementById("decorationSelect");
const decorationPosition = document.getElementById("decorationPosition");
const decorationSize = document.getElementById("decorationSize");
const decorationOpacity = document.getElementById("decorationOpacity");
const opacityValue = document.getElementById("opacityValue");
const sizeValue = document.getElementById("sizeValue");
const removeDecorationBtn = document.getElementById("removeDecorationBtn");

let decorations = [];
let selectedDecoration = null;
let decorationCounter = 0;

// Update selected decoration
function updateDecoration() {
    if (!selectedDecoration) return;

    selectedDecoration.position = decorationPosition.value;
    selectedDecoration.size = decorationSize.value;
    selectedDecoration.opacity = decorationOpacity.value;

    const image = selectedDecoration.element;

    image.className = "user-decoration";
    image.classList.add(selectedDecoration.position);

    // Update size and opacity
    image.style.width = (120 * selectedDecoration.size / 100) + "px";
    image.style.opacity = selectedDecoration.opacity / 100;

    sizeValue.textContent = selectedDecoration.size + "%";
    opacityValue.textContent = selectedDecoration.opacity + "%";
}

// Refresh decoration dropdown
function refreshDecorationList() {
    decorationSelect.innerHTML = "";

    if (decorations.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "No decorations added yet";
        decorationSelect.appendChild(option);
        return;
    }

    decorations.forEach(function(item) {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name;
        decorationSelect.appendChild(option);
    });

    if (selectedDecoration) {
        decorationSelect.value = selectedDecoration.id;
    }
}

// Select decoration
function selectDecoration(id) {
    selectedDecoration = decorations.find(function(item) {
        return item.id === id;
    }) || null;

    if (!selectedDecoration) return;

    decorationPosition.value = selectedDecoration.position;
    decorationSize.value = selectedDecoration.size;
    decorationOpacity.value = selectedDecoration.opacity;

    sizeValue.textContent = selectedDecoration.size + "%";
    opacityValue.textContent = selectedDecoration.opacity + "%";

    decorationSelect.value = selectedDecoration.id;
}


// UPLOAD DECORATION TO SUPABASE STORAGE
decorationUpload.addEventListener("change", async function() {

    const file = decorationUpload.files[0];

    if (!file) return;

    if (!["image/png", "image/webp", "image/jpeg"].includes(file.type)) {
        alert("Please upload a PNG, WebP, or JPG image.");
        decorationUpload.value = "";
        return;
    }

  if (file.size > 5 * 1024 * 1024) {
    alert("Please choose an image smaller than 5MB.");
    decorationUpload.value = "";
    return;
}

    const activePage = document.querySelector(".invitation-page.active");

    if (!activePage) {
        alert("Please select an invitation page first.");
        decorationUpload.value = "";
        return;
    }

    // Check logged-in couple
    if (!window.currentCouple || !window.currentCouple.id) {
        alert("Please log in before uploading decorations.");
        decorationUpload.value = "";
        return;
    }

    try {

        decorationUpload.disabled = true;

        const extension = file.type === "image/png" ? "png" :
                          file.type === "image/webp" ? "webp" : "jpg";

        const filePath =
            window.currentCouple.id +
            "/decorations/" +
            Date.now() + "-" +
            Math.random().toString(36).slice(2, 10) +
            "." + extension;

        // Upload actual image to Supabase Storage
        const { data, error } = await supabaseClient
            .storage
            .from("invitation-assets")
            .upload(filePath, file, {
                cacheControl: "31536000",
                upsert: false,
                contentType: file.type
            });

        if (error) throw error;

        // Get permanent public image URL
        const { data: publicData } = supabaseClient
            .storage
            .from("invitation-assets")
            .getPublicUrl(data.path);

        const imageUrl = publicData.publicUrl;

        decorationCounter++;

        const image = document.createElement("img");

        image.src = imageUrl;
        image.alt = "Invitation decoration";
        image.className = "user-decoration";
        image.dataset.storagePath = data.path;

        activePage.appendChild(image);

        const newDecoration = {
            id: "decoration-" + decorationCounter,
            name: "Decoration " + decorationCounter,
            element: image,
            position: decorationPosition.value,
            size: decorationSize.value,
            opacity: decorationOpacity.value
        };

        decorations.push(newDecoration);
        selectedDecoration = newDecoration;

        refreshDecorationList();
        selectDecoration(newDecoration.id);
        updateDecoration();

        decorationUpload.value = "";

    } catch (error) {

        console.error("Decoration upload error:", error);

        alert("Unable to upload decoration. Please try again.");

    } finally {

        decorationUpload.disabled = false;

    }

});

// Select another decoration
decorationSelect.addEventListener("change", function() {
    selectDecoration(decorationSelect.value);
});

// Live position changes
decorationPosition.addEventListener("change", updateDecoration);

// Live size changes
decorationSize.addEventListener("input", updateDecoration);

// Live opacity changes
decorationOpacity.addEventListener("input", updateDecoration);

// Remove selected decoration
removeDecorationBtn.addEventListener("click", function() {

    if (!selectedDecoration) {
        alert("Please select a decoration first.");
        return;
    }

    selectedDecoration.element.remove();

    decorations = decorations.filter(function(item) {
        return item.id !== selectedDecoration.id;
    });

    selectedDecoration = null;

    refreshDecorationList();

    if (decorations.length > 0) {
        selectDecoration(decorations[0].id);
    }
});

/* =================================
   MOVE DECORATION BETWEEN PAGES
================================= */

const decorationTargetPage = document.getElementById("decorationTargetPage");
const moveDecorationBtn = document.getElementById("moveDecorationBtn");

moveDecorationBtn.addEventListener("click", function() {

    if (!selectedDecoration) {
        alert("Please select a decoration first.");
        return;
    }

    const targetPage = document.getElementById(decorationTargetPage.value);

    if (!targetPage) {
        alert("The selected invitation page could not be found.");
        return;
    }

    // Move the selected decoration
    targetPage.appendChild(selectedDecoration.element);

    alert("Decoration successfully moved!");

});


// =================================
// TEXT COLOR CUSTOMIZATION
// =================================

const invitationCard = document.getElementById("invitationCard");

const coupleNameColor = document.getElementById("coupleNameColor");
const headingColor = document.getElementById("headingColor");
const bodyTextColor = document.getElementById("bodyTextColor");
const accentTextColor = document.getElementById("accentTextColor");

// NEW: Section card colors
const sectionCardHeadingColor = document.getElementById("sectionCardHeadingColor");
const sectionCardBodyColor = document.getElementById("sectionCardBodyColor");

const resetTextColorsBtn = document.getElementById("resetTextColorsBtn");

// Apply selected text colors


function updateTextColors() {

    invitationCard.style.setProperty("--custom-name-color", coupleNameColor.value);
    invitationCard.style.setProperty("--custom-heading-color", headingColor.value);
    invitationCard.style.setProperty("--custom-body-color", bodyTextColor.value);
    invitationCard.style.setProperty("--custom-accent-color", accentTextColor.value);

    invitationCard.style.setProperty("--custom-section-card-heading", sectionCardHeadingColor.value);
    invitationCard.style.setProperty("--custom-section-card-body", sectionCardBodyColor.value);
}


// HEX INPUT CONNECTIONS
const textColorControls = [
    { picker: coupleNameColor, hex: document.getElementById("coupleNameHex") },
    { picker: headingColor, hex: document.getElementById("headingColorHex") },
    { picker: bodyTextColor, hex: document.getElementById("bodyTextColorHex") },
    { picker: accentTextColor, hex: document.getElementById("accentTextColorHex") },
    { picker: sectionCardHeadingColor, hex: document.getElementById("sectionCardHeadingColorHex") },
    { picker: sectionCardBodyColor, hex: document.getElementById("sectionCardBodyColorHex") }
];


// APPLY HEX CODE
function applyHexColor(control, resetInvalid = false) {

    let hexValue = control.hex.value.trim();

    // Allow HEX codes without #
    if (/^[0-9A-Fa-f]{6}$/.test(hexValue)) {
        hexValue = "#" + hexValue;
    }

    if (/^#[0-9A-Fa-f]{6}$/.test(hexValue)) {

        control.picker.value = hexValue;
        control.hex.value = hexValue.toUpperCase();

        updateTextColors();

    } else if (resetInvalid) {

        control.hex.value = control.picker.value.toUpperCase();

    }
}


// CONNECT COLOR PICKERS AND HEX INPUTS

textColorControls.forEach(function(control) {

    // Select existing code when tapping the field
    control.hex.addEventListener("focus", function() {
        control.hex.select();
    });

    // Color picker to HEX
    control.picker.addEventListener("input", function() {
        control.hex.value = control.picker.value.toUpperCase();
        updateTextColors();
    });

    // HEX typing or pasting
    control.hex.addEventListener("input", function() {

        let hexValue = control.hex.value.trim();

        if (/^[0-9A-Fa-f]{6}$/.test(hexValue)) {
            hexValue = "#" + hexValue;
        }

        if (/^#[0-9A-Fa-f]{6}$/.test(hexValue)) {
            control.picker.value = hexValue;
            updateTextColors();
        }
    });

    // Validate when leaving the field
    control.hex.addEventListener("blur", function() {

        let hexValue = control.hex.value.trim();

        if (/^[0-9A-Fa-f]{6}$/.test(hexValue)) {
            hexValue = "#" + hexValue;
        }

        if (/^#[0-9A-Fa-f]{6}$/.test(hexValue)) {
            control.hex.value = hexValue.toUpperCase();
            control.picker.value = hexValue;
            updateTextColors();
        } else {
            control.hex.value = control.picker.value.toUpperCase();
        }
    });

});



// RESET COLORS
function resetTextColors() {

    const themeStyles = getComputedStyle(invitationCard);

    coupleNameColor.value =
        themeStyles.getPropertyValue("--theme-heading").trim();

    headingColor.value =
        themeStyles.getPropertyValue("--theme-heading").trim();

    bodyTextColor.value =
        themeStyles.getPropertyValue("--theme-text").trim();

    accentTextColor.value =
        themeStyles.getPropertyValue("--theme-accent").trim();

    sectionCardHeadingColor.value = "#65434d";
    sectionCardBodyColor.value = "#705b61";

    // Synchronize all HEX fields
    textColorControls.forEach(function(control) {
        control.hex.value = control.picker.value.toUpperCase();
    });

    updateTextColors();
}


// RESET BUTTON
resetTextColorsBtn.addEventListener("click", resetTextColors);


// INITIALIZE
resetTextColors();



// =================================
// PREMIUM FONT CUSTOMIZATION
// =================================

const coupleNamesFont = document.getElementById("coupleNamesFont");
const mainHeadingFont = document.getElementById("mainHeadingFont");
const sectionHeadingFont = document.getElementById("sectionHeadingFont");
const bodyFont = document.getElementById("bodyFont");

// Available premium fonts
const premiumFonts = {
    "great-vibes": "'Great Vibes', cursive",
    "allura": "'Allura', cursive",
    "playfair": "'Playfair Display', serif",
    "cormorant": "'Cormorant Garamond', serif",
    "cinzel": "'Cinzel', serif",
    "bodoni": "'Bodoni Moda', serif",
    "prata": "'Prata', serif",
    "dancing-script": "'Dancing Script', cursive",
    "dm-serif": "'DM Serif Display', serif",
    "libre-baskerville": "'Libre Baskerville', serif",

    "lato": "'Lato', sans-serif",
    "montserrat": "'Montserrat', sans-serif",
    "poppins": "'Poppins', sans-serif",
    "open-sans": "'Open Sans', sans-serif",
    "lora": "'Lora', serif",
    "raleway": "'Raleway', sans-serif",
    "jost": "'Jost', sans-serif",
    "dm-sans": "'DM Sans', sans-serif"
};


// Apply selected fonts
function updateFontStyle() {
    
    const guestInvitationCard =
        document.getElementById("guestInvitationCard");
    
    const cards = [
        invitationCard,
        guestInvitationCard
    ].filter(Boolean);
    
    cards.forEach(function(card) {
        
        card.style.setProperty(
            "--couple-names-font",
            premiumFonts[coupleNamesFont.value]
        );
        
        card.style.setProperty(
            "--heading-font",
            premiumFonts[mainHeadingFont.value]
        );
        
        card.style.setProperty(
            "--section-heading-font",
            premiumFonts[sectionHeadingFont.value]
        );
        
        card.style.setProperty(
            "--body-font",
            premiumFonts[bodyFont.value]
        );
        
    });
    
}

// Listen for font changes
[
    coupleNamesFont,
    mainHeadingFont,
    sectionHeadingFont,
    bodyFont
].forEach(function(control) {

    control.addEventListener("change", updateFontStyle);

});


// Apply initial font selections
updateFontStyle();



// =================================
// SAVE AND LOAD INVITATION DRAFT
// =================================

const saveDraftBtn = document.getElementById("saveDraftBtn");
const loadDraftBtn = document.getElementById("loadDraftBtn");
const draftStatus = document.getElementById("draftStatus");

const DRAFT_STORAGE_KEY = "everAfterWeddingDraft";

// SAVE DRAFT
saveDraftBtn.addEventListener("click", async function() {

    const formData = {};

    document.querySelectorAll(
        ".builder-panel input, .builder-panel textarea, .builder-panel select"
    ).forEach(function(field) {

        if (!field.id || field.type === "file") return;

        formData[field.id] = {
            value: field.value,
            checked: field.checked
        };

    });

    // Save uploaded decorations
    const savedDecorations = [];

    invitationCard.querySelectorAll(".user-decoration").forEach(function(image) {

        const page = image.closest(".invitation-page");

        savedDecorations.push({
            id: image.dataset.decorationId || null,
            name: image.alt || "Decoration",
            src: image.src,
            className: image.className,
            style: image.getAttribute("style") || "",
            pageId: page ? page.id : null
        });

    });

// SAVE SHARING PREVIEW IMAGE URL
const shareImageElement =
    document.getElementById("shareImagePreview");

const savedShareImage =
    shareImageElement?.getAttribute("src") ||
    window.currentInvitationContent?.shareImage ||
    "";


    // SAVE COUPLE PHOTO URL
    const couplePhotoElement = document.getElementById("previewPhoto");

    const savedCouplePhoto =
        couplePhotoElement?.getAttribute("src") || "";


    // SAVE LOVE STORY PHOTO URLS
    const savedStoryPhotos = [
        document.getElementById("previewStoryPhoto1")?.getAttribute("src") || "",
        document.getElementById("previewStoryPhoto2")?.getAttribute("src") || "",
        document.getElementById("previewStoryPhoto3")?.getAttribute("src") || ""
    ];


    // SAVE ENTOURAGE BACKGROUND URL
    const savedEntourageBackground =
        entourageSection?.dataset.backgroundImage || "";


    // SAVE PHOTO GALLERY
    const savedWeddingGallery = weddingGallery.map(function(photo) {
        return {
            src: photo.src,
            storagePath: photo.storagePath || "",
            date: photo.date || "",
            caption: photo.caption || ""
        };
    });




    
    const draft = {
        formData: formData,
        invitationStyle: invitationCard.getAttribute("style"),
        decorations: savedDecorations,

        selectedTemplate: window.selectedInvitationTemplate || "Floral Romance",
        
        pageDesigns: window.invitationPageDesigns || {},

// LOCATION SETUP
locationSetup: locationSetupInput?.value || "two",

        // SUPABASE IMAGE URLS
        couplePhoto: savedCouplePhoto,
        shareImage: savedShareImage,
        storyPhotos: savedStoryPhotos,
        entourageBackground: savedEntourageBackground,
        weddingGallery: savedWeddingGallery,

// DRESS CODE PALETTE
dressCodeColors: dressCodeColors.map(function(item) {
    return {
        name: item.name,
        color: item.color,
        image: item.image,
        storagePath: item.storagePath || ""
    };
}),

// ENVELOPE SEAL
sealLogo: sealLogoData,
    
    // BACKGROUND MUSIC
    music:
    window.invitationMusicData ||
    window.currentInvitationContent?.music ||
    null
    };


    try {

        // Save locally first
        localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify(draft)
        );

        draftStatus.textContent = "Saved locally. Syncing to your account...";

    } catch (error) {

        draftStatus.textContent =
            "Unable to save. Your uploaded images may be too large.";

        return;
    }

// Save to Supabase
try {
    
    if (!window.currentInvitation || !window.currentInvitation.id) {
        throw new Error("Please log in to your couple account first.");
    }
    
    const { error } = await supabaseClient
        .from("invitations")
        .update({
            content: draft
        })
        .eq("id", window.currentInvitation.id);
    
    if (error) throw error;
    
    window.currentInvitationContent = draft;
    window.currentInvitation.content = draft;
    
    draftStatus.textContent =
        "Your invitation has been saved to your account! ♡";
    
} catch (error) {
    
    console.error("Supabase save error:", error);
    
    draftStatus.textContent =
        "Saved on this device, but account sync failed. Please try again.";
    
}

});




async function loadCoupleInvitationDraft(providedDraft = null, guestMode = false) {
    try {
        let draft = providedDraft;

        // Get invitation from Supabase for couple accounts
        if (!draft && window.currentInvitation?.id) {
            const { data, error } = await supabaseClient
                .from("invitations")
                .select("*")
                .eq("id", window.currentInvitation.id)
                .single();

            if (error) throw error;

            window.currentInvitation = data;
            window.currentInvitationContent = data.content;
            draft = data.content;
        }

        // Local fallback for couple accounts only
        if (!draft && !guestMode) {
            const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
            if (savedDraft) draft = JSON.parse(savedDraft);
        }

        if (!draft || !draft.formData) {
            if (!guestMode && draftStatus) {
                draftStatus.textContent = "No saved draft found yet.";
            }
            return false;
        }

        // Restore form fields
        Object.keys(draft.formData).forEach(function(id) {
            const field = document.getElementById(id);
            if (!field) return;

            const savedField = draft.formData[id];

            if (field.type === "checkbox" || field.type === "radio") {
                field.checked = savedField.checked;
            } else {
                field.value = savedField.value;
            }

            field.dispatchEvent(new Event("input", { bubbles: true }));
            field.dispatchEvent(new Event("change", { bubbles: true }));
        });
        
        
// RESTORE LOCATION SETUP
if (locationSetupInput) {

    locationSetupInput.value =
        draft.locationSetup || "two";

    updateLocationSetup();
}

        
// RESTORE ENVELOPE SEAL CUSTOMIZATION
const savedFormData = draft.formData || {};

sealLogoData = draft.sealLogo || "";

savedSealStyle =
    savedFormData.sealStyle?.value || "initials";

if (sealStyle) {
    sealStyle.value = savedSealStyle;
}

if (sealBackgroundStyle) {
    sealBackgroundStyle.value =
        savedFormData.sealBackgroundStyle?.value || "original";
}

if (customSealColor && savedFormData.customSealColor?.value) {
    customSealColor.value =
        savedFormData.customSealColor.value;
}

if (sealUploadContainer) {
    sealUploadContainer.style.display =
        savedSealStyle === "image" ? "block" : "none";
}

if (customSealColorContainer) {
    customSealColorContainer.style.display =
        sealBackgroundStyle?.value === "custom" ? "block" : "none";
}

updateEnvelopeSeal();


        // Restore selected invitation template
        if (draft.selectedTemplate) {
            window.selectedInvitationTemplate = draft.selectedTemplate;

            const card = document.getElementById("invitationCard");

            if (card) {
                const templateThemes = {
                    "Floral Romance": "blush-floral",
                    "Minimalist Luxury": "minimalist-luxury",
                    "Garden Romance": "garden-romance",
                    "Sweet Pastel": "sweet-pastel",
                    "Burgundy & Gold": "burgundy-gold"
                };

                card.dataset.theme =
                    templateThemes[draft.selectedTemplate] || "blush-floral";
            }
        }
updateTemplateSelection();

        // Restore invitation styling
        if (draft.invitationStyle !== undefined) {
            invitationCard.setAttribute(
                "style",
                draft.invitationStyle || ""
            );
        }
        

// =================================
// RESTORE INDIVIDUAL PAGE DESIGNS
// =================================

window.invitationPageDesigns =
    draft.pageDesigns || {};

if (typeof applyInvitationPageDesigns === "function") {
    applyInvitationPageDesigns();
}

if (!guestMode &&
    typeof updatePageColorPicker === "function") {
    updatePageColorPicker();
}

        
        // Reapply selected fonts after restoring saved styling
if (
    coupleNamesFont &&
    mainHeadingFont &&
    sectionHeadingFont &&
    bodyFont
) {
    updateFontStyle();
}

        // Remove previous decorations
        invitationCard.querySelectorAll(".user-decoration").forEach(
            function(image) {
                image.remove();
            }
        );

        decorations.length = 0;
        selectedDecoration = null;

        // Restore decorations
        (draft.decorations || []).forEach(function(savedDecoration) {
            const page = document.getElementById(savedDecoration.pageId);

            if (!page || !savedDecoration.src ||
    !savedDecoration.src.startsWith("data:image/") &&
    !savedDecoration.src.startsWith("https://")) {
    return;
}

            const image = document.createElement("img");

            image.src = savedDecoration.src;
            image.alt = savedDecoration.name || "Decoration";
            image.className = savedDecoration.className;
            image.setAttribute("style", savedDecoration.style || "");

            const id = savedDecoration.id || ++decorationCounter;
            image.dataset.decorationId = id;

            page.appendChild(image);

            const position = [
                "top-left", "top-center", "top-right",
                "bottom-left", "bottom-center", "bottom-right"
            ].find(function(pos) {
                return image.classList.contains(pos);
            }) || "top-left";

            const width = parseFloat(image.style.width) || 120;

            decorations.push({
                id: id,
                name: savedDecoration.name,
                element: image,
                position: position,
                size: (width / 120) * 100,
                opacity: parseFloat(image.style.opacity || 0.65) * 100
            });

            if (typeof id === "number") {
                decorationCounter = Math.max(decorationCounter, id);
            }
        });

        refreshDecorationList();

        if (!guestMode && decorations.length > 0) {
            selectDecoration(decorations[0].id);
        }
        
        // RESTORE SHARING PREVIEW IMAGE
const shareImageElement =
    document.getElementById("shareImagePreview");

const shareImageContainer =
    document.getElementById("shareImagePreviewContainer");

if (shareImageElement && isValidSavedImage(draft.shareImage)) {
    shareImageElement.src = draft.shareImage;

    if (shareImageContainer) {
        shareImageContainer.style.display = "block";
    }
}
        
        
        // RESTORE COUPLE PHOTO
        function isValidSavedImage(url) {
            return typeof url === "string" &&
                (url.startsWith("https://") ||
                 url.startsWith("data:image/"));
        }

        if (isValidSavedImage(draft.couplePhoto)) {
            const couplePhoto = document.getElementById("previewPhoto");

            if (couplePhoto) {
                couplePhoto.src = draft.couplePhoto;
couplePhoto.decoding = "async";
couplePhoto.style.display = "block";
            }
        }

        // RESTORE LOVE STORY PHOTOS
        if (Array.isArray(draft.storyPhotos)) {
            draft.storyPhotos.forEach(function(url, index) {
                if (!isValidSavedImage(url)) return;

                const photo = document.getElementById(
                    "previewStoryPhoto" + (index + 1)
                );

                if (photo) {
                    photo.src = url;
photo.loading = "lazy";
photo.decoding = "async";
photo.style.display = "block";

                    const photoCard = photo.closest(".story-photo-card");

                    if (photoCard) {
                        photoCard.style.display = "block";
                    }
                }
            });
        }

        // RESTORE ENTOURAGE BACKGROUND
        if (isValidSavedImage(draft.entourageBackground)) {
            const section = document.getElementById("entourageSection");

            if (section) {
                section.style.setProperty(
                    "--entourage-bg-image",
                    `url("${draft.entourageBackground}")`
                );

                section.dataset.backgroundImage =
                    draft.entourageBackground;
            }
        }

        // RESTORE PHOTO GALLERY
        if (Array.isArray(draft.weddingGallery)) {
            weddingGallery = draft.weddingGallery.filter(function(photo) {
                return photo && isValidSavedImage(photo.src);
            }).map(function(photo) {
                return {
                    src: photo.src,
                    storagePath: photo.storagePath || "",
                    date: photo.date || "",
                    caption: photo.caption || ""
                };
            });

            if (typeof updateGallery === "function") {
                updateGallery();
            }
        }


// =================================
// RESTORE DRESS CODE PALETTE
// =================================


if (Array.isArray(draft.dressCodeColors)) {

    dressCodeColors = draft.dressCodeColors.map(function(item) {
        return {
            name: item.name || "",
            color: /^#[0-9A-Fa-f]{6}$/.test(item.color)
                ? item.color
                : "#D8C3A5",
            image: isValidSavedImage(item.image)
                ? item.image
                : "",
            storagePath: item.storagePath || ""
        };
    });

}

if (typeof renderDressCodeColors === "function") {
    renderDressCodeColors();
}



// =================================
// RESTORE BACKGROUND MUSIC
// =================================

window.invitationMusicData = draft.music || null;

const musicFileName =
    document.getElementById("musicFileName");

const musicPreview =
    document.getElementById("musicPreview");

const musicPlayer =
    document.getElementById("musicPreviewPlayer");

if (draft.music && draft.music.url) {

    if (musicFileName) {
        musicFileName.textContent =
            "♫ " + (draft.music.fileName || "Uploaded music");

        musicFileName.style.display = "block";
    }

    if (musicPlayer) {
        musicPlayer.src = draft.music.url;
        musicPlayer.load();
    }

    if (musicPreview) {
        musicPreview.style.display = "block";
    }

} else {

    if (musicFileName) {
        musicFileName.style.display = "none";
    }

    if (musicPlayer) {
        musicPlayer.removeAttribute("src");
        musicPlayer.load();
    }

    if (musicPreview) {
        musicPreview.style.display = "none";
    }
}

        // Save local backup only for the couple's editor
        if (!guestMode) {
            localStorage.setItem(
                DRAFT_STORAGE_KEY,
                JSON.stringify(draft)
            );

            if (draftStatus) {
                draftStatus.textContent =
                    "Your saved invitation has been restored! ♡";
            }
        }

        return true;

    } catch (error) {
        console.error("Load invitation error:", error);

        if (!guestMode && draftStatus) {
            draftStatus.textContent =
                "Something went wrong while loading your draft.";
        }

        return false;
    }
}

// LOAD BUTTON
// LOAD BUTTON
loadDraftBtn.addEventListener("click", function () {
    loadCoupleInvitationDraft();
});


// =================================
// RESET INVITATION DESIGN
// =================================

const resetDesignBtn = document.getElementById("resetDesignBtn");

resetDesignBtn.addEventListener("click", function() {

    const confirmReset = confirm(
        "Are you sure you want to reset your invitation? This will remove your current customizations."
    );

    if (!confirmReset) return;

    // Remove saved draft
    localStorage.removeItem(DRAFT_STORAGE_KEY);

    // Reload the page to restore original defaults
    location.reload();

});




// =================================
// GUEST PHOTO GALLERY CAROUSEL
// =================================

function setupGuestGalleryCarousel() {

    const guestCard = document.getElementById("guestInvitationCard");

    if (!guestCard) return;

    const viewport = guestCard.querySelector("#galleryViewport");
    const gallery = guestCard.querySelector("#previewGallery");
    const prevBtn = guestCard.querySelector("#galleryPrevBtn");
    const nextBtn = guestCard.querySelector("#galleryNextBtn");
    const counter = guestCard.querySelector("#galleryCounter");

    if (!viewport || !gallery) return;

    if (viewport.dataset.guestCarouselReady === "true") return;

    viewport.dataset.guestCarouselReady = "true";

    let currentIndex = 0;

    function update() {

        const cards = gallery.querySelectorAll(".gallery-memory");

        if (!cards.length) return;

        currentIndex = Math.max(
            0,
            Math.min(currentIndex, cards.length - 1)
        );

        cards.forEach(function(card, index) {
            card.classList.toggle("active", index === currentIndex);
        });

        const activeCard = cards[currentIndex];

        const center =
            activeCard.offsetLeft + activeCard.offsetWidth / 2;

        gallery.style.transform =
            `translateX(${viewport.clientWidth / 2 - center}px)`;

        if (counter) {
            counter.textContent =
                `${String(currentIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
        }

        if (prevBtn) prevBtn.disabled = currentIndex === 0;
        if (nextBtn) nextBtn.disabled = currentIndex === cards.length - 1;
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", function() {
            currentIndex--;
            update();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", function() {
            currentIndex++;
            update();
        });
    }

    let touchStartX = 0;

    viewport.addEventListener("touchstart", function(event) {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    viewport.addEventListener("touchend", function(event) {

        const difference =
            touchStartX - event.changedTouches[0].clientX;

        if (Math.abs(difference) < 40) return;

        if (difference > 0) {
            currentIndex++;
        } else {
            currentIndex--;
        }

        update();

    }, { passive: true });

    window.addEventListener("resize", update);

    update();
}




// =================================
// GUEST INVITATION PAGE CONNECTION
// =================================

function loadGuestInvitation() {
    const guestCard = document.getElementById("guestInvitationCard");
    const originalCard = document.getElementById("invitationCard");
    const guestNames = document.getElementById("guestCoupleNames");

    if (!guestCard || !originalCard) return;

    // Copy the couple's current invitation pages

// Copy selected wedding theme
guestCard.dataset.theme = originalCard.dataset.theme;

// Apply selected template to envelope
const guestEnvelope = document.getElementById("guestEnvelope");

if (guestEnvelope) {
    guestEnvelope.dataset.theme = originalCard.dataset.theme;
    applyGuestEnvelopeTheme();
}


// RESTORE PERSONALIZED ENVELOPE SEAL FOR GUESTS


let guestContent = {};

if (window.publicGuestInvitation) {

    guestContent = window.publicGuestInvitation.content || {};

} else {

    try {
        const localDraft = localStorage.getItem(DRAFT_STORAGE_KEY);

        if (localDraft) {
            const parsedDraft = JSON.parse(localDraft);

            if (parsedDraft && parsedDraft.formData) {
                guestContent = parsedDraft;
            }
        } else {
            guestContent = window.currentInvitationContent || {};
        }

    } catch (error) {
        console.error("Unable to read local invitation draft:", error);
        guestContent = window.currentInvitationContent || {};
    }
}


sealLogoData = guestContent.sealLogo || "";

savedSealStyle =
    guestContent.formData?.sealStyle?.value || "initials";

if (sealStyle) {
    sealStyle.value = savedSealStyle;
}

updateEnvelopeSeal();
if (guestEnvelope) {
    guestEnvelope.style.visibility = "visible";
}



// =================================
// LOAD GUEST BACKGROUND MUSIC
// =================================

window.publicGuestMusicUrl =
    guestContent.music?.url || null;

window.invitationMusicData = guestContent.music || null;

setupGuestMusic();

// GET INDIVIDUAL PAGE DESIGNS FROM SAVED INVITATION
const guestPageDesigns = guestContent.pageDesigns || {};



const themeProperties = [
    "--theme-bg",
    "--theme-heading",
    "--theme-text",
    "--theme-accent",
    "--theme-border"
];

const originalStyles = getComputedStyle(originalCard);

themeProperties.forEach(function(property) {
    guestCard.style.setProperty(
        property,
        originalStyles.getPropertyValue(property).trim()
    );
});

// Copy all custom text colors
const customColorVariables = [
    "--custom-name-color",
    "--custom-heading-color",
    "--custom-body-color",
    "--custom-accent-color",
    "--custom-section-card-heading",
    "--custom-section-card-body"
];

customColorVariables.forEach(function(variable) {
    const value = originalStyles.getPropertyValue(variable).trim();

    if (value) {
        guestCard.style.setProperty(variable, value);
    }
});


    guestCard.innerHTML = "";

    const visiblePages = getVisibleInvitationPages();

    visiblePages.forEach(function (item) {
        const originalPage = document.getElementById(item.page);

        if (originalPage) {
            
const guestPage = originalPage.cloneNode(true);

// Preserve the original page ID for matching its saved design
const originalPageId = item.page;

guestPage.removeAttribute("id");
guestPage.classList.remove("active");
guestPage.classList.add("guest-invitation-page");

// Preserve original page identity as a CSS class
guestPage.classList.add(originalPageId);

// COPY ACTUAL LIVE PREVIEW PAGE DESIGN
const computedPage = getComputedStyle(originalPage);

guestPage.style.backgroundColor =
    computedPage.backgroundColor;

guestPage.style.color =
    computedPage.color;

guestPage.style.backgroundImage =
    computedPage.backgroundImage;

guestPage.style.backgroundSize =
    computedPage.backgroundSize;

guestPage.style.backgroundPosition =
    computedPage.backgroundPosition;

guestCard.appendChild(guestPage);

        }
    });
    



// =================================
// CHECK GUEST RSVP DEADLINE
// =================================

const guestRsvpDeadline =
    guestContent.formData?.rsvpDeadlineInput?.value || "";

const guestRsvpForm =
    guestCard.querySelector("#guestRsvpForm");

if (guestRsvpForm && guestRsvpDeadline) {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlineDate =
        new Date(guestRsvpDeadline + "T00:00:00");

    deadlineDate.setHours(0, 0, 0, 0);

    if (today > deadlineDate) {

        const closedMessage = document.createElement("div");

        closedMessage.className = "rsvp-closed-message";

        closedMessage.innerHTML = `
            <h2>RSVP Closed ♡</h2>
            <h3>We're No Longer Accepting Responses</h3>
            <p>
                The RSVP deadline has passed.
                Thank you for your love and understanding.
                We look forward to celebrating with you!
            </p>
        `;

        guestRsvpForm.replaceWith(closedMessage);
    }
}

    




// =================================
// RESTORE LOVE STORY PHOTOS FOR GUESTS
// =================================

const guestStoryPhotos = Array.isArray(guestContent.storyPhotos)
    ? guestContent.storyPhotos
    : [];

guestStoryPhotos.forEach(function(url, index) {

    const photo = guestCard.querySelector(
        "#previewStoryPhoto" + (index + 1)
    );

    if (!photo) return;

    const photoCard = photo.closest(".story-photo-card");

    if (
        typeof url === "string" &&
        (url.startsWith("https://") || url.startsWith("data:image/"))
    ) {

        photo.src = url;
photo.loading = "lazy";
photo.decoding = "async";
photo.style.display = "block";

        if (photoCard) {
            photoCard.style.display = "block";
        }

    } else {

        photo.removeAttribute("src");
        photo.style.display = "none";

        if (photoCard) {
            photoCard.style.display = "none";
        }

    }

});



// =================================
// APPLY GUEST LOCATION SETUP
// =================================

const guestLocationSection =
    guestCard.querySelector("#mapSection");

if (guestLocationSection) {

    const ceremonyCard =
        guestLocationSection.querySelector(".ceremony-venue");

    const receptionCard =
        guestLocationSection.querySelector(".reception-venue");

    const ceremonyLabel =
        ceremonyCard?.querySelector(".venue-label");

    if (guestContent.locationSetup === "one") {

        // Show only one celebration venue
        if (receptionCard) {
            receptionCard.style.display = "none";
        }

        // Update the ceremony label
        if (ceremonyLabel) {
            ceremonyLabel.textContent = "THE CELEBRATION";
        }

    } else {

        // Keep both venue cards visible
        if (receptionCard) {
            receptionCard.style.display = "";
        }

        if (ceremonyLabel) {
            ceremonyLabel.textContent = "THE CEREMONY";
        }
    }
}



// RENDER SAVED DRESS CODE COLORS FOR GUESTS
renderGuestDressCodeColors(guestCard, guestContent);

    // Show the couple's actual names
    if (guestNames) {
        const names = document.getElementById("previewNames");

        if (names) {
            guestNames.textContent = names.textContent;
        }
    }

setupGuestGalleryCarousel();
    showGuestInvitationPage(0);
}


function renderGuestDressCodeColors(guestCard, guestContent) {

    if (!guestCard) return;
    
    let selectedGuestDressCodeColor = null;
    
    
// CLOSE OUTFIT IMAGE WHEN CLICKING OUTSIDE
if (guestCard._dressCodeOutsideHandler) {
    document.removeEventListener(
        "click",
        guestCard._dressCodeOutsideHandler
    );
}

guestCard._dressCodeOutsideHandler = function(event) {

    const clickedColor = event.target.closest(".dress-color");

    const clickedImage = event.target.closest(
        "#previewDressCodeImage"
    );

    // Keep image visible when clicking a color or the image itself
    if (clickedColor || clickedImage) {
        return;
    }

    if (guestImageDisplay) {
        guestImageDisplay.innerHTML = "";
    }

    selectedGuestDressCodeColor = null;

};

document.addEventListener(
    "click",
    guestCard._dressCodeOutsideHandler
);


    const guestColorsContainer =
        guestCard.querySelector("#previewDressCodeColors");

    const guestImageDisplay =
        guestCard.querySelector("#previewDressCodeImage");

    if (!guestColorsContainer) return;

    guestColorsContainer.innerHTML = "";

    if (guestImageDisplay) {
        guestImageDisplay.innerHTML = "";
    }

    const colors = Array.isArray(guestContent.dressCodeColors)
        ? guestContent.dressCodeColors
        : [];

    colors.forEach(function(item, index) {

        const swatch = document.createElement("button");

        swatch.type = "button";
        swatch.className = "dress-color";
        swatch.style.backgroundColor = item.color || "#D8C3A5";
        swatch.title = item.name || `Color ${index + 1}`;
        swatch.setAttribute(
            "aria-label",
            item.name || `Color ${index + 1}`
        );

        
function displayGuestColorImage() {

    if (!guestImageDisplay) return;

    guestImageDisplay.innerHTML = "";

    const title = document.createElement("h4");
    title.textContent = item.name || "Outfit Inspiration";

    guestImageDisplay.appendChild(title);

    if (item.image) {

        const image = document.createElement("img");

        image.src = item.image;
        image.alt = `${item.name || "Color"} outfit inspiration`;

        guestImageDisplay.appendChild(image);

    } else {

        const message = document.createElement("p");
        message.textContent = "No outfit inspiration image available.";

        guestImageDisplay.appendChild(message);

    }
}


const supportsHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
).matches;

// DESKTOP ONLY: Show image on hover
if (supportsHover) {

    swatch.addEventListener("mouseenter", function() {

        selectedGuestDressCodeColor = item;
        displayGuestColorImage();

    });

}

// MOBILE AND DESKTOP CLICK: Toggle image
swatch.addEventListener("click", function() {

    if (selectedGuestDressCodeColor === item) {

        guestImageDisplay.innerHTML = "";
        selectedGuestDressCodeColor = null;

    } else {

        selectedGuestDressCodeColor = item;
        displayGuestColorImage();

    }

});



        guestColorsContainer.appendChild(swatch);

    });

}




// Guest-only page navigation
let guestCurrentPageIndex = 0;

function showGuestInvitationPage(index) {
const pages = document.querySelectorAll(
"#guestInvitationCard .guest-invitation-page"
);

if (pages.length === 0) return;  

guestCurrentPageIndex = Math.max(  
    0,  
    Math.min(index, pages.length - 1)  
);  

pages.forEach(function (page, i) {  
    page.classList.toggle(  
        "active",  
        i === guestCurrentPageIndex  
    );  
});  

document.getElementById("guestPageIndicator").textContent =  
    "Page " + (guestCurrentPageIndex + 1) +  
    " of " + pages.length;  

document.getElementById("guestPrevPageBtn").disabled =  
    guestCurrentPageIndex === 0;  

document.getElementById("guestNextPageBtn").disabled =  
    guestCurrentPageIndex === pages.length - 1;

}

document.getElementById("guestPrevPageBtn").addEventListener(
"click",
function () {
showGuestInvitationPage(guestCurrentPageIndex - 1);
}
);

document.getElementById("guestNextPageBtn").addEventListener(
"click",
function () {
showGuestInvitationPage(guestCurrentPageIndex + 1);
}
);



// =================================
// OPEN GUEST INVITATION
// =================================


const guestEnvelope = document.getElementById("guestEnvelope");
const guestInvitationContent = document.getElementById("guestInvitationContent");

function openGuestInvitation() {
    if (!guestEnvelope || !guestInvitationContent) return;

    if (!window.publicGuestInvitation) {
    loadGuestInvitation();
}



    guestEnvelope.classList.add("flap-open");

    setTimeout(function () {
        guestEnvelope.classList.add("paper-rise");
    }, 850);

    setTimeout(function () {
        guestEnvelope.style.display = "none";
guestInvitationContent.style.display = "block";

if (
    (window.publicGuestMusicUrl || window.invitationMusicData?.url) &&
    guestMusicControl
) {
    guestMusicControl.style.display = "block";
}



        requestAnimationFrame(function () {
            guestInvitationContent.classList.add("show-invitation");
        });
    }, 1500);
}

// =================================
// GUEST BACKGROUND MUSIC PLAYER
// =================================

const guestMusic =
    document.getElementById("guestBackgroundMusic");

const guestMusicControl =
    document.getElementById("guestMusicControl");

const guestMusicToggle =
    document.getElementById("guestMusicToggle");


function setupGuestMusic() {

    if (!guestMusic || !guestMusicControl) return;

    const musicUrl =
        window.publicGuestMusicUrl ||
        window.invitationMusicData?.url;

    if (!musicUrl) {
        guestMusicControl.style.display = "none";
        return;
    }

    guestMusic.src = musicUrl;
    guestMusic.load();

    // Move music control outside hidden invitation content
    document.body.appendChild(guestMusicControl);

    // Show music control before opening the envelope
    guestMusicControl.style.display = "block";

    // Attempt autoplay when invitation loads
    playGuestMusic();
}

// AUTOPLAY FALLBACK
document.addEventListener("click", function startMusicOnFirstInteraction() {

    if (!guestMusic || !guestMusic.src) return;

    if (guestMusic.paused) {
        playGuestMusic();
    }

}, { once: true });


function playGuestMusic() {

    if (!guestMusic || !guestMusic.src) return;

    guestMusic.play()
        .then(function () {
            if (guestMusicToggle) {
                guestMusicToggle.textContent = "Ⅱ";
                guestMusicToggle.setAttribute(
                    "aria-label",
                    "Pause background music"
                );
            }
        })
        .catch(function (error) {
            console.log("Music autoplay was blocked:", error);

            if (guestMusicToggle) {
                guestMusicToggle.textContent = "♫";
                guestMusicToggle.setAttribute(
                    "aria-label",
                    "Play background music"
                );
            }
        });
}

if (guestMusicToggle) {

    guestMusicToggle.addEventListener("click", function () {

        if (!guestMusic) return;

        if (guestMusic.paused) {
            playGuestMusic();
        } else {
            guestMusic.pause();
        }

    });

}

if (guestMusic) {

    guestMusic.addEventListener("pause", function () {
        if (guestMusicToggle) {
            guestMusicToggle.classList.remove("playing");
            guestMusicToggle.textContent = "♫";
            guestMusicToggle.setAttribute(
                "aria-label",
                "Play background music"
            );
        }
    });

    guestMusic.addEventListener("play", function () {
        if (guestMusicToggle) {
            guestMusicToggle.classList.add("playing");
            guestMusicToggle.textContent = "Ⅱ";
            guestMusicToggle.setAttribute(
                "aria-label",
                "Pause background music"
            );
        }
    });

}



// ENVELOPE SEAL CUSTOMIZATION
const sealStyle = document.getElementById("sealStyle");
const sealLogoUpload = document.getElementById("sealLogoUpload");
const sealUploadContainer = document.getElementById("sealUploadContainer");
const removeSealLogo = document.getElementById("removeSealLogo");

// SEAL BACKGROUND CUSTOMIZATION
const sealBackgroundStyle = document.getElementById("sealBackgroundStyle");
const customSealColor = document.getElementById("customSealColor");
const customSealColorContainer = document.getElementById("customSealColorContainer");

let sealLogoData = "";
let savedSealStyle = "initials";


// SHOW OR HIDE LOGO UPLOAD
if (sealStyle && sealUploadContainer) {
    sealStyle.addEventListener("change", function () {
        savedSealStyle = sealStyle.value;
        sealUploadContainer.style.display =
            sealStyle.value === "image" ? "block" : "none";

        updateEnvelopeSeal();
    });
}


// HANDLE LOGO UPLOAD - SUPABASE STORAGE

if (sealLogoUpload) {

    sealLogoUpload.addEventListener("change", async function () {

        const file = sealLogoUpload.files[0];

        if (!file) return;

        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            alert("Please upload a PNG, JPG, or WebP image.");
            sealLogoUpload.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Please upload an image smaller than 2MB.");
            sealLogoUpload.value = "";
            return;
        }

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading a logo.");
            sealLogoUpload.value = "";
            return;
        }

        try {

            sealLogoUpload.disabled = true;

            const extension =
                file.type === "image/png" ? "png" :
                file.type === "image/webp" ? "webp" : "jpg";

            const filePath =
                window.currentCouple.id +
                "/seal-logos/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
                .upload(filePath, file, {
                    cacheControl: "31536000",
                    upsert: false,
                    contentType: file.type
                });

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            sealLogoData = publicData.publicUrl;

            updateEnvelopeSeal();

            alert("Envelope seal logo uploaded successfully!");

        } catch (error) {

            console.error("Seal logo upload error:", error);
            alert("Unable to upload seal logo. Please try again.");

        } finally {

            sealLogoUpload.disabled = false;

        }

    });

}


// REMOVE UPLOADED LOGO
if (removeSealLogo) {
    removeSealLogo.addEventListener("click", function () {
        sealLogoData = "";

        if (sealLogoUpload) {
            sealLogoUpload.value = "";
        }

        if (sealStyle) {
            sealStyle.value = "initials";
        }

        if (sealUploadContainer) {
            sealUploadContainer.style.display = "none";
        }

        updateEnvelopeSeal();
    });
}

// SHOW OR HIDE CUSTOM SEAL COLOR PICKER
if (sealBackgroundStyle && customSealColorContainer) {
    sealBackgroundStyle.addEventListener("change", function () {
        customSealColorContainer.style.display =
            sealBackgroundStyle.value === "custom" ? "block" : "none";

        updateEnvelopeSeal();
    });
}

// UPDATE SEAL WHEN CUSTOM COLOR CHANGES
if (customSealColor) {
    customSealColor.addEventListener("input", function () {
        updateEnvelopeSeal();
    });
}

// UPDATE ENVELOPE SEAL

function updateEnvelopeSeal() {
    const logo = document.getElementById("envelopeSealLogo");
    const initials = document.getElementById("envelopeInitials");
    const seal = document.querySelector("#guestEnvelope .envelope-seal");

    if (!logo || !initials) return;

    // LOGO OR INITIALS
    const currentStyle = sealStyle ?
        sealStyle.value :
        savedSealStyle;

    if (currentStyle === "image" && sealLogoData) {
        logo.src = sealLogoData;
        logo.style.display = "block";
        initials.style.display = "none";
    } else {
        logo.src = "";
        logo.style.display = "none";
        initials.style.display = "block";
    }

    // SEAL BACKGROUND COLOR
    if (seal) {
        const backgroundStyle = sealBackgroundStyle ?
            sealBackgroundStyle.value :
            "original";

        // Reset previous custom styling
        seal.style.removeProperty("background");
        seal.style.removeProperty("color");

        if (backgroundStyle === "gold") {
            seal.style.background =
                "linear-gradient(145deg, #f4d98a, #b88a36)";
            seal.style.color = "#5b3b22";

        } else if (backgroundStyle === "ivory") {
            seal.style.background =
                "linear-gradient(145deg, #fffdf4, #e9dfc8)";
            seal.style.color = "#5b3b22";

        } else if (backgroundStyle === "custom" && customSealColor) {
            seal.style.background = customSealColor.value;
            seal.style.color = "#ffffff";
        }
    }
}

const envelopeArt = document.querySelector(".envelope-art");

if (envelopeArt) {
    envelopeArt.addEventListener("click", openGuestInvitation);

    envelopeArt.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openGuestInvitation();
        }
    });
}



// =================================
// SWITCH BETWEEN BUILDER AND GUEST VIEW
// =================================

const previewGuestViewBtn = document.getElementById("previewGuestViewBtn");
const backToBuilderBtn = document.getElementById("backToBuilderBtn");

if (previewGuestViewBtn) {
    previewGuestViewBtn.addEventListener("click", function () {

        // Copy the latest customized invitation
        loadGuestInvitation();

        // Reset the envelope for a fresh preview
        guestEnvelope.style.display = "flex";
        guestEnvelope.classList.remove("opening");
        guestInvitationContent.style.display = "none";

        // Switch to Guest View
        document.getElementById("invitationPreview").style.display = "none";
        guestView.style.display = "block";

        guestView.scrollIntoView({
    behavior: "smooth",
    block: "start"
});
    });
}

if (backToBuilderBtn) {
    backToBuilderBtn.addEventListener("click", function () {

        // Return to Couple Builder
        guestView.style.display = "none";
        document.getElementById("invitationPreview").style.display = "block";

        window.scrollTo({
    top: 0,
    behavior: "smooth"
});
    });
}


// LOVE STORY THREE PHOTO UPLOAD - SUPABASE STORAGE

function setupStoryPhoto(inputId, previewId) {

    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    if (!input || !preview) return;

    input.addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image.");
            this.value = "";
            return;
        }

        if (file.size > 15 * 1024 * 1024) {
    alert("Please choose an image smaller than 15MB.");
    this.value = "";
    return;
}

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading photos.");
            this.value = "";
            return;
        }

        try {

            input.disabled = true;

            const extension = file.name.split(".").pop().toLowerCase();

            const filePath =
                window.currentCouple.id +
                "/story-photos/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
                .upload(filePath, file, {
                    cacheControl: "31536000",
                    upsert: false,
                    contentType: file.type
                });

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            preview.src = publicData.publicUrl;
            preview.dataset.storagePath = data.path;
            preview.style.display = "block";

            const card = preview.closest(".story-photo-card");

            if (card) {
                card.style.display = "block";
            }

            alert("Love Story photo uploaded successfully!");

        } catch (error) {

            console.error("Love Story photo upload error:", error);
            alert("Unable to upload photo. Please try again.");

        } finally {

            input.disabled = false;

        }

    });
}

setupStoryPhoto("storyPhoto1", "previewStoryPhoto1");
setupStoryPhoto("storyPhoto2", "previewStoryPhoto2");
setupStoryPhoto("storyPhoto3", "previewStoryPhoto3");


// LOVE STORY CAPTION CUSTOMIZATION

function updateStoryCaption(inputId, previewId) {

    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    if (!input || !preview) return;

    input.addEventListener("input", function () {
        preview.textContent = this.value;
    });
}

// PHOTO 1
updateStoryCaption("storyCaption1", "previewStoryCaption1");
updateStoryCaption("storyChapter1", "previewStoryChapter1");

// PHOTO 2
updateStoryCaption("storyCaption2", "previewStoryCaption2");
updateStoryCaption("storyChapter2", "previewStoryChapter2");

// PHOTO 3
updateStoryCaption("storyCaption3", "previewStoryCaption3");
updateStoryCaption("storyChapter3", "previewStoryChapter3");


// SHOW OR HIDE ALL PHOTO CAPTIONS

const storyCaptionsToggle = document.getElementById("storyCaptionsToggle");

if (storyCaptionsToggle) {

    storyCaptionsToggle.addEventListener("change", function () {

        const captions = document.querySelectorAll(
            "#invitationCard .story-photo-caption"
        );

        captions.forEach(function (caption) {
            caption.style.display = storyCaptionsToggle.checked ? "block" : "none";
        });

    });

}

// OPTIONAL WRITTEN LOVE STORY

const writtenStoryToggle = document.getElementById("writtenStoryToggle");
const previewStoryText = document.getElementById("previewStory");

if (writtenStoryToggle && previewStoryText) {

    function updateWrittenStoryVisibility() {
        previewStoryText.style.display =
            writtenStoryToggle.checked ? "block" : "none";
    }

    writtenStoryToggle.addEventListener("change", updateWrittenStoryVisibility);

    updateWrittenStoryVisibility();
}


// ENTOURAGE BACKGROUND PHOTO - SUPABASE STORAGE

const entourageBackgroundInput = document.getElementById("entourageBackgroundInput");
const entourageSection = document.getElementById("entourageSection");

if (entourageBackgroundInput && entourageSection) {

    entourageBackgroundInput.addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            alert("Please select a PNG, JPG, or WebP image.");
            this.value = "";
            return;
        }

        if (file.size > 15 * 1024 * 1024) {
    alert("Please choose an image smaller than 15MB.");
    this.value = "";
    return;
}

        if (!window.currentCouple || !window.currentCouple.id) {
            alert("Please log in before uploading an image.");
            this.value = "";
            return;
        }

        try {

            entourageBackgroundInput.disabled = true;

            const extension =
                file.type === "image/png" ? "png" :
                file.type === "image/webp" ? "webp" : "jpg";

            const filePath =
                window.currentCouple.id +
                "/entourage-backgrounds/" +
                Date.now() + "-" +
                Math.random().toString(36).slice(2, 10) +
                "." + extension;

            const { data, error } = await supabaseClient
                .storage
                .from("invitation-assets")
                .upload(filePath, file, {
                    cacheControl: "31536000",
                    upsert: false,
                    contentType: file.type
                });

            if (error) throw error;

            const { data: publicData } = supabaseClient
                .storage
                .from("invitation-assets")
                .getPublicUrl(data.path);

            const imageUrl = publicData.publicUrl;

            entourageSection.style.setProperty(
                "--entourage-bg-image",
                `url("${imageUrl}")`
            );

            entourageSection.dataset.storagePath = data.path;
            entourageSection.dataset.backgroundImage = imageUrl;

            alert("Entourage background uploaded successfully!");

        } catch (error) {

            console.error("Entourage background upload error:", error);
            alert("Unable to upload background image. Please try again.");

        } finally {

            entourageBackgroundInput.disabled = false;

        }

    });
}




document.getElementById("dashboardEditBtn").addEventListener("click", function () {

    // Make sure the couple is logged in
    if (!window.currentCouple || !window.currentInvitation) {
        alert("Please log in to your couple account first.");
        return;
    }

    // Keep the current couple's invitation available to the builder
    window.currentInvitationContent =
        window.currentInvitation.content || {};

    // Hide dashboard
    document.getElementById("coupleDashboard").style.display = "none";

    // Open existing invitation builder
    const editor = document.getElementById("invitationPreview");

    if (!editor) {
        alert("Invitation editor could not be found.");
        document.getElementById("coupleDashboard").style.display = "block";
        return;
    }

    editor.style.display = "block";
loadCoupleInvitationDraft();
    editor.scrollIntoView({
        behavior: "smooth"
    });

});


document.getElementById("dashboardPreviewBtn").addEventListener("click", function () {
    document.getElementById("previewGuestViewBtn").click();
});




/* =================================
   SHARE WEDDING INVITATION
================================= */

const dashboardShareBtn =
    document.getElementById("dashboardShareBtn");

if (dashboardShareBtn) {
    dashboardShareBtn.addEventListener("click", async function () {

        const invitation = window.currentInvitation;

        if (!invitation || invitation.status !== "published") {
            alert("Please publish your invitation before sharing it.");
            return;
        }

        const invitationUrl =
            window.location.origin +
            window.location.pathname +
            "?invite=" +
            encodeURIComponent(invitation.slug);

        const shareData = {
            title: "Wedding Invitation",
            text: "You're invited to celebrate our special day! ♡",
            url: invitationUrl
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(invitationUrl);
                alert("Invitation link copied! You can now share it with your guests. ♡");
            } else {
                window.prompt("Copy your wedding invitation link:", invitationUrl);
            }

        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Share invitation error:", error);
                alert("Unable to share your invitation. Please try again.");
            }
        }
    });
}



document.getElementById("backToHomeBtn").addEventListener("click", function () {
    document.getElementById("coupleLogin").style.display = "none";
    document.getElementById("coupleDashboard").style.display = "none";
    document.getElementById("guestView").style.display = "none";
    document.getElementById("invitationPreview").style.display = "none";

    document.getElementById("home").style.display = "block";
    document.getElementById("templates").style.display = "block";

    document.getElementById("home").scrollIntoView({
        behavior: "smooth"
    });
});


// OWNER LOGIN NAVIGATION

function showOwnerLogin() {
    document.getElementById("home").style.display = "none";
    document.getElementById("templates").style.display = "none";
    document.getElementById("coupleLogin").style.display = "none";
    document.getElementById("coupleDashboard").style.display = "none";
    document.getElementById("guestView").style.display = "none";
    document.getElementById("invitationPreview").style.display = "none";

    document.getElementById("ownerLogin").style.display = "block";

    document.getElementById("ownerLogin").scrollIntoView({
        behavior: "smooth"
    });
}

// BACK TO HOME
document.getElementById("ownerBackToHomeBtn").addEventListener("click", function () {
    document.getElementById("ownerLogin").style.display = "none";
    document.getElementById("home").style.display = "block";
    document.getElementById("templates").style.display = "block";

    document.getElementById("home").scrollIntoView({
        behavior: "smooth"
    });
});

//  OWNER LOGIN 


document.getElementById("ownerLoginBtn").addEventListener("click", async function () {
    const email = document.getElementById("ownerUsername").value.trim();
    const password = document.getElementById("ownerPassword").value;

    if (!email || !password) {
        alert("Please enter your email and password.");
        return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert("Login failed. Please check your email and password.");
        return;
    }

    const { data: adminRecord, error: adminError } =
        await supabaseClient
            .from("platform_admins")
            .select("user_id")
            .eq("user_id", data.user.id)
            .maybeSingle();

    if (adminError || !adminRecord) {
        await supabaseClient.auth.signOut();
        alert("Access denied. Owner Admin authorization required.");
        return;
    }

    document.getElementById("ownerLogin").style.display = "none";
    document.getElementById("ownerAdmin").style.display = "block";
    
    loadAdminCouples();

    document.getElementById("ownerAdmin").scrollIntoView({
        behavior: "smooth"
    });

    alert("Welcome to your Owner Admin Dashboard!");
});


//=======Couple Login ===============//

document.getElementById("coupleLoginBtn").addEventListener("click", async function () {
    const email = document.getElementById("coupleUsername").value.trim();
    const password = document.getElementById("couplePassword").value;

    if (!email || !password) {
        alert("Please enter your email and password.");
        return;
    }

    const button = this;
    button.disabled = true;
    button.textContent = "Signing In...";

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw error;
        }

        const user = data.user;

        // Load the couple's profile
        const { data: couple, error: coupleError } = await supabaseClient
            .from("couples")
            .select("*")
            .eq("owner_user_id", user.id)
            .single();

        if (coupleError || !couple) {
            throw new Error("Couple profile not found.");
        }

        // Load the couple's invitation
        const { data: invitation, error: invitationError } =
            await supabaseClient
                .from("invitations")
                .select("*")
                .eq("couple_id", couple.id)
                .single();

        if (invitationError || !invitation) {
            throw new Error("Invitation not found.");
        }

        // Save logged-in couple information
        window.currentCouple = couple;
        window.currentInvitation = invitation;
        renderCoupleDashboard(couple, invitation);
        updateNavigation()
        
        // Continue with the selected template after login
if (window.pendingInvitationTemplate) {
    const templateToOpen = window.pendingInvitationTemplate;

    window.pendingInvitationTemplate = null;

    chooseTemplate(templateToOpen);
}

// Show Couple Dashboard and hide public pages
showCoupleDashboard();

        alert("Welcome, " + couple.couple_names + "!");

    } catch (error) {
        await supabaseClient.auth.signOut();
        alert(error.message || "Login failed. Please check your credentials.");
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});


function renderCoupleDashboard(couple, invitation) {

    // Couple names
    document.getElementById("dashboardCoupleNames").textContent =
        couple.couple_names || "Your Wedding";

    // Wedding date
    const dateElement = document.getElementById("dashboardWeddingDate");

    if (couple.wedding_date) {
        const parts = couple.wedding_date.split("-");
        const weddingDate = new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        );

        dateElement.textContent = weddingDate.toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );
    } else {
        dateElement.textContent = "Wedding date not set";
    }

    // Invitation status
    const status = invitation.status || "draft";
    const isPublished = status === "published";

    document.getElementById("invitationStatusBadge").textContent =
        status.toUpperCase();

    document.getElementById("invitationStatusText").textContent =
        isPublished ? "Published" : "Not yet published";

    // Published date
    // Your current database does not have a dedicated published_at column.
    const publishedDateElement =
    document.getElementById("invitationPublishedDate");

if (invitation.published_at) {
    publishedDateElement.textContent =
        new Date(invitation.published_at).toLocaleDateString(
            "en-PH",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );
} else {
    publishedDateElement.textContent = "Not yet published";
}

    // Invitation link
const linkElement = document.getElementById("invitationShareLink");
const copyButton = document.getElementById("copyInvitationLinkBtn");

if (isPublished && invitation.slug) {
    
    const invitationUrl =
        window.location.origin +
        "/api/share?invite=" +
        encodeURIComponent(invitation.slug);
    
    linkElement.textContent = invitationUrl;
    copyButton.disabled = false;
    
    copyButton.onclick = async function() {
        try {
            await navigator.clipboard.writeText(invitationUrl);
            alert("Social sharing link copied!");
        } catch (error) {
            alert("Unable to copy automatically. Please copy the link manually.");
        }
    };
    
} else {
    linkElement.textContent =
        "Your social sharing link will appear here after publishing.";
    
    copyButton.disabled = true;
    copyButton.onclick = null;
}
}


// UPDATE COUPLE DASHBOARD DETAILS

function updateDashboardDetails() {
    const name1 = document.getElementById("name1").value.trim();
    const name2 = document.getElementById("name2").value.trim();
    const weddingDate = document.getElementById("weddingDate").value;

    const coupleNames = [name1, name2].filter(Boolean).join(" & ");

    document.getElementById("dashboardCoupleNames").textContent =
        coupleNames || "Your Names Here";

    if (weddingDate) {
        const dateParts = weddingDate.split("-");
        const formattedDate = new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        );

        document.getElementById("dashboardWeddingDate").textContent =
            formattedDate.toLocaleDateString("en-PH", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });
    } else {
        document.getElementById("dashboardWeddingDate").textContent =
            "Wedding date not set";
    }
}

// UPDATE WHEN DETAILS CHANGE

document.getElementById("name1").addEventListener("input", updateDashboardDetails);
document.getElementById("name2").addEventListener("input", updateDashboardDetails);
document.getElementById("weddingDate").addEventListener("change", updateDashboardDetails);

// INITIAL DASHBOARD DETAILS

updateDashboardDetails();

document.getElementById("backToDashboardBtn").addEventListener("click", function () {
    updateDashboardDetails();

    document.getElementById("invitationPreview").style.display = "none";
    document.getElementById("coupleDashboard").style.display = "block";

    document.getElementById("coupleDashboard").scrollIntoView({
        behavior: "smooth"
    });
});



document.getElementById("createCoupleAccountBtn").addEventListener("click", async function () {
    const button = this;

    const coupleNames = document.getElementById("adminCoupleNames").value.trim();
    const email = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;
    const weddingDate = document.getElementById("adminWeddingDate").value;

    const status = document.getElementById("adminAccountStatus");

    if (!coupleNames || !email || !password) {
        status.textContent = "Please complete all required fields.";
        return;
    }

    if (password.length < 12) {
        status.textContent = "Password must be at least 12 characters.";
        return;
    }

    button.disabled = true;
    button.textContent = "Creating Account...";

    status.textContent = "Please wait while we create the couple account.";

    try {
        const { data, error } = await supabaseClient.functions.invoke(
            "create-couple-account",
            {
                body: {
                    couple_names: coupleNames,
                    email: email,
                    password: password,
                    wedding_date: weddingDate || null
                }
            }
        );

        if (error) {
            throw new Error(error.message);
        }

        if (!data || !data.success) {
            throw new Error(data?.error || "Account creation failed.");
        }

        status.textContent = "Success! Couple account created.";
        await loadAdminCouples();

        document.getElementById("adminCoupleNames").value = "";
        document.getElementById("adminUsername").value = "";
        document.getElementById("adminPassword").value = "";
        document.getElementById("adminWeddingDate").value = "";

        alert("Couple account created successfully!");

    } catch (error) {
        status.textContent = "Error: " + error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Create Couple Account";
    }
});


// =================================
// PUBLISH WEDDING INVITATION
// =================================

const publishInvitationBtn =
    document.getElementById("publishInvitationBtn");

publishInvitationBtn.addEventListener("click", async function() {

    if (!window.currentCouple || !window.currentInvitation) {
        alert("Please log in to your couple account first.");
        return;
    }

    const confirmed = confirm(
        "Are you ready to publish your wedding invitation?"
    );

    if (!confirmed) return;

// CHECK BACKGROUND MUSIC
const musicData =
    window.invitationMusicData ||
    window.currentInvitationContent?.music ||
    null;

if (!musicData || !musicData.url) {
    alert("Please upload your background music again before publishing.");
    return;
}

const button = this;

    button.disabled = true;
    button.textContent = "Publishing...";

    draftStatus.textContent = "Saving your latest changes...";

    try {

        // Collect latest builder details
        const formData = {};

        document.querySelectorAll(
            ".builder-panel input, .builder-panel textarea, .builder-panel select"
        ).forEach(function(field) {

            if (!field.id || field.type === "file") return;

            formData[field.id] = {
                value: field.value,
                checked: field.checked
            };

        });

        // Collect uploaded decorations
        const savedDecorations = [];

        invitationCard.querySelectorAll(".user-decoration").forEach(function(image) {

            const page = image.closest(".invitation-page");

            savedDecorations.push({
                id: image.dataset.decorationId || null,
                name: image.alt || "Decoration",
                src: image.src,
                className: image.className,
                style: image.getAttribute("style") || "",
                pageId: page ? page.id : null
            });

        });

// SAVE SHARING PREVIEW IMAGE URL
const shareImageElement =
    document.getElementById("shareImagePreview");

const savedShareImage =
    shareImageElement?.getAttribute("src") ||
    window.currentInvitationContent?.shareImage ||
    "";
        

        // SAVE COUPLE PHOTO URL
        const couplePhotoElement = document.getElementById("previewPhoto");

        const savedCouplePhoto =
            couplePhotoElement?.getAttribute("src") || "";

        // SAVE LOVE STORY PHOTO URLS
        const savedStoryPhotos = [
            document.getElementById("previewStoryPhoto1")?.getAttribute("src") || "",
            document.getElementById("previewStoryPhoto2")?.getAttribute("src") || "",
            document.getElementById("previewStoryPhoto3")?.getAttribute("src") || ""
        ];

        // SAVE ENTOURAGE BACKGROUND URL
        const savedEntourageBackground =
            entourageSection?.dataset.backgroundImage || "";

        // SAVE PHOTO GALLERY
        const savedWeddingGallery = weddingGallery.map(function(photo) {
            return {
                src: photo.src,
                storagePath: photo.storagePath || "",
                date: photo.date || "",
                caption: photo.caption || ""
            };
        });

        // COMPLETE INVITATION DRAFT
        const draft = {
            formData: formData,
            invitationStyle: invitationCard.getAttribute("style"),
            decorations: savedDecorations,
            selectedTemplate: window.selectedInvitationTemplate || "Floral Romance",

pageDesigns: window.invitationPageDesigns || {},

// SAVE LOCATION SETUP
locationSetup: locationSetupInput?.value || "two",

            couplePhoto: savedCouplePhoto,
            shareImage: savedShareImage,
            storyPhotos: savedStoryPhotos,
            entourageBackground: savedEntourageBackground,
            weddingGallery: savedWeddingGallery,

// SAVE DRESS CODE COLORS
dressCodeColors: dressCodeColors.map(function(item) {
    return {
        name: item.name,
        color: item.color,
        image: item.image,
        storagePath: item.storagePath || ""
    };
}),

            sealLogo: sealLogoData,
    
music: musicData
        };



// Save and publish in Supabase
const { error } = await supabaseClient
    .from("invitations")
    .update({
        content: draft,
        status: "published",
        published_at: window.currentInvitation.published_at ||
            new Date().toISOString()
    })
    .eq("id", window.currentInvitation.id);

if (error) throw error;

// Update current invitation data
window.currentInvitationContent = draft;
window.currentInvitation.content = draft;
window.currentInvitation.status = "published";



        // Keep local backup
        localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify(draft)
        );

        // Refresh dashboard information
        if (typeof renderCoupleDashboard === "function") {
            renderCoupleDashboard(
    window.currentCouple,
    window.currentInvitation
);
        }

        draftStatus.textContent =
            "Your wedding invitation is now published! ♡";

        alert("Congratulations! Your invitation has been published.");

    } catch (error) {

        console.error("Publishing error:", error);

        draftStatus.textContent =
            "Unable to publish. Please check your connection and try again.";

    } finally {

        button.disabled = false;
        button.textContent = "Publish Invitation";

    }

});


// =================================
// LOAD PUBLISHED INVITATION FOR GUESTS
// =================================

async function loadPublishedGuestInvitation() {

    const params = new URLSearchParams(window.location.search);
    const invitationSlug = params.get("invite");

    // No invitation slug? Continue normal website behavior.
    if (!invitationSlug) return;

// Activate standalone guest invitation mode
document.body.classList.add("guest-invitation-mode");
// Silent loading - no visible loading message
    try {

        const { data: invitation, error } = await supabaseClient
    .from("invitations")
    .select("id, slug, content")
    .eq("slug", invitationSlug)
    .eq("status", "published")
    .single();

        if (error) throw error;
        

        if (!invitation || !invitation.content) {
            throw new Error("Published invitation not found.");
        }

        // Restore the published invitation data
        const restored = await loadCoupleInvitationDraft(
            invitation.content,
            true
        );

        if (!restored) {
            throw new Error("Unable to load invitation content.");
        }

        window.publicGuestInvitation = invitation;
        

        // Prepare Guest View
        loadGuestInvitation();

        const guestView = document.getElementById("guestView");
        const guestEnvelope = document.getElementById("guestEnvelope");
        const guestContent = document.getElementById("guestInvitationContent");
        const backButton = document.getElementById("backToBuilderBtn");

        // Hide account and editing areas
        [
            "ownerLogin",
            "ownerAdmin",
            "coupleLogin",
            "coupleDashboard",
            "invitationPreview"
        ].forEach(function(id) {
            const element = document.getElementById(id);
            if (element) element.style.display = "none";
        });

        // Show the guest invitation envelope
        if (guestView) guestView.style.display = "block";
        if (guestEnvelope) {
            guestEnvelope.style.display = "flex";
            guestEnvelope.classList.remove("flap-open", "paper-rise");
        }

        if (guestContent) {
            guestContent.style.display = "none";
            guestContent.classList.remove("show-invitation");
        }

        // Guests cannot return to the builder
        if (backButton) backButton.style.display = "none";

        // Set envelope initials from couple names
        const namesElement = document.getElementById("guestCoupleNames");
        const initialsElement = document.getElementById("envelopeInitials");

        if (namesElement && initialsElement) {
            const initials = namesElement.textContent
                .split("&")
                .map(name => name.trim().charAt(0))
                .filter(Boolean);

            if (initials.length > 0) {
                initialsElement.textContent = initials.join(" & ");
            }
        }

        const savedWebsiteTitle =
    invitation.content?.formData?.websiteTitle?.value;

document.title =
    savedWebsiteTitle || "Wedding Invitation";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
        
        const loading = document.getElementById("guestLoadingMessage");

if (loading) {
    loading.remove();
}

    } catch (error) {

        console.error("Guest invitation error:", error);
        const loading = document.getElementById("guestLoadingMessage");

if (loading) {
    loading.remove();
}

        alert(
            "Sorry, this wedding invitation could not be found or is no longer published."
        );
    }
}




// =====================================
// APPLY GUEST ENVELOPE THEME
// =====================================


function applyGuestEnvelopeTheme() {
    const originalCard = document.getElementById("invitationCard");
    const envelope = document.getElementById("guestEnvelope");

    if (!originalCard || !envelope) return;

    const theme = originalCard.dataset.theme || "";
    envelope.dataset.theme = theme;

    if (theme !== "burgundy-gold") return;

    const back = envelope.querySelector(".envelope-back");
    const letter = envelope.querySelector(".envelope-letter");
    const flap = envelope.querySelector(".envelope-flap");
    const front = envelope.querySelector(".envelope-front");
    const seal = envelope.querySelector(".envelope-seal");
    const initials = envelope.querySelector("#envelopeInitials");
    const logo = envelope.querySelector("#envelopeSealLogo");

    // BURGUNDY ENVELOPE BODY
    if (back) {
        back.style.setProperty("background", "#541c2b", "important");
        back.style.setProperty("border", "1px solid #c9a45c", "important");
        back.style.setProperty(
            "box-shadow",
            "0 15px 30px rgba(40, 8, 18, 0.35)",
            "important"
        );
    }

    // IVORY INVITATION PAPER
    if (letter) {
        letter.style.setProperty("background", "#fff9eb", "important");
        letter.style.setProperty("color", "#9a7337", "important");
        letter.style.setProperty("border", "1px solid #d8b56b", "important");
    }

    // CHAMPAGNE GOLD TRIANGULAR FLAP
    if (flap) {
        flap.style.setProperty(
            "background",
            "linear-gradient(160deg, #fff0bd 0%, #e6c779 45%, #bd9145 100%)",
            "important"
        );
        flap.style.setProperty(
            "clip-path",
            "polygon(0 0, 100% 0, 50% 62%)",
            "important"
        );
        flap.style.setProperty(
            "filter",
            "drop-shadow(0 4px 5px rgba(30, 8, 15, 0.3))",
            "important"
        );
    }

    // BURGUNDY FOLDED FRONT
    if (front) {
        front.style.setProperty(
            "background",
            "linear-gradient(145deg, #702b40, #4b1726)",
            "important"
        );
        front.style.setProperty(
            "clip-path",
            "polygon(0 0, 50% 57%, 100% 0, 100% 100%, 0 100%)",
            "important"
        );
        front.style.setProperty(
            "border",
            "1px solid #c9a45c",
            "important"
        );
    }

    // DIMENSIONAL METALLIC GOLD SEAL
    if (seal) {
        seal.style.setProperty(
            "background",
            "radial-gradient(circle at 32% 25%, #fff0bd, #e0bd6d 45%, #ad7d32 85%, #8b6128)",
            "important"
        );
        seal.style.setProperty("border", "3px double #fff0bd", "important");
        seal.style.setProperty("color", "#541c2b", "important");
        seal.style.setProperty(
            "box-shadow",
            "0 0 0 3px #8d652d, 0 0 0 5px rgba(225,191,113,.65), 0 6px 14px rgba(25,5,12,.4), inset 0 2px 5px rgba(255,255,255,.45), inset 0 -4px 7px rgba(80,40,10,.2)",
            "important"
        );
        seal.style.setProperty("width", "68px", "important");
        seal.style.setProperty("height", "68px", "important");
    }

    if (initials) {
        initials.style.setProperty("color", "#541c2b", "important");
        initials.style.setProperty("font-family", "Georgia, serif", "important");
        initials.style.setProperty("font-weight", "bold", "important");
    }

    // KEEP UPLOADED MONOGRAM INSIDE THE GOLD SEAL
    if (logo && logo.style.display !== "none") {
        logo.style.setProperty("object-fit", "contain", "important");
        logo.style.setProperty("z-index", "2", "important");
    }
}


// Automatically check whether this is a guest invitation link
loadPublishedGuestInvitation();


/* =================================
   COUPLE RSVP MANAGEMENT
================================= */

(function () {

    const rsvpButton = document.getElementById("dashboardRsvpBtn");
    const refreshButton = document.getElementById("refreshRsvpBtn");
    const backButton = document.getElementById("backToDashboardFromRsvp");

    const rsvpPanel = document.getElementById("rsvpManagementPanel");
    const dashboardActions = document.querySelector("#coupleDashboard .dashboard-actions");

    async function loadCoupleRsvps() {

        const status = document.getElementById("rsvpManagementStatus");
        const list = document.getElementById("rsvpResponseList");

        if (!window.currentInvitation?.id) {
            status.textContent = "Invitation information not found. Please log in again.";
            return;
        }

        status.textContent = "Loading guest responses...";
        list.textContent = "Loading...";

        try {
            const { data, error } = await supabaseClient
                .from("rsvps")
                .select("guest_name, attending, guest_count, message, created_at")
                .eq("invitation_id", window.currentInvitation.id)
                .order("created_at", { ascending: false });

            if (error) throw error;

            const responses = data || [];

            
// DOWNLOAD ALL RSVP RESPONSES AS CSV
const downloadButton = document.getElementById("downloadRsvpBtn");

if (downloadButton) {
    downloadButton.onclick = function() {

        if (responses.length === 0) {
            alert("There are no guest responses to download yet.");
            return;
        }

        const headers = [
            "Guest Name",
            "RSVP Status",
            "Date Submitted"
        ];

        const rows = responses.map(function(item) {

            const name = item.guest_name || "Guest";

            const attendance = item.attending
                ? "Attending"
                : "Declined";

            const date = item.created_at
                ? new Date(item.created_at).toLocaleDateString("en-PH", {
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                })
                : "";

            return [name, attendance, date];
        });

        function escapeCSV(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }

        const csvContent = [
            headers,
            ...rows
        ].map(function(row) {
            return row.map(escapeCSV).join(",");
        }).join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "Inviteate-Guest-List.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };
}


            const attending = responses.filter(item => item.attending === true);
            const declined = responses.filter(item => item.attending === false);

            document.getElementById("rsvpTotalResponses").textContent =
                responses.length;

            document.getElementById("rsvpAttendingCount").textContent =
                attending.length;

            document.getElementById("rsvpDeclinedCount").textContent =
                declined.length;

            document.getElementById("rsvpTotalGuests").textContent =
                attending.reduce((total, item) => {
                    return total + Number(item.guest_count || 0);
                }, 0);

            

list.innerHTML = "";

if (responses.length === 0) {
    list.textContent = "No guest responses yet. Your responses will appear here.";
    status.textContent = "Your RSVP list is up to date.";
    return;
}

// SEARCH AND FILTER
const searchInput = document.getElementById("rsvpSearchInput");
const statusFilter = document.getElementById("rsvpStatusFilter");

const itemsPerPage = 10;
let currentPage = 1;
let searchTerm = "";
let selectedStatus = "all";

const pagination = document.createElement("div");
pagination.className = "rsvp-pagination";

function getFilteredResponses() {
    return responses.filter(function(item) {

        const name = (item.guest_name || "").toLowerCase();

        const matchesSearch = name.includes(searchTerm);

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "attending" && item.attending === true) ||
            (selectedStatus === "declined" && item.attending === false);

        return matchesSearch && matchesStatus;
    });
}

function renderRsvpPage() {

    list.innerHTML = "";

    const filteredResponses = getFilteredResponses();
    const totalPages = Math.ceil(filteredResponses.length / itemsPerPage);

    if (totalPages === 0) {
        list.textContent = "No matching guest responses found.";
        return;
    }

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * itemsPerPage;

    const pageResponses = filteredResponses.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    pageResponses.forEach(function(item) {

        const card = document.createElement("div");
        card.className = "rsvp-response-card";

        const name = document.createElement("h4");
        name.textContent = item.guest_name || "Guest";

        const attendance = document.createElement("p");
        attendance.textContent = item.attending
            ? "♡ Joyfully accepts"
            : "Regretfully declines";

        card.appendChild(name);
        card.appendChild(attendance);

        if (item.message) {
            const message = document.createElement("p");
            message.textContent = "Message: " + item.message;
            card.appendChild(message);
        }

        if (item.created_at) {
            const date = document.createElement("small");
            date.textContent = new Date(item.created_at)
                .toLocaleDateString("en-PH", {
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                });

            card.appendChild(date);
        }

        list.appendChild(card);
    });

    // PAGINATION
    pagination.innerHTML = "";

    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.textContent = "← Previous";
    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function() {
        if (currentPage > 1) {
            currentPage--;
            renderRsvpPage();
        }
    });

    const pageInfo = document.createElement("span");
    pageInfo.textContent =
        "Page " + currentPage + " of " + totalPages;

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.textContent = "Next →";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", function() {
        if (currentPage < totalPages) {
            currentPage++;
            renderRsvpPage();
        }
    });

    pagination.appendChild(previousButton);
    pagination.appendChild(pageInfo);
    pagination.appendChild(nextButton);

    list.appendChild(pagination);
}

// SEARCH EVENT
if (searchInput) {
    searchInput.oninput = function() {
        searchTerm = this.value.trim().toLowerCase();
        currentPage = 1;
        renderRsvpPage();
    };
}

// STATUS FILTER EVENT
if (statusFilter) {
    statusFilter.onchange = function() {
        selectedStatus = this.value;
        currentPage = 1;
        renderRsvpPage();
    };
}

renderRsvpPage();



            status.textContent = "Your RSVP list is up to date.";

        } catch (error) {
            console.error("Load RSVP error:", error);
            list.textContent = "Unable to load guest responses.";
            status.textContent = error.message || "Something went wrong.";
        }
    }

    if (rsvpButton && rsvpPanel) {
        rsvpButton.addEventListener("click", function () {

            rsvpPanel.style.display = "block";

            if (dashboardActions) {
                dashboardActions.style.display = "none";
            }

            loadCoupleRsvps();

            rsvpPanel.scrollIntoView({
                behavior: "smooth"
            });
        });
    }

    if (refreshButton) {
        refreshButton.addEventListener("click", loadCoupleRsvps);
    }

    if (backButton) {
        backButton.addEventListener("click", function () {

            rsvpPanel.style.display = "none";

            if (dashboardActions) {
                dashboardActions.style.display = "";
            }
        });
    }

})();


/* =================================
   OWNER ADMIN - LOAD COUPLE ACCOUNTS
================================= */

async function loadAdminCouples() {
    const list = document.getElementById("adminCouplesList");
    const status = document.getElementById("adminAccountStatus");

    list.innerHTML = "<p>Loading couple accounts...</p>";

    try {
        const { data, error } = await supabaseClient.functions.invoke(
            "list-couple-accounts",
            { body: {} }
        );

        if (error) throw error;
        if (!data || !data.success) {
            throw new Error(data?.error || "Unable to load accounts.");
        }

        const couples = data.couples || [];

        document.getElementById("totalCouples").textContent =
            couples.length;

document.getElementById("activeCouples").textContent =
    couples.filter(c => c.is_active === true).length;

        document.getElementById("totalInvitations").textContent =
            couples.filter(c => c.invitation_status !== "not created").length;

        list.innerHTML = "";

        if (couples.length === 0) {
            list.innerHTML =
                '<p class="admin-empty-message">No couple accounts created yet.</p>';
            return;
        }

        couples.forEach(function(couple) {
            const card = document.createElement("div");
            card.className = "admin-couple-card";

            const name = document.createElement("h4");
            name.textContent = couple.couple_names;

            const email = document.createElement("p");
            email.textContent = "Email: " + couple.email;

            const weddingDate = document.createElement("p");
            weddingDate.textContent = "Wedding Date: " +
                (couple.wedding_date
                    ? new Date(couple.wedding_date + "T00:00:00")
                        .toLocaleDateString("en-PH", {
                            month: "long",
                            day: "numeric",
                            year: "numeric"
                        })
                    : "Not set");

            const invitationStatus = document.createElement("p");
            invitationStatus.textContent = "Invitation: " +
                couple.invitation_status;

            const accountStatus = document.createElement("p");
accountStatus.className = "admin-account-status";
accountStatus.textContent = couple.is_active ?
    "Account: Active" :
    "Account: Suspended";

accountStatus.classList.add(
    couple.is_active ? "account-active" : "account-suspended"
);

const accessButton = document.createElement("button");
accessButton.type = "button";
accessButton.className = "admin-access-button";
accessButton.dataset.coupleId = couple.id;
accessButton.dataset.active = String(couple.is_active);

accessButton.textContent = couple.is_active ?
    "Suspend Account" :
    "Reactivate Account";

card.appendChild(name);
card.appendChild(email);
card.appendChild(weddingDate);
card.appendChild(invitationStatus);
card.appendChild(accountStatus);
card.appendChild(accessButton);

list.appendChild(card);
        });

        if (status) {
            status.textContent = "Couple accounts loaded successfully.";
        }

    } catch (error) {
        console.error("Admin couples error:", error);
        list.innerHTML =
            '<p class="admin-empty-message">Unable to load couple accounts.</p>';

        if (status) status.textContent = error.message;
    }
}

/* =================================
   OWNER ADMIN - ACCOUNT ACCESS
================================= */

document.getElementById("adminCouplesList")
    .addEventListener("click", async function(event) {

    const button = event.target.closest(".admin-access-button");

    if (!button) return;

    const coupleId = button.dataset.coupleId;
    const currentlyActive = button.dataset.active === "true";
    const newStatus = !currentlyActive;

    const action = newStatus ? "reactivate" : "suspend";

    if (!confirm(
        `Are you sure you want to ${action} this couple's account?`
    )) return;

    button.disabled = true;
    button.textContent = "Updating...";

    try {
        const { data, error } =
            await supabaseClient.functions.invoke(
                "manage-couple-access",
                {
                    body: {
                        couple_id: coupleId,
                        is_active: newStatus
                    }
                }
            );

        if (error) throw error;

        if (!data || !data.success) {
            throw new Error(data?.error || "Unable to update account.");
        }

        await loadAdminCouples();

        alert(data.message);

    } catch (error) {
        console.error("Account access error:", error);
        alert(error.message || "Unable to update account.");
        await loadAdminCouples();
    }
});

/* =================================
   COUPLE - CHANGE PASSWORD
================================= */

(function () {
    const dashboardActions =
        document.querySelector("#coupleDashboard .dashboard-actions");

    const passwordPanel =
        document.getElementById("changePasswordPanel");

    const openButton =
        document.getElementById("dashboardPasswordBtn");

    const backButton =
        document.getElementById("backToDashboardFromPassword");

    const passwordForm =
        document.getElementById("changePasswordForm");

    if (openButton && passwordPanel) {
        openButton.addEventListener("click", function () {
            dashboardActions.style.display = "none";
            passwordPanel.style.display = "block";
            passwordPanel.scrollIntoView({ behavior: "smooth" });
        });
    }

    if (backButton) {
        backButton.addEventListener("click", function () {
            passwordPanel.style.display = "none";
            dashboardActions.style.display = "";
        });
    }

    if (passwordForm) {
        passwordForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const newPassword =
                document.getElementById("newCouplePassword").value;

            const confirmPassword =
                document.getElementById("confirmCouplePassword").value;

            const status =
                document.getElementById("changePasswordStatus");

            const button =
                document.getElementById("saveCouplePasswordBtn");

            if (newPassword.length < 12) {
                status.textContent =
                    "Password must be at least 12 characters.";
                return;
            }

            if (newPassword !== confirmPassword) {
                status.textContent = "Passwords do not match.";
                return;
            }

            button.disabled = true;
            button.textContent = "Updating Password...";
            status.textContent = "Please wait...";

            try {
                const { error } =
                    await supabaseClient.auth.updateUser({
                        password: newPassword
                    });

                if (error) throw error;

                status.textContent =
                    "Your password has been updated successfully! ♡";

                passwordForm.reset();

            } catch (error) {
                status.textContent =
                    error.message || "Unable to update password.";
            } finally {
                button.disabled = false;
                button.textContent = "Save New Password";
            }
        });
    }
})();

function showHome() {
    
    if (window.currentCouple) {
        showCoupleDashboard();
        return;
    }
    
    showPublicPage();
    document.getElementById("home").style.display = "block";
    document.getElementById("home").scrollIntoView({ behavior: "smooth" });
}

function showTemplates() {
    
    if (window.currentCouple) {
        showCoupleDashboard();
        return;
    }
    
    showPublicPage();
    document.getElementById("templates").style.display = "block";
    document.getElementById("templates").scrollIntoView({ behavior: "smooth" });
}

function showAbout() {
    
    if (window.currentCouple) {
        showCoupleDashboard();
        return;
    }
    
    showPublicPage();
    document.getElementById("about").style.display = "block";
    document.getElementById("about").scrollIntoView({ behavior: "smooth" });
}

function showPublicPage() {
    document.getElementById("coupleLogin").style.display = "none";
    document.getElementById("coupleDashboard").style.display = "none";
    document.getElementById("guestView").style.display = "none";
    document.getElementById("invitationPreview").style.display = "none";

    document.getElementById("home").style.display = "block";
    document.getElementById("templates").style.display = "block";
    document.getElementById("about").style.display = "block";
}

function toggleAccountMenu() {
    const dropdown = document.getElementById("accountDropdown");

    dropdown.style.display =
        dropdown.style.display === "block" ? "none" : "block";
}

// AUTO-CLOSE ACCOUNT DROPDOWN WHEN SCROLLING

window.addEventListener("scroll", function() {

    const dropdown = document.getElementById("accountDropdown");

    if (dropdown) {
        dropdown.style.display = "none";
    }

});

function updateNavigation() {
    const isLoggedIn = !!window.currentCouple;

    document.querySelector(".login-btn").style.display =
        isLoggedIn ? "none" : "inline-block";

    document.getElementById("accountMenu").style.display =
        isLoggedIn ? "block" : "none";

    if (isLoggedIn) {
        const coupleName = window.currentCouple.couple_names || "My Account";

        document.getElementById("accountMenuName").textContent = coupleName;
        document.getElementById("accountDropdownName").textContent =
            coupleName + " Account";
    }

    document.getElementById("accountDropdown").style.display = "none";
}


function updateNavigation() {
    const loginButton = document.querySelector(".login-btn");
    const accountMenu = document.getElementById("accountMenu");
    const accountName = document.getElementById("accountMenuName");
    const dropdownName = document.getElementById("accountDropdownName");
    const dropdown = document.getElementById("accountDropdown");

    const isLoggedIn = !!window.currentCouple;
    
    const publicNavigation =
    document.getElementById("publicNavigation");

if (publicNavigation) {
    publicNavigation.style.display =
        isLoggedIn ? "none" : "flex";
}
    

    if (loginButton) {
        loginButton.style.display = isLoggedIn ? "none" : "inline-block";
    }

    if (accountMenu) {
        accountMenu.style.display = isLoggedIn ? "block" : "none";
    }

    if (isLoggedIn) {
        const coupleName = window.currentCouple.couple_names || "My Account";

        if (accountName) accountName.textContent = coupleName;
        if (dropdownName) dropdownName.textContent = coupleName + " Account";
    }

    if (dropdown) {
        dropdown.style.display = "none";
    }
}


function showCoupleDashboard() {
    document.getElementById("coupleLogin").style.display = "none";
    document.getElementById("home").style.display = "none";
    document.getElementById("templates").style.display = "none";
    document.getElementById("about").style.display = "none";
    document.getElementById("guestView").style.display = "none";
    document.getElementById("invitationPreview").style.display = "none";

    document.getElementById("coupleDashboard").style.display = "block";

    document.getElementById("coupleDashboard").scrollIntoView({
        behavior: "smooth"
    });
}

async function logoutCouple() {
    const confirmLogout = confirm("Are you sure you want to log out?");

    if (!confirmLogout) return;

    await supabaseClient.auth.signOut();

    window.currentCouple = null;
    window.currentInvitation = null;
    window.currentInvitationContent = null;

    updateNavigation();
    showHome();
}


// TEMPLATE PREVIEW CAROUSEL

function changeTemplateSlide(button, direction) {
    const gallery = button.closest(".template-gallery");

    if (!gallery) return;

    const slides = gallery.querySelectorAll(".template-slide");
    const dots = gallery.querySelectorAll(".gallery-dots span");
    const counter = gallery.querySelector(".gallery-counter");

    let currentIndex = Array.from(slides).findIndex(function(slide) {
        return slide.style.display === "flex";
    });

    if (currentIndex === -1) currentIndex = 0;

    let nextIndex = currentIndex + direction;

    if (nextIndex >= slides.length) {
        nextIndex = 0;
    }

    if (nextIndex < 0) {
        nextIndex = slides.length - 1;
    }

    slides.forEach(function(slide, index) {
        slide.style.display = index === nextIndex ? "flex" : "none";
    });

    dots.forEach(function(dot, index) {
        dot.classList.toggle("active", index === nextIndex);
    });

    if (counter) {
        counter.textContent =
            (nextIndex + 1) + " / " + slides.length;
    }
}

document.getElementById("platformAccessBtn").addEventListener("click", function () {

    const ownerLogin = document.getElementById("ownerLogin");

    ownerLogin.style.display = "block";

    ownerLogin.scrollIntoView({
        behavior: "smooth"
    });

});

document.getElementById("ownerLogoutBtn").addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Unable to log out. Please try again.");
        return;
    }

    document.getElementById("ownerAdmin").style.display = "none";
    document.getElementById("ownerLogin").style.display = "none";

    window.currentCouple = null;
    window.currentInvitation = null;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    alert("You have successfully logged out.");

});




// =====================================
// RESTORE EXISTING LOGIN SESSION
// =====================================

async function restoreExistingSession() {

    const { data: { session }, error } =
        await supabaseClient.auth.getSession();

    if (error || !session) {
        return;
    }

    const user = session.user;

    try {

        // FIRST: Check if the user is an Owner Admin
        const { data: adminRecord, error: adminError } =
            await supabaseClient
                .from("platform_admins")
                .select("user_id")
                .eq("user_id", user.id)
                .maybeSingle();

        if (adminError) {
            console.error("Admin session check failed:", adminError);
            return;
        }

        if (adminRecord) {

            document.getElementById("ownerLogin").style.display = "none";
            document.getElementById("ownerAdmin").style.display = "block";

            loadAdminCouples();

            return;
        }

        // SECOND: Check if the user is a Couple
        const { data: couple, error: coupleError } =
            await supabaseClient
                .from("couples")
                .select("*")
                .eq("owner_user_id", user.id)
                .maybeSingle();

        if (coupleError) {
            console.error("Couple session check failed:", coupleError);
            return;
        }

        if (!couple) {
            return;
        }

        // Load the couple's invitation
        const { data: invitation, error: invitationError } =
            await supabaseClient
                .from("invitations")
                .select("*")
                .eq("couple_id", couple.id)
                .maybeSingle();

        if (invitationError || !invitation) {
            console.error("Invitation restoration failed:", invitationError);
            return;
        }

        window.currentCouple = couple;
        window.currentInvitation = invitation;

        renderCoupleDashboard(couple, invitation);
updateNavigation();

// Automatically show Couple Dashboard
showCoupleDashboard();

    } catch (error) {
        console.error("Session restoration error:", error);
    }
}

// Restore session when the page loads
restoreExistingSession();




 

// =====================================
// LOCATION SETUP: ONE OR TWO LOCATIONS
// =====================================

const locationSetupInput =
    document.getElementById("locationSetupInput");

const receptionLocationEditorCard =
    document.getElementById("receptionLocationEditorCard");

function updateLocationSetup() {

    if (!locationSetupInput) return;

    const isSingleLocation =
        locationSetupInput.value === "one";

    // HIDE OR SHOW RECEPTION EDITOR
    if (receptionLocationEditorCard) {
        receptionLocationEditorCard.style.display =
            isSingleLocation ? "none" : "";
    }

    // UPDATE COUPLE BUILDER LIVE PREVIEW
    const invitationCard =
        document.getElementById("invitationCard");

    const locationSection =
        invitationCard?.querySelector("#mapSection");

    if (locationSection) {

        const receptionCard =
            locationSection.querySelector(".reception-venue");

        const ceremonyLabel =
            locationSection.querySelector(
                ".ceremony-venue .venue-label"
            );

        if (receptionCard) {
            receptionCard.style.display =
                isSingleLocation ? "none" : "";
        }

        if (ceremonyLabel) {
            ceremonyLabel.textContent =
                isSingleLocation
                    ? "THE CELEBRATION"
                    : "THE CEREMONY";
        }
    }
}

if (locationSetupInput) {
    locationSetupInput.addEventListener(
        "change",
        updateLocationSetup
    );

    updateLocationSetup();
}
