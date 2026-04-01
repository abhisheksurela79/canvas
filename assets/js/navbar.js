function handleResponsiveNavbar() {
    const navbar = document.querySelector(".navbar");
    const navList = navbar.querySelector(".nav-list");
    const hamburgerCheckbox = navbar.querySelector("#hamburger-checkbox");

    hamburgerCheckbox.addEventListener("change", function() {
        // Navbar Open
        if (hamburgerCheckbox.checked) {
            navList.classList.remove("opacity-0", "translate-x-100");
            navList.classList.add("opacity-1", "translate-x-0");
            navbar.classList.replace("bg-secondary", "bg-white");
            setTimeout(() => {
                navList.classList.remove("hidden")
            }, 300);

        // Navbar Close
        } else {
            navList.classList.add("opacity-0", "translate-x-100");
            navList.classList.remove("opacity-1", "translate-x-0");
            navbar.classList.replace("bg-white", "bg-secondary");
            setTimeout(() => {
                navList.classList.add("hidden")
            }, 360);
        }
    });
}

handleResponsiveNavbar();