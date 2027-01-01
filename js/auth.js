// SmartDesk Authentication (Login & Registration)

document.addEventListener("DOMContentLoaded", function () {

    // ---------- Password Show/Hide Toggle ----------
    document.querySelectorAll("[data-toggle-password]").forEach(btn => {
        btn.addEventListener("click", function () {
            const targetId = btn.getAttribute("data-toggle-password");
            const input = document.getElementById(targetId);
            const icon = btn.querySelector("i");
            if (!input) return;

            const isPassword = input.type === "password";
            input.type = isPassword ? "text" : "password";
            if (icon) {
                icon.className = isPassword ? "bi bi-eye-slash" : "bi bi-eye";
            }
        });
    });

    // ---------- LOGIN ----------
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const rememberCheckbox = document.getElementById("rememberMe");

        // Restore remembered email if saved
        const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
        if (savedEmail && emailInput) {
            emailInput.value = savedEmail;
            if (rememberCheckbox) rememberCheckbox.checked = true;
        }

        // Quick-fill demo accounts
        document.querySelectorAll(".demo-pill").forEach(pill => {
            pill.addEventListener("click", function () {
                emailInput.value = pill.dataset.email || "";
                passwordInput.value = pill.dataset.password || "";
                showFormAlert("authAlert", `Demo credentials filled for ${pill.dataset.label}. Click Login to continue.`, "info");
            });
        });

        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = emailInput.value.trim().toLowerCase();
            const password = passwordInput.value;

            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                showFormAlert("authAlert", "Invalid email or password. Please try again.");
                return;
            }

            if (rememberCheckbox && rememberCheckbox.checked) {
                localStorage.setItem(REMEMBER_EMAIL_KEY, email);
            } else {
                localStorage.removeItem(REMEMBER_EMAIL_KEY);
            }

            setCurrentUser(user);
            window.location.href = getDashboardUrl(user.role);
        });
    }

    // ---------- REGISTRATION ----------
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const role = document.getElementById("role").value;

            if (name.length < 2) {
                showFormAlert("authAlert", "Please enter your full name.");
                return;
            }

            if (password.length < 6) {
                showFormAlert("authAlert", "Password must contain at least 6 characters.");
                return;
            }

            if (password !== confirmPassword) {
                showFormAlert("authAlert", "Passwords do not match.");
                return;
            }

            if (role !== "customer" && role !== "agent") {
                showFormAlert("authAlert", "Please select a valid account type.");
                return;
            }

            const users = getUsers();
            if (users.some(u => u.email === email)) {
                showFormAlert("authAlert", "This email is already registered. Please log in instead.");
                return;
            }

            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                password: password,
                role: role
            };

            users.push(newUser);
            saveUsers(users);

            showFormAlert("authAlert", "Account created successfully! Redirecting to login...", "success");
            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 900);
        });
    }
});
