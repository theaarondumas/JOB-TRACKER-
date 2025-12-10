const STORAGE_KEY = "jobTrackerData_v3";

const STATUSES = [
  "Not Applied",
  "Applied",
  "Interview",
  "Offer",
  "Rejected"
];

const EMPLOYERS = [
  "Cedars-Sinai",
  "Kaiser Permanente",
  "Providence Health",
  "UCLA Health",
  "UCSD Health",
  "Sharp Healthcare",
  "Hoag Hospital",
  "Huntington Hospital",
  "Adventist Health",
  "Dignity Health",
  "Epic Systems",
  "Cerner / Oracle Health",
  "Medline",
  "Cardinal Health",
  "Baxter",
  "Stryker",
  "Abbott",
  "Medtronic",
  "GE Healthcare",
  "BD (Becton Dickinson)",
  "R1 RCM",
  "Accenture Health",
  "Deloitte Healthcare Tech",
  "Optum / UnitedHealth Group",
  "Tebra / AthenaHealth"
];

let jobs = [];
let currentFilter = "All";

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      jobs = JSON.parse(raw);
      return;
    } catch (e) {
      console.error("Error parsing stored data:", e);
    }
  }
  jobs = EMPLOYERS.map(name => ({
    employer: name,
    role: "",
    jobLink: "",
    dateApplied: "",
    followUpDate: "",
    status: "Not Applied",
    notes: ""
  }));
  saveData();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

function createInput(value, onChange, type = "text") {
  const input = document.createElement("input");
  input.type = type;
  input.value = value || "";
  input.addEventListener("change", (e) => {
    onChange(e.target.value);
    saveData();
    renderSummary();
  });
  return input;
}

function createSelect(value, options, onChange) {
  const select = document.createElement("select");
  options.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    option.textContent = opt;
    select.appendChild(option);
  });
  select.value = value || options[0];
  select.addEventListener("change", (e) => {
    onChange(e.target.value);
    saveData();
    renderSummary();
    renderTable();
  });
  return select;
}

function createTextArea(value, onChange) {
  const ta = document.createElement("textarea");
  ta.value = value || "";
  ta.addEventListener("change", (e) => {
    onChange(e.target.value);
    saveData();
  });
  return ta;
}

function parseDate(str) {
  if (!str) return null;
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

function renderSummary() {
  const totalEl = document.getElementById("summaryTotal");
  const appliedEl = document.getElementById("summaryApplied");
  const interviewEl = document.getElementById("summaryInterview");
  const offerEl = document.getElementById("summaryOffer");
  const nextFollowEl = document.getElementById("summaryNextFollow");

  const total = jobs.length;
  const applied = jobs.filter(j => j.status === "Applied").length;
  const interview = jobs.filter(j => j.status === "Interview").length;
  const offer = jobs.filter(j => j.status === "Offer").length;

  totalEl.textContent = total;
  appliedEl.textContent = applied;
  interviewEl.textContent = interview;
  offerEl.textContent = offer;

  const today = new Date();
  let next = null;

  jobs.forEach(j => {
    const d = parseDate(j.followUpDate);
    if (!d) return;
    if (d < today) return; // only future / today
    if (!next || d < next.date) {
      next = { job: j, date: d };
    }
  });

  if (!next) {
    nextFollowEl.textContent = "None";
  } else {
    const opt = { year: "numeric", month: "short", day: "numeric" };
    nextFollowEl.textContent = `${next.job.employer} (${next.date.toLocaleDateString(undefined, opt)})`;
  }
}

function getStatusClass(status) {
  switch (status) {
    case "Applied":
      return "status-applied";
    case "Interview":
      return "status-interview";
    case "Offer":
      return "status-offer";
    case "Rejected":
      return "status-rejected";
    case "Not Applied":
    default:
      return "status-not-applied";
  }
}

function renderTable() {
  const tbody = document.querySelector("#jobsTable tbody");
  tbody.innerHTML = "";

  jobs.forEach((job, index) => {
    if (currentFilter !== "All" && job.status !== currentFilter) {
      return;
    }

    const tr = document.createElement("tr");
    tr.classList.add(getStatusClass(job.status));

    const tdEmployer = document.createElement("td");
    tdEmployer.appendChild(
      createInput(job.employer, (val) => (jobs[index].employer = val))
    );
    tr.appendChild(tdEmployer);

    const tdRole = document.createElement("td");
    tdRole.appendChild(
      createInput(job.role, (val) => (jobs[index].role = val))
    );
    tr.appendChild(tdRole);

    const tdLink = document.createElement("td");
    tdLink.appendChild(
      createInput(job.jobLink, (val) => (jobs[index].jobLink = val), "url")
    );
    tr.appendChild(tdLink);

    const tdDateApplied = document.createElement("td");
    tdDateApplied.appendChild(
      createInput(job.dateApplied, (val) => (jobs[index].dateApplied = val), "date")
    );
    tr.appendChild(tdDateApplied);

    const tdFollowUp = document.createElement("td");
    tdFollowUp.appendChild(
      createInput(job.followUpDate, (val) => (jobs[index].followUpDate = val), "date")
    );
    tr.appendChild(tdFollowUp);

    const tdStatus = document.createElement("td");
    tdStatus.appendChild(
      createSelect(job.status, STATUSES, (val) => (jobs[index].status = val))
    );
    tr.appendChild(tdStatus);

    const tdNotes = document.createElement("td");
    tdNotes.appendChild(
      createTextArea(job.notes, (val) => (jobs[index].notes = val))
    );
    tr.appendChild(tdNotes);

    tbody.appendChild(tr);
  });
}

function resetData() {
  if (!confirm("Reset to original 25 employers? This will clear current data.")) {
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
  loadData();
  renderSummary();
  renderTable();
}

document.addEventListener("DOMContentLoaded", () => {
  loadData();
  renderSummary();
  renderTable();

  const resetBtn = document.getElementById("resetDataBtn");
  resetBtn.addEventListener("click", resetData);

  const filterSelect = document.getElementById("statusFilter");
  filterSelect.addEventListener("change", (e) => {
    currentFilter = e.target.value;
    renderTable();
  });
});
