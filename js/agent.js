// SmartDesk Agent Dashboard Logic

document.addEventListener("DOMContentLoaded", function () {
    const user = requireRole(["agent"]);
    if (!user) return;

    document.querySelectorAll(".js-user-name").forEach(el => {
        el.textContent = user.name;
    });

    const tableBody = document.getElementById("agentTicketsBody");
    if (!tableBody) return;

    const searchInput = document.getElementById("searchTickets");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");

    function renderAgentDashboard() {
        const assignedTickets = getTickets().filter(t => t.assignedAgent === user.email);

        // Update KPI stats dynamically
        document.getElementById("statAssigned").textContent = assignedTickets.length;
        document.getElementById("statOpen").textContent = assignedTickets.filter(t => t.status === "Open").length;
        document.getElementById("statProgress").textContent = assignedTickets.filter(t => t.status === "In Progress").length;
        document.getElementById("statResolved").textContent = assignedTickets.filter(t => t.status === "Resolved").length;

        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const status = statusFilter ? statusFilter.value : "All";
        const priority = priorityFilter ? priorityFilter.value : "All";

        const filtered = assignedTickets.filter(ticket => {
            const matchesStatus = status === "All" || ticket.status === status;
            const matchesPriority = priority === "All" || ticket.priority === priority;
            const matchesSearch = !query
                || String(ticket.id).includes(query)
                || ticket.subject.toLowerCase().includes(query)
                || ticket.customer.toLowerCase().includes(query);
            return matchesStatus && matchesPriority && matchesSearch;
        });

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <i class="bi bi-check2-circle"></i>
                            <p class="fw-semibold mb-1 text-dark">No assigned tickets match</p>
                            <p class="small mb-0">Try changing your search or filters.</p>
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
                    <div class="fw-medium text-dark">${escapeHtml(ticket.customer)}</div>
                    <div class="small text-muted">${escapeHtml(ticket.userEmail)}</div>
                </td>
                <td>
                    <div class="fw-semibold text-dark">${escapeHtml(ticket.subject)}</div>
                    <div class="small text-muted">${escapeHtml(ticket.category)} · ${escapeHtml(ticket.createdAt)}</div>
                </td>
                <td>${getPriorityBadge(ticket.priority)}</td>
                <td>
                    <select class="form-select form-select-sm status-select"
                            data-ticket-id="${ticket.id}"
                            aria-label="Update status for ticket ${ticket.id}">
                        <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                        <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                    </select>
                </td>
                <td class="text-end">
                    <a href="ticket-details.html?id=${ticket.id}" class="btn btn-sm btn-soft">
                        Open <i class="bi bi-arrow-right ms-1"></i>
                    </a>
                </td>
            </tr>
        `).join("");

        tableBody.querySelectorAll(".status-select").forEach(select => {
            select.addEventListener("change", function () {
                const ticketId = Number(select.dataset.ticketId);
                updateTicketStatus(ticketId, select.value);
            });
        });
    }

    function updateTicketStatus(ticketId, newStatus) {
        const tickets = getTickets();
        const ticket = tickets.find(t => Number(t.id) === ticketId);
        if (!ticket) return;

        ticket.status = newStatus;
        saveTickets(tickets);
        showToast(`Ticket #${ticketId} marked as ${newStatus}.`, "success");
        renderAgentDashboard();
    }

    if (searchInput) searchInput.addEventListener("input", renderAgentDashboard);
    if (statusFilter) statusFilter.addEventListener("change", renderAgentDashboard);
    if (priorityFilter) priorityFilter.addEventListener("change", renderAgentDashboard);

    renderAgentDashboard();
});
