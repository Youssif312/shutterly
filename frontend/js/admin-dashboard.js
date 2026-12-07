// Member 5: logic for admin/dashboard.html. Use api.get/post/... from api.js. Validate forms and show errors on the page (no alerts).

// The whole dashboard comes from ONE request: GET /stats
async function loadDashboard() {
  try {
    const stats = await api.get('/stats');

    // 1) The 4 statistics cards
    document.getElementById('stat-photographers').textContent = stats.photographers_count;
    document.getElementById('stat-month').textContent = stats.bookings_this_month;
    document.getElementById('stat-upcoming').textContent = stats.upcoming_sessions;
    document.getElementById('stat-income').textContent = money(stats.income);

    // 2) The table of the latest 5 bookings
    const tbody = document.getElementById('latest-bookings');
    if (stats.latest_bookings.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No bookings yet.</td></tr>';
      return;
    }
    tbody.innerHTML = stats.latest_bookings.map((b) => `
      <tr>
        <td>${escapeHtml(b.booking_number)}</td>
        <td>${escapeHtml(b.customer_name)}<br><span class="customer-phone">${escapeHtml(b.phone)}</span></td>
        <td>${escapeHtml(b.package_name)}</td>
        <td>${escapeHtml(b.session_date)}</td>
        <td>${money(b.total)}</td>
        <td><span class="badge ${escapeHtml(b.status)}">${escapeHtml(b.status)}</span></td>
      </tr>`).join('');
  } catch (e) {
    showMessage(e.message, 'error');
    document.getElementById('latest-bookings').innerHTML =
      '<tr><td colspan="6">Could not load the bookings.</td></tr>';
  }
}

loadDashboard();
