
# SmartDesk

# SmartDesk — Customer Support Ticketing System

A clean, responsive customer support ticketing system built with **HTML, CSS, JavaScript, and Bootstrap 5**. It includes dedicated dashboards for **Customers**, **Support Agents**, and **Administrators** and deploys directly to **Vercel** with zero configuration.

## Features

- **Landing Page (`index.html`):** Overview of SmartDesk with live ticket statistics read from `localStorage`, feature highlights, workflow steps, and role previews.
- **Authentication (`login.html`, `register.html`):** Account registration, login with inline validation, password show/hide toggle, remembered email, and one-click demo login buttons.
- **Customer Dashboard (`customer-dashboard.html` & `create-ticket.html`):**
  - Dynamic KPI cards (Total, Open, In Progress, Resolved)
  - Search by ID, subject, or category and filter by status
  - Create tickets with category, priority, description counter, and optional attachment filename
- **Agent Dashboard (`agent-dashboard.html`):**
  - View assigned tickets and live counts
  - Filter by status or priority
  - Update ticket status inline without page reload
- **Admin Dashboard (`admin-dashboard.html`):**
  - Overall ticket & customer KPI cards
  - Support team workload summary
  - Search, filter, assign/reassign agents, update statuses, and delete tickets
- **Shared Ticket Details (`ticket-details.html`):**
  - Accessible to Customers, Agents, and Admins based on role permissions
  - Threaded replies with timestamps, attachment info, and inline staff controls

## Tech Stack

- **HTML5**
- **CSS3** (custom styles + CSS variables)
- **JavaScript** (Vanilla JS with `localStorage` for demo persistence)
- **Bootstrap 5.3** & **Bootstrap Icons** (via CDN)
- **Google Fonts** (`Plus Jakarta Sans`)

## Project Structure

```text
SmartDesk/
├── index.html
├── login.html
├── register.html
├── customer-dashboard.html
├── create-ticket.html
├── ticket-details.html
├── agent-dashboard.html
├── admin-dashboard.html
├── css/
│   └── style.css
└── js/
    ├── data.js
    ├── auth.js
    ├── customer.js
    ├── agent.js
    └── admin.js
```

## Demo Accounts

You can log in with the credentials below or use the quick-fill buttons on `login.html`:

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| Customer | Demo Customer | `customer@smartdesk.com` | `customer123` |
| Agent | Rahul Sharma | `agent@smartdesk.com` | `agent123` |
| Agent | Priya Verma | `priya@smartdesk.com` | `agent123` |
| Admin | Admin User | `admin@smartdesk.com` | `admin123` |

