// SmartDesk Data & Shared Helpers (LocalStorage Backend)

const USER_KEY = "smartdeskUsers";
const TICKET_KEY = "smartdeskTickets";
const CURRENT_USER_KEY = "smartdeskCurrentUser";
const REMEMBER_EMAIL_KEY = "smartdeskRememberEmail";

// ---------- LocalStorage CRUD ----------

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USER_KEY, JSON.stringify(users));
}

function getTickets() {
    try {
        return JSON.parse(localStorage.getItem(TICKET_KEY)) || [];
    } catch {
        return [];
    }
}

function saveTickets(tickets) {
    localStorage.setItem(TICKET_KEY, JSON.stringify(tickets));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    } catch {
        return null;
    }
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "login.html";
}

// Redirect to login if user is not signed in or has wrong role
function requireRole(allowedRoles) {
    const user = getCurrentUser();
    if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
        window.location.href = "login.html";
        return null;
    }
    return user;
}

function getDashboardUrl(role) {
    if (role === "admin") return "admin-dashboard.html";
    if (role === "agent") return "agent-dashboard.html";
    return "customer-dashboard.html";
}

// ---------- Demo Seed Data ----------

function initializeData() {
    const users = getUsers();

    const demoUsers = [
        {
            id: 1,
            name: "Admin User",
            email: "admin@smartdesk.com",
            password: "admin123",
            role: "admin"
        },
        {
            id: 2,
            name: "Rahul Sharma",
            email: "agent@smartdesk.com",
            password: "agent123",
            role: "agent"
        },
        {
            id: 3,
            name: "Priya Verma",
            email: "priya@smartdesk.com",
            password: "agent123",
            role: "agent"
        },
        {
            id: 4,
            name: "Demo Customer",
            email: "customer@smartdesk.com",
            password: "customer123",
            role: "customer"
        }
    ];

    let usersChanged = false;
    demoUsers.forEach(demo => {
        if (!users.some(u => u.email === demo.email)) {
            users.push(demo);
            usersChanged = true;
        }
    });

    if (usersChanged || !localStorage.getItem(USER_KEY)) {
        saveUsers(users);
    }

    if (!localStorage.getItem(TICKET_KEY)) {
        saveTickets([
            {
                id: 101,
                userEmail: "customer@smartdesk.com",
                customer: "Demo Customer",
                subject: "Unable to login after password reset",
                category: "Technical Issue",
                priority: "High",
                description: "I reset my password 10 minutes ago, but the login page still shows an invalid password error on Chrome.",
                status: "Open",
                assignedAgent: "agent@smartdesk.com",
                attachment: "",
                replies: [
                    {
                        sender: "Rahul Sharma",
                        role: "agent",
                        message: "Hi! Please try clearing your browser cache and logging in again. Let me know if the issue persists.",
                        date: "01 Jan 2027, 10:15 AM"
                    }
                ],
                createdAt: "01 Jan 2027"
            },
            {
                id: 102,
                userEmail: "customer@smartdesk.com",
                customer: "Demo Customer",
                subject: "Invoice download shows blank PDF",
                category: "Payment Issue",
                priority: "Medium",
                description: "When I click Download Invoice for my December subscription, the PDF opens completely blank.",
                status: "In Progress",
                assignedAgent: "priya@smartdesk.com",
                attachment: "invoice-dec-2026.pdf",
                replies: [
                    {
                        sender: "Priya Verma",
                        role: "agent",
                        message: "Thanks for reporting this. Our billing team is regenerating your invoice and I will share an update shortly.",
                        date: "31 Dec 2026, 04:40 PM"
                    }
                ],
                createdAt: "31 Dec 2026"
            },
            {
                id: 103,
                userEmail: "customer@smartdesk.com",
                customer: "Demo Customer",
                subject: "Update registered phone number",
                category: "Account Issue",
                priority: "Low",
                description: "I changed my phone number and would like to update it for two-step notifications.",
                status: "Resolved",
                assignedAgent: "agent@smartdesk.com",
                attachment: "",
                replies: [
                    {
                        sender: "Rahul Sharma",
                        role: "agent",
                        message: "Your phone number has been updated successfully after verification. Marking this ticket resolved!",
                        date: "29 Dec 2026, 02:10 PM"
                    }
                ],
                createdAt: "28 Dec 2026"
            },
            {
                id: 104,
                userEmail: "ananya.k@example.com",
                customer: "Ananya Kapoor",
                subject: "API webhook returning 500 error",
                category: "Technical Issue",
                priority: "High",
                description: "Our order status webhook started returning HTTP 500 errors since this morning.",
                status: "Open",
                assignedAgent: "",
                attachment: "",
                replies: [],
                createdAt: "01 Jan 2027"
            }
        ]);
    }
}

// ---------- UI & Formatting Helpers ----------

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
}

function getNextTicketId() {
    const tickets = getTickets();
    if (tickets.length === 0) return 101;
    const maxId = Math.max(...tickets.map(t => Number(t.id) || 100));
    return maxId + 1;
}

function getAgentName(email) {
    if (!email) return "Unassigned";
    const agent = getUsers().find(u => u.email === email);
    return agent ? agent.name : email;
}

function getInitials(name) {
    if (!name) return "?";
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join("");
}

function getPriorityBadge(priority) {
    const safe = escapeHtml(priority);
    if (priority === "High") {
        return `<span class="sd-badge badge-high"><i class="bi bi-flag-fill"></i>${safe}</span>`;
    }
    if (priority === "Medium") {
        return `<span class="sd-badge badge-medium"><i class="bi bi-flag"></i>${safe}</span>`;
    }
    return `<span class="sd-badge badge-low"><i class="bi bi-arrow-down-short"></i>${safe}</span>`;
}

function getStatusBadge(status) {
    const safe = escapeHtml(status);
    if (status === "Resolved") {
        return `<span class="sd-badge badge-resolved"><i class="bi bi-check-circle-fill"></i>${safe}</span>`;
    }
    if (status === "In Progress") {
        return `<span class="sd-badge badge-progress"><i class="bi bi-clock-fill"></i>${safe}</span>`;
    }
    return `<span class="sd-badge badge-open"><i class="bi bi-circle-fill" style="font-size:0.45rem;"></i>${safe}</span>`;
}

// Non-blocking toast notification (replaces browser alert popups)
function showToast(message, type = "info") {
    let container = document.getElementById("sdToastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "sdToastContainer";
        container.className = "sd-toast-container";
        document.body.appendChild(container);
    }

    const icon = type === "success"
        ? "bi-check-circle-fill"
        : type === "error"
            ? "bi-exclamation-circle-fill"
            : "bi-info-circle-fill";

    const toast = document.createElement("div");
    toast.className = `sd-toast ${type}`;
    toast.innerHTML = `<i class="bi ${icon}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.25s ease";
        setTimeout(() => toast.remove(), 250);
    }, 2800);
}

// Inline Bootstrap alert box helper for forms
function showFormAlert(elementId, message, type = "danger") {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.className = `alert alert-${type} py-2 px-3 small mb-3`;
    el.textContent = message;
    el.classList.remove("d-none");
}

// Run seed on load
initializeData();
