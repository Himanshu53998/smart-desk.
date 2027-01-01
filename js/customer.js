// SmartDesk Customer Features (Dashboard & Create Ticket)

document.addEventListener("DOMContentLoaded", function () {
    const user = requireRole(["customer"]);
    if (!user) return;

    // Show logged-in user's name in navbar/header
    document.querySelectorAll(".js-user-name").forEach(el => {
        el.textContent = user.name;
    });

    // ---------- CREATE TICKET PAGE ----------
    const ticketForm = document.getElementById("createTicketForm");

    if (ticketForm) {
        const descriptionInput = document.getElementById("description");
        const charCount = document.getElementById("descCharCount");
        const attachmentInput = document.getElementById("attachment");
        const fileInfo = document.getElementById("attachmentInfo");

        if (descriptionInput && charCount) {
            descriptionInput.addEventListener("input", function () {
                charCount.textContent = `${descriptionInput.value.length} characters`;
            });
        }

        if (attachmentInput && fileInfo) {
            attachmentInput.addEventListener("change", function () {
                const file = attachmentInput.files[0];
                if (!file) {
                    fileInfo.textContent = "Optional screenshot or PDF (filename saved for demo).";
                    return;
                }
                const sizeKB = Math.max(1, Math.round(file.size / 1024));
                fileInfo.textContent = `Selected: ${file.name} (${sizeKB} KB)`;
            });
        }

        ticketForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const subject = document.getElementById("subject").value.trim();
            const category = document.getElementById("category").value;
            const priority = document.getElementById("priority").value;
            const description = document.getElementById("description").value.trim();
            const file = attachmentInput && attachmentInput.files[0] ? attachmentInput.files[0].name : "";

            if (subject.length < 4) {
                showFormAlert("ticketFormAlert", "Please enter a clear ticket subject (at least 4 characters).");
                return;
            }

            if (!category || !priority) {
                showFormAlert("ticketFormAlert", "Please select both category and priority.");
                return;
            }

            if (description.length < 10) {
                showFormAlert("ticketFormAlert", "Please describe your issue in a little more detail (at least 10 characters).");
                return;
            }

            const tickets = getTickets();
            const newTicket = {
                id: getNextTicketId(),
                userEmail: user.email,
                customer: user.name,
                subject: subject,
                category: category,
                priority: priority,
                description: description,
                status: "Open",
                assignedAgent: "",
                attachment: file,
                replies: [],
                createdAt: new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                })
            };

            tickets.unshift(newTicket);
            saveTickets(tickets);

            showFormAlert("ticketFormAlert", `Ticket #${newTicket.id} created! Redirecting to your dashboard...`, "success");
            setTimeout(() => {
                window.location.href = "customer-dashboard.html";
            }, 800);
        });
    }

    // ---------- CUSTOMER DASHBOARD ----------
    const tableBody = document.getElementById("customerTicketsBody");

    if (tableBody) {
        const searchInput = document.getElementById("searchTickets");
        const statusFilter = document.getElementById("statusFilter");

        function renderCustomerDashboard() {
            const myTickets = getTickets().filter(t => t.userEmail === user.email);

            // Update KPI counts dynamically
            document.getElementById("statTotal").textContent = myTickets.length;
            document.getElementById("statOpen").textContent = myTickets.filter(t => t.status === "Open").length;
            document.getElementById("statProgress").textContent = myTickets.filter(t => t.status === "In Progress").length;
            document.getElementById("statResolved").textContent = myTickets.filter(t => t.status === "Resolved").length;

            const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
            const status = statusFilter ? statusFilter.value : "All";

            const filtered = myTickets.filter(ticket => {
                const matchesStatus = status === "All" || ticket.status === status;
                const matchesSearch = !query
                    || String(ticket.id).includes(query)
                    || ticket.subject.toLowerCase().includes(query)
                    || ticket.category.toLowerCase().includes(query);
                return matchesStatus && matchesSearch;
            });

            if (filtered.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6">
                            <div class="empty-state">
                                <i class="bi bi-inbox"></i>
                                <p class="fw-semibold mb-1 text-dark">No tickets found</p>
                                <p class="small mb-3">Try adjusting your filters or create a new support ticket.</p>
                                <a href="create-ticket.html" class="btn btn-primary btn-sm">
                                    <i class="bi bi-plus-lg me-1"></i>Create Ticket
                                </a>
                            </div>
                        </td>
                    </tr>
                `;
                return;
            }

            tableBody.innerHTML = filtered.map(ticket => `
                <tr>
                    <td><span class="ticket-id">#${ticket.id}</span></td>
                    <td>
                        <div class="fw-semibold text-dark">${escapeHtml(ticket.subject)}</div>
                        <div class="small text-muted">${escapeHtml(ticket.category)}</div>
                    </td>
                    <td>${getPriorityBadge(ticket.priority)}</td>
                    <td>${getStatusBadge(ticket.status)}</td>
                    <td class="text-muted small">${escapeHtml(ticket.createdAt)}</td>
                    <td class="text-end">
                        <a href="ticket-details.html?id=${ticket.id}" class="btn btn-sm btn-soft">
                            View <i class="bi bi-arrow-right ms-1"></i>
                        </a>
                    </td>
                </tr>
            `).join("");
        }

        if (searchInput) searchInput.addEventListener("input", renderCustomerDashboard);
        if (statusFilter) statusFilter.addEventListener("change", renderCustomerDashboard);

        renderCustomerDashboard();
    }
});
