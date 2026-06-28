const APPLICATIONS_KEY = "job-tracker-applications";
const THEME_KEY = "job-tracker-theme";

const statusOptions = ["Applied", "Interview Scheduled", "Assessment", "Final Interview", "Offer", "Accepted", "Rejected"];

const trackerView = document.getElementById("tracker-view");
const themeToggle = document.getElementById("theme-toggle");
const openModalBtn = document.getElementById("open-modal-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const applicationModal = document.getElementById("application-modal");
const applicationForm = document.getElementById("application-form");
const searchInput = document.getElementById("search-input");
const filterStatus = document.getElementById("filter-status");
const filterType = document.getElementById("filter-type");
const filterDate = document.getElementById("filter-date");
const tableBody = document.getElementById("applications-table-body");
const totalApplicationsEl = document.getElementById("total-applications");
const appliedCountEl = document.getElementById("applied-count");
const interviewCountEl = document.getElementById("interview-count");
const offerCountEl = document.getElementById("offer-count");
const rejectedCountEl = document.getElementById("rejected-count");

const state = {
  applications: loadApplications()
};

init();

themeToggle.addEventListener("click", toggleTheme);
openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
applicationModal.addEventListener("click", (event) => {
  if (event.target === applicationModal) {
    closeModal();
  }
});
applicationForm.addEventListener("submit", handleApplicationSubmit);
searchInput.addEventListener("input", renderApplications);
filterStatus.addEventListener("change", renderApplications);
filterType.addEventListener("change", renderApplications);
filterDate.addEventListener("change", renderApplications);

document.addEventListener("click", (event) => {
  const target = event.target;
  if (target.matches(".delete-btn")) {
    deleteApplication(target.dataset.id);
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches(".status-select")) {
    updateStatus(target.dataset.id, target.value);
  }
});

function init() {
  document.body.setAttribute("data-theme", "light");
  localStorage.setItem(THEME_KEY, "light");
  themeToggle.textContent = "Light";
  render();
}

function render() {
  trackerView.classList.remove("hidden");
  renderSummary();
  renderApplications();
}

function renderSummary() {
  const total = state.applications.length;
  const applied = state.applications.filter((app) => app.status === "Applied").length;
  const interview = state.applications.filter((app) => ["Interview Scheduled", "Assessment", "Final Interview"].includes(app.status)).length;
  const offer = state.applications.filter((app) => app.status === "Offer").length;
  const rejected = state.applications.filter((app) => app.status === "Rejected").length;

  totalApplicationsEl.textContent = total;
  appliedCountEl.textContent = applied;
  interviewCountEl.textContent = interview;
  offerCountEl.textContent = offer;
  rejectedCountEl.textContent = rejected;
}

function renderApplications() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = filterStatus.value;
  const selectedType = filterType.value;
  const selectedDate = filterDate.value;

  const filtered = state.applications.filter((app) => {
    const matchText = `${app.company} ${app.position}`.toLowerCase().includes(query);
    const matchStatus = selectedStatus === "All" || app.status === selectedStatus;
    const matchType = selectedType === "All" || app.jobType === selectedType;
    const matchDate = !selectedDate || app.dateApplied === selectedDate;
    return matchText && matchStatus && matchType && matchDate;
  });

  if (!filtered.length) {
    tableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No applications match your search.</td></tr>';
    return;
  }

  tableBody.innerHTML = filtered
    .sort((a, b) => new Date(b.dateApplied) - new Date(a.dateApplied))
    .map(
      (app) => `
        <tr>
          <td><strong>${app.company}</strong><br><span>${app.location}</span></td>
          <td>${app.position}<br><span>${app.jobType} • ${app.source}</span></td>
          <td>
            <select class="status-select" data-id="${app.id}">
              ${statusOptions
                .map((status) => `<option value="${status}" ${app.status === status ? "selected" : ""}>${status}</option>`)
                .join("")}
            </select>
          </td>
          <td>${app.dateApplied}</td>
          <td>${app.notes ? app.notes : "—"}</td>
          <td>
            <button class="danger-btn delete-btn" data-id="${app.id}" type="button">Delete</button>
          </td>
        </tr>
      `
    )
    .join("");
}

function openModal() {
  applicationModal.classList.remove("hidden");
  applicationModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  applicationModal.classList.add("hidden");
  applicationModal.setAttribute("aria-hidden", "true");
}

function handleApplicationSubmit(event) {
  event.preventDefault();

  const formData = new FormData(applicationForm);
  const payload = Object.fromEntries(formData.entries());

  if (!payload.company || !payload.position || !payload.location || !payload.dateApplied) {
    return;
  }

  state.applications.unshift({
    id: crypto.randomUUID(),
    company: payload.company.trim(),
    position: payload.position.trim(),
    location: payload.location.trim(),
    salary: payload.salary.trim(),
    dateApplied: payload.dateApplied,
    status: payload.status,
    jobType: payload.jobType,
    source: payload.source,
    notes: payload.notes.trim()
  });

  saveApplications();
  applicationForm.reset();
  document.getElementById("date-applied").value = new Date().toISOString().slice(0, 10);
  closeModal();
  render();
}

function deleteApplication(id) {
  state.applications = state.applications.filter((app) => app.id !== id);
  saveApplications();
  render();
}

function updateStatus(id, status) {
  state.applications = state.applications.map((app) => (app.id === id ? { ...app, status } : app));
  saveApplications();
  renderSummary();
}

function toggleTheme() {
  document.body.setAttribute("data-theme", "light");
  localStorage.setItem(THEME_KEY, "light");
  themeToggle.textContent = "Light";
}

function loadApplications() {
  try {
    return JSON.parse(localStorage.getItem(APPLICATIONS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(state.applications));
}
