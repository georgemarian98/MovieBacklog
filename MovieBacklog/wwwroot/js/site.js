// Please see documentation at https://docs.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

const userSelectors = document.querySelectorAll(".user-select");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const mobileMenu = document.getElementById("mobileMenu");

if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener("click", function () {
        const isOpen = mobileMenu.classList.toggle("is-open");
        mobileMenuToggle.setAttribute("aria-expanded", isOpen.toString());
        mobileMenuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
}

if (userSelectors.length > 0) {
    $.ajax({
        url: "/Home/CurrentUser",
        method: "GET",
        success: function (result) {
            userSelectors.forEach(function (selector) {
                selector.value = result;
            });
        },
        error: function (xhr, status, error) {
            console.error("Failed to load the current user.", error);
        }
    });

    userSelectors.forEach(function (selector) {
        selector.addEventListener("change", function () {
            changeUser(selector.value);
        });
    });
}

function changeUser(user) {
    $.ajax({
        url: "/Home/Users",
        method: "POST",
        data: { newUser: user },
        success: function (result) {
            console.log("Change user to ", user)
        }
    }).done(function () {
        location.reload();
    });
}

async function importLibrary() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";

    const file = await new Promise((resolve) => {
        input.addEventListener("change", () => {
            resolve(input.files.length > 0 ? input.files[0] : null);
        });

        input.addEventListener("cancel", () => {
            resolve(null);
        });

        document.body.appendChild(input);
        input.click();
    });

    input.remove();

    if (!file) {
        return;
    }

    try {
        const jsonString = await file.text();

        $.ajax({
            url: "/Home/ImportBacklog",
            method: "POST",
            data: { jsonInputString: jsonString },
            success: function (result) {
                alert("Library imported successfully.");
                location.reload();
            },
            error: function (error) {
                console.error("Failed to import library.", error);
                alert("Failed to import library.");
            }
        });
    } catch (error) {
        console.error("Failed to read the selected file.", error);
    }
}

function exportLibrary() {
    $.ajax({
        url: "/Home/ExportBacklog",
        method: "POST",
        success: function (result) {
            const content = typeof result === "string"
                ? result
                : JSON.stringify(result, null, 2);

            const blob = new Blob([content], { type: "application/json" });
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadUrl;
            link.download = "media-backlog.json";
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(downloadUrl);
        },
        error: function (error) {
            console.error("Failed to export library.", error);
        }
    });
}