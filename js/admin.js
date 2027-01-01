// SmartDesk Admin Dashboard Logic

document.addEventListener("DOMContentLoaded", function () {
    const user = requireRole(["admin"]);
    if (!user) return;

    document.querySelectorAll(".js-user-name").forEach(el => {
        el.textContent = user.name;
    });

    const tableBody = document.getElementById("adminTicketsBody");
    const agentOverview = document.getElementById("agentOverview");
    if (!tableBody) return;

    const searchInput = document.getElementById("searchTickets");
    const statusFilter = document.getElementById("statusFilter");
    const priorityFilter = document.getElementById("priorityFilter");

    function renderAgentWorkload(tickets, agents) {
        if (!agentOverview) return;
        agentOverview.innerHTML = agents.map(agent => {
            const count = tickets.filter(t => t.assignedAgent === agent.email && t.status !== "Resolved").length;
            const total = tickets.filter(t => t.assignedAgent === agent.email).length;
            return `
                <div class="col-md-6 col-xl-4">
                    <div class="agent-chip">
                        <div class="d-flex align-items-center gap-2">
                            <span class="avatar-circle">${escapeHtml(getInitials(agent.name))}</span>
                            <div>
                                <div class="fw-semibold text-dark small">${escapeHtml(agent.name)}</div>
                                <div class="text-muted" style="font-size:0.78rem;">${escapeHtml(agent.email)}</div>
                            </div>
                        </div>
                        <div class="text-end">
                            <div class="fw-bold text-primary small">${count} active</div>
                            <div class="text-muted" style="font-size:0.75rem;">${total} total</div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderAdminDashboard() {
        const tickets = getTickets();
        const users = getUsers();
        const agents = users.filter(u => u.role === "agent");
        const customers = users.filter(u => u.role === "customer");

        // Update KPI cards dynamically
        document.getElementById("statTotal").textContent = tickets.length;
        document.getElementById("statOpen").textContent = tickets.filter(t => t.status === "Open").length;
        document.getElementById("statResolved").textContent = tickets.filter(t => t.status === "Resolved").length;
        document.getElementById("statCustomers").textContent = customers.length;

        renderAgentWorkload(tickets, agents);

        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const status = statusFilter ? statusFilter.value : "All";
        const priority = priorityFilter ? priorityFilter.value : "All";

        const filtered = tickets.filter(ticket => {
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
                    <td colspan="7">
                        <div class="empty-state">
                            <i class="bi bi-funnel"></i>
                            <p class="fw-semibold mb-1 text-dark">No tickets match your filters</p>
                            <p class="small mb-0">Clear the search box or select "All" to view every ticket.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(ticket => {
            const agentOptions = agents.map(agent => `
                <option value="${escapeHtml(agent.email)}" ${ticket.assignedAgent === agent.email ? "selected" : ""}>
                    ${escapeHtml(agent.name)}
                </option>
            `).join("");

            return `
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
                                aria-label="Change status for ticket ${ticket.id}">
                            <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                            <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                            <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                        </select>
                    </td>
                    <td>
                        <select class="form-select form-select-sm agent-select"
                                data-ticket-id="${ticket.id}"
                                aria-label="Assign agent for ticket ${ticket.id}">
                            <option value="">Unassigned</option>
                            ${agentOptions}
                        </select>
                    </td>
                    <td class="text-end text-nowrap">
                        <a href="ticket-details.html?id=${ticket.id}" class="btn btn-sm btn-soft me-1" title="View ticket">
                            <i class="bi bi-eye"></i>
                        </a>
                        <button type="button" class="btn btn-sm btn-outline-danger delete-btn"
                                data-ticket-id="${ticket.id}" title="Delete ticket">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

        tableBody.querySelectorAll(".agent-select").forEach(select => {
            select.addEventListener("change", function () {
                const ticketId = Number(select.dataset.ticketId);
                assignAgent(ticketId, select.value);
            });
        });

        tableBody.querySelectorAll(".status-select").forEach(select => {
            select.addEventListener("change", function () {
                const ticketId = Number(select.dataset.ticketId);
                updateStatus(ticketId, select.value);
            });
        });

        tableBody.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                const ticketId = Number(btn.dataset.ticketId);
                deleteTicket(ticketId);
            });
        });
    }

    function assignAgent(ticketId, agentEmail) {
        const tickets = getTickets();
        const ticket = tickets.find(t => Number(t.id) === ticketId);
        if (!ticket) return;

        ticket.assignedAgent = agentEmail;
        saveTickets(tickets);
        const label = agentEmail ? getAgentName(agentEmail) : "Unassigned";
        showToast(`Ticket #${ticketId} assigned to ${label}.`, "success");
        renderAdminDashboard();
    }

    function updateStatus(ticketId, newStatus) {
        const tickets = getTickets();
        const ticket = tickets.find(t => Number(t.id) === ticketId);
        if (!ticket) return;

        ticket.status = newStatus;
        saveTickets(tickets);
        showToast(`Ticket #${ticketId} updated to ${newStatus}.`, "success");
        renderAdminDashboard();
    }

    function deleteTicket(ticketId) {
        if (!confirm(`Delete ticket #${ticketId}? This action cannot be undone.`)) return;
        const remaining = getTickets().filter(t => Number(t.id) !== ticketId);
        saveTickets(remaining);
        showToast(`Ticket #${ticketId} deleted.`, "info");
        renderAdminDashboard();
    }

    if (searchInput) searchInput.addEventListener("input", renderAdminDashboard);
    if (statusFilter) statusFilter.addEventListener("change", renderAdminDashboard);
    if (priorityFilter) priorityFilter.addEventListener("change", renderAdminDashboard);

    renderAdminDashboard();
});
