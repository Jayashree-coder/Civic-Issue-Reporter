alert("JS connected");

const form = document.getElementById("issueForm");
const issuesContainer = document.getElementById("issuesContainer");

/* ---------- PAGE LOAD ---------- */
window.onload = function () {
  const role = localStorage.getItem("role");
  if (role) {
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("app").style.display = "block";
    role === "admin" ? showAdmin() : showCitizen();
  } else {
    displayIssues();
  }
};

/* ---------- LOGIN ---------- */
function login(role) {
  localStorage.setItem("role", role);
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("app").style.display = "block";
  role === "admin" ? showAdmin() : showCitizen();
}

function logout() {
  localStorage.removeItem("role");
  location.reload();
}

/* ---------- ROLE SWITCH ---------- */
function showCitizen() {
  citizenSection.style.display = "block";
  adminSection.style.display = "none";
  displayIssues();
}

function showAdmin() {
  citizenSection.style.display = "none";
  adminSection.style.display = "block";
  loadAdminIssues();
}

/*  This function handles civic issue submission */

/* ---------- SUBMIT ISSUE ---------- */
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const reader = new FileReader();
  const imageFile = image.files[0];

  reader.onload = function () {
    const issue = {
      id: Date.now(),
      type: issueType.value,
      description: description.value,
      location: location.value,
      image: reader.result,
      status: "Received",
      appreciation: ""
    };

    const issues = JSON.parse(localStorage.getItem("issues")) || [];
    issues.push(issue);
    localStorage.setItem("issues", JSON.stringify(issues));

    alert("Issue reported successfully");
    form.reset();
    displayIssues();
  };

  reader.readAsDataURL(imageFile);
});

/* ---------- CITIZEN VIEW ---------- */
function displayIssues() {
  issuesContainer.innerHTML = "";
  const issues = JSON.parse(localStorage.getItem("issues")) || [];

  if (issues.length === 0) {
    issuesContainer.innerHTML = "<p>No issues reported.</p>";
    return;
  }

  issues.forEach(issue => {
    issuesContainer.innerHTML += `
      <div class="issue-card">
        <img src="${issue.image}">
        <h3>${issue.type}</h3>
        <p>${issue.description}</p>
        <p><strong>Location:</strong> ${issue.location}</p>
        <span class="status">${issue.status}</span>
        ${issue.appreciation ? `<p class="appreciation">⭐ ${issue.appreciation}</p>` : ""}
        ${issue.appreciation 
  ? `<p class="appreciation">
       ⭐ Acknowledged by Admin: ${issue.appreciation}
     </p>` 
  : ""}

      </div>
    `;
  });
}

/* ---------- ADMIN VIEW ---------- */
function loadAdminIssues() {
  adminIssues.innerHTML = "";
  const issues = JSON.parse(localStorage.getItem("issues")) || [];

  if (issues.length === 0) {
    adminIssues.innerHTML = "<p>No issues reported.</p>";
    return;
  }

  issues.forEach((issue, index) => {
    adminIssues.innerHTML += `
      <div class="issue-card">
        <img src="${issue.image}">
        <h3>${issue.type}</h3>
        <p>${issue.description}</p>
        <p><strong>Location:</strong> ${issue.location}</p>

        <select onchange="updateStatus(${index}, this.value)">
          <option ${issue.status==="Received"?"selected":""}>Received</option>
          <option ${issue.status==="In Progress"?"selected":""}>In Progress</option>
          <option ${issue.status==="Resolved"?"selected":""}>Resolved</option>
        </select>

        <textarea onblur="addAppreciation(${index}, this.value)"
          placeholder="Appreciation">${issue.appreciation}</textarea>

        <button class="delete-btn" onclick="deleteIssue(${index})">
          Delete Issue
        </button>
      </div>
    `;
  });
  document.querySelectorAll(".appreciation-box").forEach(box => {
    box.addEventListener("blur", function () {
      addAppreciation(this.dataset.index, this.value);
    });
  });
}

/* ---------- ADMIN ACTIONS ---------- */
function updateStatus(index, status) {
  const issues = JSON.parse(localStorage.getItem("issues"));
  issues[index].status = status;

  if (status === "Resolved" && !issues[index].appreciation) {
    issues[index].appreciation = "Thank you for helping improve our city.";
  }

  localStorage.setItem("issues", JSON.stringify(issues));
}


function addAppreciation(index, msg) {
  const issues = JSON.parse(localStorage.getItem("issues"));
  issues[index].appreciation = msg;
  localStorage.setItem("issues", JSON.stringify(issues));
}

function deleteIssue(index) {
  if (!confirm("Delete this issue?")) return;
  const issues = JSON.parse(localStorage.getItem("issues"));
  issues.splice(index, 1);
  localStorage.setItem("issues", JSON.stringify(issues));
  loadAdminIssues();
  displayIssues();
}


