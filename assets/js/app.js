
// ==================================
// UASCMP - APPLICATION JAVASCRIPT
// ==================================

document.addEventListener("DOMContentLoaded", function () {

    // Display today's date
    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        const today = new Date();

        dateElement.textContent = today.toLocaleDateString("en-GH", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // Mobile sidebar toggle
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });

        // Close sidebar when a navigation link is selected
        const navLinks = sidebar.querySelectorAll(".nav-link");

        navLinks.forEach(function (link) {
            link.addEventListener("click", function () {
                sidebar.classList.remove("open");
            });
        });
    }

});

/* ==========================================
   UASCMP STUDENT MANAGEMENT
   Browser prototype storage
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const studentForm = document.getElementById("studentForm");

    // Only run this module on the student page
    if (!studentForm) return;

    const STORAGE_KEY = "uascmp_students";

    const registrationPanel = document.getElementById("registrationPanel");
    const tableBody = document.getElementById("studentTableBody");
    const searchInput = document.getElementById("studentSearch");
    const classFilter = document.getElementById("classFilter");
    const statusFilter = document.getElementById("statusFilter");
    const photoInput = document.getElementById("studentPhoto");
    const photoPreview = document.getElementById("photoPreview");
    const dobInput = document.getElementById("dob");
    const ageInput = document.getElementById("studentAge");

    let selectedPhoto = "";

    // Read records saved in this browser
    function getStudents() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (error) {
            console.error("Could not read student records:", error);
            return [];
        }
    }

    // Save records in this browser
    function saveStudents(students) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    }

    // Generate the next admission number
    function generateAdmissionNumber(students) {
        const year = new Date().getFullYear();
        const prefix = `UA-${year}-`;

        const highestNumber = students.reduce((highest, student) => {
            if (!student.admissionNumber.startsWith(prefix)) {
                return highest;
            }

            const number = Number(student.admissionNumber.split("-").pop());
            return Number.isFinite(number) ? Math.max(highest, number) : highest;
        }, 0);

        return prefix + String(highestNumber + 1).padStart(4, "0");
    }

    // Calculate age from date of birth
    function calculateAge(dateOfBirth) {
        if (!dateOfBirth) return "";

        const today = new Date();
        const birthDate = new Date(dateOfBirth + "T00:00:00");

        let age = today.getFullYear() - birthDate.getFullYear();

        const birthdayHasPassed =
            today.getMonth() > birthDate.getMonth() ||
            (today.getMonth() === birthDate.getMonth() &&
             today.getDate() >= birthDate.getDate());

        if (!birthdayHasPassed) age--;

        return age >= 0 ? age : "";
    }

    dobInput.addEventListener("change", function () {
        ageInput.value = calculateAge(dobInput.value);
    });

    // Show and hide registration form
    function showForm() {
        registrationPanel.hidden = false;
        registrationPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function hideForm() {
        registrationPanel.hidden = true;
        studentForm.reset();
        selectedPhoto = "";
        photoPreview.removeAttribute("src");
        photoPreview.hidden = true;
        ageInput.value = "";
    }

    document.getElementById("showRegistration").addEventListener("click", showForm);
    document.getElementById("closeRegistration").addEventListener("click", hideForm);
    document.getElementById("cancelRegistration").addEventListener("click", hideForm);

    // Student photograph preview
    photoInput.addEventListener("change", function () {

        const file = photoInput.files[0];

        if (!file) {
            selectedPhoto = "";
            photoPreview.hidden = true;
            return;
        }

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WebP photograph.");
            photoInput.value = "";
            return;
        }

        // Keep browser storage lightweight
        if (file.size > 500 * 1024) {
            alert("Please choose a photograph smaller than 500 KB.");
            photoInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            selectedPhoto = event.target.result;
            photoPreview.src = selectedPhoto;
            photoPreview.hidden = false;
        };

        reader.readAsDataURL(file);
    });

    // Display student statistics
    function updateStatistics(students) {

        const active = students.filter(s => s.status === "Active").length;
        const withdrawn = students.filter(s => s.status === "Withdrawn").length;

        document.getElementById("totalStudents").textContent = students.length;
        document.getElementById("activeStudents").textContent = active;
        document.getElementById("withdrawnStudents").textContent = withdrawn;
    }

    // Render student directory
    function renderStudents() {

        const students = getStudents();

        const searchTerm = searchInput.value.trim().toLowerCase();
        const selectedClass = classFilter.value;
        const selectedStatus = statusFilter.value;

        const filteredStudents = students.filter(student => {

            const searchableText = [
                student.firstName,
                student.middleName,
                student.surname,
                student.admissionNumber,
                student.parentPhone
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchTerm);
            const matchesClass = !selectedClass || student.studentClass === selectedClass;
            const matchesStatus = !selectedStatus || student.status === selectedStatus;

            return matchesSearch && matchesClass && matchesStatus;
        });

        tableBody.innerHTML = "";

        if (filteredStudents.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="table-empty">
                        No matching student records found.
                    </td>
                </tr>
            `;
        }

        filteredStudents.forEach(student => {

            const fullName = [
                student.firstName,
                student.middleName,
                student.surname
            ].filter(Boolean).join(" ");

            const initials = (
                student.firstName.charAt(0) +
                student.surname.charAt(0)
            ).toUpperCase();

            const row = document.createElement("tr");

            const profileCell = document.createElement("td");
            const profile = document.createElement("div");
            profile.className = "student-profile-cell";

            if (student.photo) {
                const image = document.createElement("img");
                image.src = student.photo;
                image.alt = "Student photograph";
                image.className = "student-photo";
                profile.appendChild(image);
            } else {
                const avatar = document.createElement("div");
                avatar.className = "student-initials";
                avatar.textContent = initials;
                profile.appendChild(avatar);
            }

            const name = document.createElement("span");
            name.className = "student-name";
            name.textContent = fullName;
            profile.appendChild(name);
            profileCell.appendChild(profile);

            const admissionCell = document.createElement("td");
            admissionCell.textContent = student.admissionNumber;

            const classCell = document.createElement("td");
            classCell.textContent = student.studentClass;

            const phoneCell = document.createElement("td");
            phoneCell.textContent = student.parentPhone;

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = student.status === "Active"
                ? "status-pill status-active"
                : "status-pill status-withdrawn";
            statusBadge.textContent = student.status;
            statusCell.appendChild(statusBadge);

            const actionCell = document.createElement("td");
            const actionButton = document.createElement("button");
            actionButton.className = student.status === "Active"
                ? "action-button danger"
                : "action-button";

            actionButton.textContent = student.status === "Active"
                ? "Withdraw"
                : "Restore";

            actionButton.dataset.studentId = student.id;
            actionButton.dataset.action = student.status === "Active"
                ? "withdraw"
                : "restore";

            actionCell.appendChild(actionButton);

            row.append(
                profileCell,
                admissionCell,
                classCell,
                phoneCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

        document.getElementById("recordCount").textContent =
            `Showing ${filteredStudents.length} of ${students.length} students`;

        updateStatistics(students);
    }

    // Register student
    studentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const formData = new FormData(studentForm);
        const students = getStudents();

        const dob = formData.get("dob");
        const admissionDate = formData.get("admissionDate");
        const today = new Date().toISOString().slice(0, 10);

        if (dob > today || admissionDate > today) {
            alert("Date of birth and admission date cannot be in the future.");
            return;
        }

        const student = {
            id: crypto.randomUUID(),
            admissionNumber: generateAdmissionNumber(students),
            firstName: formData.get("firstName").trim(),
            middleName: formData.get("middleName").trim(),
            surname: formData.get("surname").trim(),
            dob: dob,
            age: calculateAge(dob),
            gender: formData.get("gender"),
            studentClass: formData.get("studentClass"),
            admissionDate: admissionDate,
            parentName: formData.get("parentName").trim(),
            parentPhone: formData.get("parentPhone").trim(),
            parentEmail: formData.get("parentEmail").trim(),
            healthConditions: formData.get("healthConditions").trim(),
            photo: selectedPhoto,
            status: "Active",
            createdAt: new Date().toISOString()
        };

        students.push(student);

        try {
            saveStudents(students);
        } catch (error) {
            alert("Could not save this record. Browser storage may be full.");
            return;
        }

        hideForm();
        renderStudents();

        alert(`Student registered successfully!\nAdmission Number: ${student.admissionNumber}`);
    });

    // Withdraw and restore student records
    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-student-id]");
        if (!button) return;

        const studentId = button.dataset.studentId;
        const action = button.dataset.action;

        const students = getStudents();
        const student = students.find(s => s.id === studentId);

        if (!student) return;

        if (action === "withdraw") {
            if (!confirm(`Withdraw ${student.firstName} ${student.surname}? The record will be retained.`)) {
                return;
            }

            student.status = "Withdrawn";
        } else {
            if (!confirm(`Restore ${student.firstName} ${student.surname}?`)) {
                return;
            }

            student.status = "Active";
        }

        saveStudents(students);
        renderStudents();
    });

    // Search and filters
    searchInput.addEventListener("input", renderStudents);
    classFilter.addEventListener("change", renderStudents);
    statusFilter.addEventListener("change", renderStudents);

    // Export directory as CSV
    document.getElementById("exportStudents").addEventListener("click", function () {

        const students = getStudents();

        if (students.length === 0) {
            alert("There are no student records to export.");
            return;
        }

        const columns = [
            "admissionNumber", "firstName", "middleName", "surname",
            "dob", "age", "gender", "studentClass", "admissionDate",
            "parentName", "parentPhone", "parentEmail", "status"
        ];

        function escapeCSV(value) {
            return '"' + String(value ?? "").replace(/"/g, '""') + '"';
        }

        const csv = [
            columns.join(","),
            ...students.map(student =>
                columns.map(column => escapeCSV(student[column])).join(",")
            )
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "UASCMP-Student-Directory.csv";
        link.click();

        URL.revokeObjectURL(url);
    });

    // Initial page display
    renderStudents();

});

/* ==========================================
   UASCMP TEACHER & STAFF MANAGEMENT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const staffForm = document.getElementById("staffForm");

    // Run only on the staff management page
    if (!staffForm) return;

    const STAFF_KEY = "uascmp_staff";

    const formPanel = document.getElementById("staffFormPanel");
    const tableBody = document.getElementById("staffTableBody");

    const searchInput = document.getElementById("staffSearch");
    const typeFilter = document.getElementById("staffTypeFilter");
    const statusFilter = document.getElementById("staffStatusFilter");

    let staffPhotoData = "";
    let signatureData = "";

    // Read saved staff records
    function getStaff() {
        try {
            return JSON.parse(localStorage.getItem(STAFF_KEY)) || [];
        } catch (error) {
            console.error("Could not read staff records:", error);
            return [];
        }
    }

    // Save staff records
    function saveStaff(staff) {
        localStorage.setItem(STAFF_KEY, JSON.stringify(staff));
    }

    // Generate staff ID
    function generateStaffId(staff) {
        const year = new Date().getFullYear();
        const prefix = `UAS-STAFF-${year}-`;

        const highest = staff.reduce((max, person) => {
            if (!person.staffId.startsWith(prefix)) return max;

            const number = Number(person.staffId.split("-").pop());
            return Number.isFinite(number) ? Math.max(max, number) : max;
        }, 0);

        return prefix + String(highest + 1).padStart(3, "0");
    }

    // Show and hide registration form
    function showForm() {
        formPanel.hidden = false;
        formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function hideForm() {
        formPanel.hidden = true;
        staffForm.reset();

        staffPhotoData = "";
        signatureData = "";

        document.getElementById("staffPhotoPreview").hidden = true;
        document.getElementById("signaturePreview").hidden = true;
    }

    document.getElementById("showStaffForm").addEventListener("click", showForm);
    document.getElementById("closeStaffForm").addEventListener("click", hideForm);
    document.getElementById("cancelStaffForm").addEventListener("click", hideForm);

    // Handle image uploads and previews
    function setupImageUpload(inputId, previewId, saveCallback) {

        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);

        input.addEventListener("change", function () {

            const file = input.files[0];

            if (!file) {
                saveCallback("");
                preview.hidden = true;
                return;
            }

            const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

            if (!allowedTypes.includes(file.type)) {
                alert("Please choose a JPG, PNG or WebP image.");
                input.value = "";
                return;
            }

            if (file.size > 500 * 1024) {
                alert("Please choose an image smaller than 500 KB.");
                input.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                saveCallback(event.target.result);
                preview.src = event.target.result;
                preview.hidden = false;
            };

            reader.readAsDataURL(file);
        });
    }

    setupImageUpload("staffPhoto", "staffPhotoPreview", function (value) {
        staffPhotoData = value;
    });

    setupImageUpload("staffSignature", "signaturePreview", function (value) {
        signatureData = value;
    });

    // Display staff statistics
    function updateStaffStatistics(staff) {

        const activeStaff = staff.filter(person => person.status === "Active");

        document.getElementById("totalStaff").textContent = staff.length;

        document.getElementById("teachingStaff").textContent =
            activeStaff.filter(person => person.staffType === "Teaching").length;

        document.getElementById("nonTeachingStaff").textContent =
            activeStaff.filter(person => person.staffType === "Non-Teaching").length;
    }

    // Render staff directory
    function renderStaff() {

        const staff = getStaff();

        const search = searchInput.value.trim().toLowerCase();
        const selectedType = typeFilter.value;
        const selectedStatus = statusFilter.value;

        const filtered = staff.filter(person => {

            const searchable = [
                person.firstName,
                person.surname,
                person.staffId,
                person.phone,
                person.position
            ].join(" ").toLowerCase();

            return searchable.includes(search) &&
                (!selectedType || person.staffType === selectedType) &&
                (!selectedStatus || person.status === selectedStatus);
        });

        tableBody.innerHTML = "";

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="table-empty">
                        No matching staff records found.
                    </td>
                </tr>
            `;
        }

        filtered.forEach(person => {

            const fullName = `${person.firstName} ${person.surname}`;
            const initials = (
                person.firstName.charAt(0) +
                person.surname.charAt(0)
            ).toUpperCase();

            const row = document.createElement("tr");

            const profileCell = document.createElement("td");
            const profile = document.createElement("div");
            profile.className = "student-profile-cell";

            if (person.photo) {
                const image = document.createElement("img");
                image.src = person.photo;
                image.alt = "Staff photograph";
                image.className = "student-photo";
                profile.appendChild(image);
            } else {
                const avatar = document.createElement("div");
                avatar.className = "student-initials";
                avatar.textContent = initials;
                profile.appendChild(avatar);
            }

            const name = document.createElement("span");
            name.className = "student-name";
            name.textContent = fullName;
            profile.appendChild(name);
            profileCell.appendChild(profile);

            const idCell = document.createElement("td");
            idCell.textContent = person.staffId;

            const positionCell = document.createElement("td");
            positionCell.textContent = person.position;

            const typeCell = document.createElement("td");
            typeCell.textContent = person.staffType;

            const classCell = document.createElement("td");
            classCell.textContent = person.assignedClass || "—";

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");

            badge.className = person.status === "Active"
                ? "status-pill status-active"
                : "status-pill status-withdrawn";

            badge.textContent = person.status;
            statusCell.appendChild(badge);

            const actionCell = document.createElement("td");
            const actionButton = document.createElement("button");

            actionButton.className = person.status === "Active"
                ? "action-button danger"
                : "action-button";

            actionButton.textContent = person.status === "Active"
                ? "Deactivate"
                : "Activate";

            actionButton.dataset.staffId = person.id;
            actionButton.dataset.action = person.status === "Active"
                ? "deactivate"
                : "activate";

            actionCell.appendChild(actionButton);

            row.append(
                profileCell,
                idCell,
                positionCell,
                typeCell,
                classCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

        document.getElementById("staffRecordCount").textContent =
            `Showing ${filtered.length} of ${staff.length} staff members`;

        updateStaffStatistics(staff);
    }

    // Register staff member
    staffForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const data = new FormData(staffForm);
        const staff = getStaff();

        const staffType = data.get("staffType");
        const assignedClass = data.get("assignedClass");

        if (staffType === "Teaching" && !assignedClass) {
            alert("Please assign a class to this teaching staff member.");
            return;
        }

        const startDate = data.get("startDate");
        const today = new Date().toISOString().slice(0, 10);

        if (startDate && startDate > today) {
            alert("Employment start date cannot be in the future.");
            return;
        }

        if (staffType === "Teaching" && !signatureData) {
            const proceed = confirm(
                "No teacher signature has been uploaded. Save this record anyway?"
            );

            if (!proceed) return;
        }

        const newPerson = {
            id: crypto.randomUUID(),
            staffId: generateStaffId(staff),
            firstName: data.get("firstName").trim(),
            surname: data.get("surname").trim(),
            email: data.get("email").trim(),
            phone: data.get("phone").trim(),
            staffType: staffType,
            position: data.get("position").trim(),
            assignedClass: assignedClass,
            startDate: startDate,
            photo: staffPhotoData,
            signature: signatureData,
            status: "Active",
            createdAt: new Date().toISOString()
        };

        staff.push(newPerson);

        try {
            saveStaff(staff);
        } catch (error) {
            alert("Unable to save. Browser storage may be full.");
            return;
        }

        hideForm();
        renderStaff();

        alert(
            `Staff member registered successfully!\nStaff ID: ${newPerson.staffId}`
        );
    });

    // Activate or deactivate staff
    tableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-staff-id]");
        if (!button) return;

        const staff = getStaff();

        const person = staff.find(
            item => item.id === button.dataset.staffId
        );

        if (!person) return;

        const newStatus = button.dataset.action === "deactivate"
            ? "Inactive"
            : "Active";

        if (!confirm(`${newStatus} ${person.firstName} ${person.surname}?`)) {
            return;
        }

        person.status = newStatus;

        saveStaff(staff);
        renderStaff();
    });

    // Search and filtering
    searchInput.addEventListener("input", renderStaff);
    typeFilter.addEventListener("change", renderStaff);
    statusFilter.addEventListener("change", renderStaff);

    // Export staff directory
    document.getElementById("exportStaff").addEventListener("click", function () {

        const staff = getStaff();

        if (staff.length === 0) {
            alert("There are no staff records to export.");
            return;
        }

        const columns = [
            "staffId", "firstName", "surname", "email",
            "phone", "staffType", "position", "assignedClass",
            "startDate", "status"
        ];

        function escapeCSV(value) {
            return '"' + String(value ?? "").replace(/"/g, '""') + '"';
        }

        const csv = [
            columns.join(","),
            ...staff.map(person =>
                columns.map(column => escapeCSV(person[column])).join(",")
            )
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "UASCMP-Staff-Directory.csv";
        link.click();

        URL.revokeObjectURL(url);
    });

    // Initial display
    renderStaff();

});

/* =================================
   UASCMP ACADEMIC CALENDAR
================================= */

document.addEventListener("DOMContentLoaded", function () {
  const eventForm = document.getElementById("eventForm");

  // Do nothing when this is not the calendar page
  if (!eventForm) return;

  const STORAGE_KEY = "uascmp_calendar";
  const PERIOD_KEY = "uascmp_academic_period";

  const $ = (id) => document.getElementById(id);

  const eventTitle = $("eventTitle");
  const eventCategory = $("eventCategory");
  const eventStart = $("eventStart");
  const eventEnd = $("eventEnd");
  const eventAudience = $("eventAudience");
  const eventDescription = $("eventDescription");
  const eventId = $("eventId");

  const eventsList = $("eventsList");
  const eventSearch = $("eventSearch");
  const eventFilter = $("eventFilter");
  const categoryFilter = $("categoryFilter");

  let events = loadEvents();

  function loadEvents() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error("Could not read calendar events:", error);
      return [];
    }
  }

  function saveEvents() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
      return true;
    } catch (error) {
      alert("Unable to save. Your browser storage may be full.");
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char];
    });
  }

  function todayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(dateString) {
    if (!dateString) return "Not set";

    const parts = dateString.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function getEventStatus(event) {
    const today = todayString();

    if (event.endDate < today) return "Past";
    if (event.startDate > today) return "Upcoming";
    return "Ongoing";
  }

  function updateStatistics() {
    const today = todayString();

    $("totalEvents").textContent = events.length;

    $("upcomingEvents").textContent = events.filter(
      event => event.endDate >= today
    ).length;

    $("pastEvents").textContent = events.filter(
      event => event.endDate < today
    ).length;
  }

  function renderEvents() {
    const searchText = eventSearch.value.trim().toLowerCase();
    const selectedStatus = eventFilter.value;
    const selectedCategory = categoryFilter.value;

    const filteredEvents = events
      .filter(event => {
        const searchableText = [
          event.title,
          event.category,
          event.description,
          event.audience
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        const status = getEventStatus(event);
        const matchesStatus =
          selectedStatus === "All" || status === selectedStatus;

        const matchesCategory =
          selectedCategory === "All" ||
          event.category === selectedCategory;

        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    if (filteredEvents.length === 0) {
      eventsList.innerHTML =
        '<p class="empty-calendar">No matching events found.</p>';
      updateStatistics();
      return;
    }

    eventsList.innerHTML = filteredEvents.map(event => {
      const status = getEventStatus(event);

      return `
        <article class="event-card">
          <div class="event-details">
            <span class="event-category">
              ${escapeHTML(event.category)}
            </span>

            <h4>${escapeHTML(event.title)}</h4>

            <p>
              <strong>Date:</strong>
              ${formatDate(event.startDate)}
              ${event.startDate !== event.endDate
                ? " – " + formatDate(event.endDate)
                : ""}
            </p>

            <p>
              <strong>Audience:</strong>
              ${escapeHTML(event.audience)}
            </p>

            <p>
              <strong>Status:</strong>
              ${status}
            </p>

            ${event.description
              ? `<p>${escapeHTML(event.description)}</p>`
              : ""}
          </div>

          <div class="event-actions">
            <button type="button" data-edit="${escapeHTML(event.id)}">
              Edit
            </button>
            <button type="button" class="delete-event"
              data-delete="${escapeHTML(event.id)}">
              Delete
            </button>
          </div>
        </article>
      `;
    }).join("");

    updateStatistics();
  }

  function resetEventForm() {
    eventForm.reset();
    eventId.value = "";
    $("eventFormTitle").textContent = "Add School Event";
    $("saveEventBtn").textContent = "Save Event";
    $("eventFeedback").textContent = "";
  }

  $("showEventForm").addEventListener("click", function () {
    resetEventForm();
    eventForm.hidden = false;
    eventTitle.focus();
  });

  $("cancelEventBtn").addEventListener("click", function () {
    eventForm.hidden = true;
    resetEventForm();
  });

  eventForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = eventTitle.value.trim();
    const category = eventCategory.value;
    const startDate = eventStart.value;
    const endDate = eventEnd.value;
    const audience = eventAudience.value;
    const description = eventDescription.value.trim();

    if (!title || !category || !startDate || !endDate) {
      $("eventFeedback").textContent =
        "Please complete all required fields.";
      return;
    }

    if (endDate < startDate) {
      $("eventFeedback").textContent =
        "The end date cannot be earlier than the start date.";
      return;
    }

    const existingId = eventId.value;

    if (existingId) {
      const index = events.findIndex(event => event.id === existingId);

      if (index === -1) {
        $("eventFeedback").textContent =
          "This event could not be found. Please refresh and try again.";
        return;
      }

      events[index] = {
        ...events[index],
        title,
        category,
        startDate,
        endDate,
        audience,
        description,
        updatedAt: new Date().toISOString()
      };
    } else {
      events.push({
        id: "UA-EVENT-" + Date.now(),
        title,
        category,
        startDate,
        endDate,
        audience,
        description,
        createdAt: new Date().toISOString()
      });
    }

    if (!saveEvents()) return;

    eventForm.hidden = true;
    resetEventForm();
    renderEvents();
  });

  eventsList.addEventListener("click", function (e) {
    const editButton = e.target.closest("[data-edit]");
    const deleteButton = e.target.closest("[data-delete]");

    if (editButton) {
      const event = events.find(
        item => item.id === editButton.dataset.edit
      );

      if (!event) return;

      eventId.value = event.id;
      eventTitle.value = event.title;
      eventCategory.value = event.category;
      eventStart.value = event.startDate;
      eventEnd.value = event.endDate;
      eventAudience.value = event.audience;
      eventDescription.value = event.description || "";

      $("eventFormTitle").textContent = "Edit School Event";
      $("saveEventBtn").textContent = "Update Event";

      eventForm.hidden = false;
      eventForm.scrollIntoView({ behavior: "smooth", block: "start" });
      eventTitle.focus();
    }

    if (deleteButton) {
      const id = deleteButton.dataset.delete;
      const confirmed = confirm(
        "Are you sure you want to delete this event?"
      );

      if (!confirmed) return;

      const previousEvents = events;
      events = events.filter(event => event.id !== id);

      if (!saveEvents()) {
        events = previousEvents;
        return;
      }

      renderEvents();
    }
  });

  eventSearch.addEventListener("input", renderEvents);
  eventFilter.addEventListener("change", renderEvents);
  categoryFilter.addEventListener("change", renderEvents);

  // Academic year and term settings
  function loadAcademicPeriod() {
    try {
      const period = JSON.parse(
        localStorage.getItem(PERIOD_KEY) || "{}"
      );

      $("academicYear").value = period.year || "";
      $("academicTerm").value = period.term || "Term 1";
    } catch (error) {
      console.error("Could not load academic period:", error);
    }
  }

  $("savePeriodBtn").addEventListener("click", function () {
    const year = $("academicYear").value.trim();
    const term = $("academicTerm").value;

    if (!year) {
      $("periodFeedback").textContent =
        "Please enter the academic year.";
      return;
    }

    try {
      localStorage.setItem(PERIOD_KEY, JSON.stringify({
        year,
        term
      }));

      $("periodFeedback").textContent =
        "Academic year and term saved successfully.";
    } catch (error) {
      $("periodFeedback").textContent =
        "Unable to save the academic period.";
    }
  });

  loadAcademicPeriod();
  renderEvents();
});

/* =====================================
   UASCMP ATTENDANCE FUNCTIONALITY
===================================== */

document.addEventListener("DOMContentLoaded", function () {
    const attendanceBody = document.getElementById("attendanceTableBody");

    // Run only on the attendance page
    if (!attendanceBody) return;

    const STUDENT_KEY = "uascmp_students";
    const ATTENDANCE_KEY = "uascmp_attendance";

    const $ = (id) => document.getElementById(id);

    const dateInput = $("attendanceDate");
    const classInput = $("attendanceClass");
    const historyDate = $("historyDate");
    const historyClass = $("historyClass");

    let students = [];
    let attendanceRecords = [];
    let currentStudents = [];

    const validStatuses = ["Present", "Absent", "Late", "Excused"];

    function todayString() {
        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function normalise(value) {
        return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    }

    function getStudentClass(student) {
        return (
            student.className ||
            student.studentClass ||
            student.currentClass ||
            student.class ||
            student.grade ||
            ""
        );
    }

    function getStudentName(student) {
        if (student.fullName) return student.fullName;

        return [
            student.firstName,
            student.middleName,
            student.surname || student.lastName
        ].filter(Boolean).join(" ");
    }

    function getStudentIdentifier(student) {
        return String(
            student.id ||
            student.studentId ||
            student.admissionNumber ||
            student.admissionNo ||
            ""
        );
    }

    function getAdmissionNumber(student) {
        return (
            student.admissionNumber ||
            student.admissionNo ||
            getStudentIdentifier(student) ||
            "Not assigned"
        );
    }

    function loadSavedData() {
        try {
            const savedStudents = JSON.parse(
                localStorage.getItem(STUDENT_KEY) || "[]"
            );

            students = Array.isArray(savedStudents)
                ? savedStudents
                : [];

            const savedAttendance = JSON.parse(
                localStorage.getItem(ATTENDANCE_KEY) || "[]"
            );

            attendanceRecords = Array.isArray(savedAttendance)
                ? savedAttendance
                : [];

        } catch (error) {
            console.error("Attendance data could not be loaded:", error);
            students = [];
            attendanceRecords = [];
            showMessage("Some saved data could not be read.", "error");
        }
    }

    function saveAttendanceData() {
        try {
            localStorage.setItem(
                ATTENDANCE_KEY,
                JSON.stringify(attendanceRecords)
            );

            return true;
        } catch (error) {
            showMessage(
                "Unable to save attendance. Browser storage may be full.",
                "error"
            );

            return false;
        }
    }

    function showMessage(message, type = "") {
        const messageElement = $("attendanceMessage");

        messageElement.textContent = message;
        messageElement.className = "attendance-message";

        if (type) {
            messageElement.classList.add(type);
        }
    }

    function getSavedRecord(date, className) {
        return attendanceRecords.find(record =>
            record.date === date &&
            normalise(record.className) === normalise(className)
        );
    }

    function getRecordStudent(record, student) {
        const identifier = getStudentIdentifier(student);

        return record?.students?.find(item =>
            item.studentId === identifier ||
            item.admissionNumber === getAdmissionNumber(student)
        );
    }

    function getSelectedStudents() {
        const selectedClass = classInput.value;
        const selectedClassKey = normalise(selectedClass);

        return students.filter(student => {
            const status = String(student.status || "Active").toLowerCase();

            const isActive =
                !["withdrawn", "inactive", "deleted"].includes(status);

            return (
                isActive &&
                normalise(getStudentClass(student)) === selectedClassKey
            );
        }).sort((a, b) =>
            getStudentName(a).localeCompare(getStudentName(b))
        );
    }

    function updateStatistics() {
        const counts = {
            Present: 0,
            Absent: 0,
            Late: 0,
            Excused: 0
        };

        currentStudents.forEach(student => {
            const status = student.attendanceStatus;

            if (validStatuses.includes(status)) {
                counts[status]++;
            }
        });

        $("attendanceTotal").textContent = currentStudents.length;
        $("attendancePresent").textContent = counts.Present;
        $("attendanceAbsent").textContent = counts.Absent;
        $("attendanceLate").textContent = counts.Late;
    }

    function renderStudentTable() {
        const selectedDate = dateInput.value;
        const selectedClass = classInput.value;

        if (!selectedDate || !selectedClass) {
            attendanceBody.innerHTML = `
                <tr>
                    <td colspan="4" class="attendance-empty">
                        Select a date and class to load students.
                    </td>
                </tr>
            `;

            currentStudents = [];
            updateStatistics();
            return;
        }

        currentStudents = getSelectedStudents();

        const savedRecord = getSavedRecord(
            selectedDate,
            selectedClass
        );

        if (currentStudents.length === 0) {
            attendanceBody.innerHTML = `
                <tr>
                    <td colspan="4" class="attendance-empty">
                        No active students found in ${escapeHTML(selectedClass)}.
                        Check your Student Management records and class names.
                    </td>
                </tr>
            `;

            updateStatistics();

            showMessage(
                "No students found for this class. Register students first.",
                "error"
            );

            return;
        }

        currentStudents = currentStudents.map(student => {
            const savedStudent = getRecordStudent(savedRecord, student);

            return {
                ...student,
                attendanceStatus: savedStudent?.status || "Present"
            };
        });

        attendanceBody.innerHTML = currentStudents.map((student, index) => `
            <tr data-student-id="${escapeHTML(getStudentIdentifier(student))}">
                <td>${index + 1}</td>

                <td>
                    <strong>${escapeHTML(getStudentName(student) || "Unnamed Student")}</strong>
                </td>

                <td>${escapeHTML(getAdmissionNumber(student))}</td>

                <td>
                    <select class="attendance-status-select"
                        aria-label="Attendance status for ${escapeHTML(getStudentName(student))}"
                        data-student-id="${escapeHTML(getStudentIdentifier(student))}">

                        ${validStatuses.map(status => `
                            <option value="${status}"
                                ${student.attendanceStatus === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}

                    </select>
                </td>
            </tr>
        `).join("");

        updateStatistics();

        if (savedRecord) {
            showMessage(
                "Previously saved attendance loaded. You can make changes and save again.",
                "success"
            );
        } else {
            showMessage(
                `${currentStudents.length} students loaded. Review their attendance and save.`,
                "success"
            );
        }
    }

    // Update summary when a status changes
    attendanceBody.addEventListener("change", function (event) {
        if (!event.target.matches(".attendance-status-select")) return;

        const studentId = event.target.dataset.studentId;
        const student = currentStudents.find(item =>
            getStudentIdentifier(item) === studentId
        );

        if (student) {
            student.attendanceStatus = event.target.value;
            updateStatistics();
        }
    });

    // Load selected class
    $("loadAttendanceBtn").addEventListener("click", function () {
        if (!dateInput.value || !classInput.value) {
            showMessage("Please select both a date and a class.", "error");
            return;
        }

        renderStudentTable();
    });

    // Mark everyone present
    $("markAllPresent").addEventListener("click", function () {
        if (currentStudents.length === 0) {
            showMessage("Load a class before marking attendance.", "error");
            return;
        }

        currentStudents.forEach(student => {
            student.attendanceStatus = "Present";
        });

        attendanceBody.querySelectorAll(".attendance-status-select")
            .forEach(select => {
                select.value = "Present";
            });

        updateStatistics();

        showMessage("All students have been marked present.", "success");
    });

    // Save attendance
    $("saveAttendanceBtn").addEventListener("click", function () {
        const date = dateInput.value;
        const className = classInput.value;

        if (!date || !className || currentStudents.length === 0) {
            showMessage("Please load a class before saving attendance.", "error");
            return;
        }

        const existingIndex = attendanceRecords.findIndex(record =>
            record.date === date &&
            normalise(record.className) === normalise(className)
        );

        const record = {
            date,
            className,
            students: currentStudents.map(student => ({
                studentId: getStudentIdentifier(student),
                name: getStudentName(student),
                admissionNumber: getAdmissionNumber(student),
                status: student.attendanceStatus || "Present"
            })),
            updatedAt: new Date().toISOString()
        };

        if (existingIndex >= 0) {
            attendanceRecords[existingIndex] = record;
        } else {
            attendanceRecords.push({
                ...record,
                createdAt: new Date().toISOString()
            });
        }

        if (!saveAttendanceData()) return;

        renderHistory();

        showMessage(
            `Attendance for ${className} saved successfully.`,
            "success"
        );
    });

    function renderHistory() {
        const selectedDate = historyDate.value;
        const selectedClass = historyClass.value;

        const filteredRecords = attendanceRecords
            .filter(record => {
                const matchesDate =
                    !selectedDate || record.date === selectedDate;

                const matchesClass =
                    !selectedClass ||
                    normalise(record.className) === normalise(selectedClass);

                return matchesDate && matchesClass;
            })
            .sort((a, b) => b.date.localeCompare(a.date));

        const historyBody = $("attendanceHistoryBody");

        if (filteredRecords.length === 0) {
            historyBody.innerHTML = `
                <tr>
                    <td colspan="7" class="attendance-empty">
                        No attendance records found.
                    </td>
                </tr>
            `;
            return;
        }

        historyBody.innerHTML = filteredRecords.map(record => {
            const counts = {
                Present: 0,
                Absent: 0,
                Late: 0,
                Excused: 0
            };

            (record.students || []).forEach(student => {
                if (validStatuses.includes(student.status)) {
                    counts[student.status]++;
                }
            });

            return `
                <tr>
                    <td>${escapeHTML(record.date)}</td>
                    <td>${escapeHTML(record.className)}</td>
                    <td>${record.students.length}</td>
                    <td>${counts.Present}</td>
                    <td>${counts.Absent}</td>
                    <td>${counts.Late}</td>
                    <td>${counts.Excused}</td>
                </tr>
            `;
        }).join("");
    }

    $("filterHistoryBtn").addEventListener("click", renderHistory);

    // Initialise page
    dateInput.value = todayString();
    historyDate.value = "";

    loadSavedData();
    updateStatistics();
    renderHistory();

});

/* =====================================
   UASCMP TEACHER ATTENDANCE FUNCTIONALITY
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const attendanceBody = document.getElementById("teacherAttendanceBody");

    // Run only on the teacher attendance page
    if (!attendanceBody) return;

    const STAFF_KEY = "uascmp_staff";
    const RECORD_KEY = "uascmp_teacher_attendance";

    const $ = id => document.getElementById(id);

    const dateInput = $("teacherAttendanceDate");
    const historyDate = $("teacherHistoryDate");
    const historyStaff = $("teacherHistoryStaff");

    const historyBody = $("teacherHistoryBody");
    const message = $("teacherAttendanceMessage");

    const validStatuses = ["Present", "Late", "Absent", "Excused"];

    let staff = [];
    let records = [];
    let currentTeachers = [];

    function todayString() {
        const now = new Date();

        return [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function getStaffId(person) {
        return String(
            person.staffId ||
            person.id ||
            person.employeeId ||
            ""
        );
    }

    function getStaffName(person) {
        return [
            person.firstName,
            person.middleName,
            person.surname || person.lastName
        ].filter(Boolean).join(" ") || person.fullName || "Unnamed Staff";
    }

    function isActive(person) {
        const status = String(person.status || "Active").toLowerCase();
        return !["inactive", "withdrawn", "deleted"].includes(status);
    }

    function loadData() {
        try {
            const savedStaff = JSON.parse(
                localStorage.getItem(STAFF_KEY) || "[]"
            );

            const savedRecords = JSON.parse(
                localStorage.getItem(RECORD_KEY) || "[]"
            );

            staff = Array.isArray(savedStaff) ? savedStaff : [];
            records = Array.isArray(savedRecords) ? savedRecords : [];

        } catch (error) {
            console.error("Could not load teacher attendance data:", error);
            staff = [];
            records = [];
            showMessage("Unable to read saved records.", "error");
        }
    }

    function saveRecords() {
        try {
            localStorage.setItem(RECORD_KEY, JSON.stringify(records));
            return true;
        } catch (error) {
            showMessage("Unable to save. Browser storage may be full.", "error");
            return false;
        }
    }

    function showMessage(text, type = "") {
        message.textContent = text;
        message.className = "teacher-attendance-message";

        if (type) message.classList.add(type);
    }

    function getTeachingStaff() {
        return staff.filter(person =>
            String(person.category || "").toLowerCase() === "teaching" &&
            isActive(person) &&
            getStaffId(person)
        ).sort((a, b) =>
            getStaffName(a).localeCompare(getStaffName(b))
        );
    }

    function getSavedRecord(date) {
        return records.find(record => record.date === date);
    }

    function getSavedTeacher(record, teacher) {
        return record?.teachers?.find(item =>
            item.staffId === getStaffId(teacher)
        );
    }

    function updateStatistics() {
        const counts = {
            Present: 0,
            Late: 0,
            Absent: 0,
            Excused: 0
        };

        currentTeachers.forEach(teacher => {
            if (validStatuses.includes(teacher.status)) {
                counts[teacher.status]++;
            }
        });

        $("teacherTotal").textContent = currentTeachers.length;
        $("teacherPresent").textContent = counts.Present;
        $("teacherLate").textContent = counts.Late;
        $("teacherAbsent").textContent = counts.Absent;
    }

    function renderTeachers() {
        const selectedDate = dateInput.value;

        if (!selectedDate) {
            showMessage("Please select an attendance date.", "error");
            return;
        }

        const teachers = getTeachingStaff();
        const savedRecord = getSavedRecord(selectedDate);

        currentTeachers = teachers.map(teacher => {
            const saved = getSavedTeacher(savedRecord, teacher);

            return {
                staffId: getStaffId(teacher),
                name: getStaffName(teacher),
                status: saved?.status || "Present",
                clockIn: saved?.clockIn || "",
                clockOut: saved?.clockOut || "",
                comment: saved?.comment || ""
            };
        });

        if (currentTeachers.length === 0) {
            attendanceBody.innerHTML = `
                <tr>
                    <td colspan="7" class="teacher-attendance-empty">
                        No active teaching staff found. Register teaching staff first.
                    </td>
                </tr>
            `;

            updateStatistics();

            showMessage("No teaching staff records were found.", "error");
            return;
        }

        attendanceBody.innerHTML = currentTeachers.map((teacher, index) => `
            <tr data-staff-id="${escapeHTML(teacher.staffId)}">
                <td>${index + 1}</td>

                <td><strong>${escapeHTML(teacher.name)}</strong></td>

                <td>${escapeHTML(teacher.staffId)}</td>

                <td>
                    <select class="teacher-status">
                        ${validStatuses.map(status => `
                            <option value="${status}"
                                ${teacher.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>

                <td>
                    <input type="time" class="teacher-clock-in"
                        value="${escapeHTML(teacher.clockIn)}"
                        aria-label="Clock-in time for ${escapeHTML(teacher.name)}">
                </td>

                <td>
                    <input type="time" class="teacher-clock-out"
                        value="${escapeHTML(teacher.clockOut)}"
                        aria-label="Clock-out time for ${escapeHTML(teacher.name)}">
                </td>

                <td>
                    <input type="text" class="teacher-comment"
                        value="${escapeHTML(teacher.comment)}"
                        placeholder="Add comment..."
                        aria-label="Attendance comment for ${escapeHTML(teacher.name)}">
                </td>
            </tr>
        `).join("");

        updateStatistics();

        showMessage(
            savedRecord
                ? "Previously saved attendance loaded. You can update it."
                : `${currentTeachers.length} teaching staff loaded.`,
            "success"
        );
    }

    function readTableValues() {
        const rows = attendanceBody.querySelectorAll("tr[data-staff-id]");

        currentTeachers = Array.from(rows).map(row => ({
            staffId: row.dataset.staffId,
            name: row.cells[1].textContent.trim(),
            status: row.querySelector(".teacher-status").value,
            clockIn: row.querySelector(".teacher-clock-in").value,
            clockOut: row.querySelector(".teacher-clock-out").value,
            comment: row.querySelector(".teacher-comment").value.trim()
        }));

        updateStatistics();
    }

    // Update summary when attendance status changes
    attendanceBody.addEventListener("change", function (event) {
        if (
            event.target.matches(".teacher-status") ||
            event.target.matches(".teacher-clock-in") ||
            event.target.matches(".teacher-clock-out")
        ) {
            readTableValues();
        }
    });

    attendanceBody.addEventListener("input", function (event) {
        if (event.target.matches(".teacher-comment")) {
            readTableValues();
        }
    });

    // Load teachers
    $("loadTeachersAttendance").addEventListener("click", function () {
        renderTeachers();
    });

    // Mark all teachers present
    $("markTeachersPresent").addEventListener("click", function () {
        if (currentTeachers.length === 0) {
            showMessage("Load teaching staff first.", "error");
            return;
        }

        attendanceBody.querySelectorAll(".teacher-status").forEach(select => {
            select.value = "Present";
        });

        readTableValues();
        showMessage("All teachers have been marked present.", "success");
    });

    // Save attendance
    $("saveTeacherAttendance").addEventListener("click", function () {
        const date = dateInput.value;

        if (!date || currentTeachers.length === 0) {
            showMessage("Load teaching staff before saving attendance.", "error");
            return;
        }

        readTableValues();

        // Validate clock-out is not earlier than clock-in
        for (const teacher of currentTeachers) {
            if (
                teacher.clockIn &&
                teacher.clockOut &&
                teacher.clockOut < teacher.clockIn
            ) {
                showMessage(
                    `Clock-out cannot be earlier than clock-in for ${teacher.name}.`,
                    "error"
                );
                return;
            }
        }

        const existingIndex = records.findIndex(record =>
            record.date === date
        );

        const newRecord = {
            date,
            teachers: currentTeachers.map(teacher => ({ ...teacher })),
            updatedAt: new Date().toISOString()
        };

        if (existingIndex >= 0) {
            records[existingIndex] = {
                ...newRecord,
                createdAt: records[existingIndex].createdAt ||
                    new Date().toISOString()
            };
        } else {
            records.push({
                ...newRecord,
                createdAt: new Date().toISOString()
            });
        }

        if (!saveRecords()) return;

        renderHistory();

        showMessage(
            "Teacher attendance saved successfully.",
            "success"
        );
    });

    // Populate teacher history filter
    function populateTeacherFilter() {
        const selectedValue = historyStaff.value;

        const teachers = getTeachingStaff();

        historyStaff.innerHTML = `
            <option value="">All Teachers</option>
            ${teachers.map(teacher => `
                <option value="${escapeHTML(getStaffId(teacher))}">
                    ${escapeHTML(getStaffName(teacher))}
                </option>
            `).join("")}
        `;

        if (teachers.some(teacher => getStaffId(teacher) === selectedValue)) {
            historyStaff.value = selectedValue;
        }
    }

    // Display attendance history
    function renderHistory() {
        const selectedDate = historyDate.value;
        const selectedStaff = historyStaff.value;

        const filteredRecords = records
            .filter(record => !selectedDate || record.date === selectedDate)
            .sort((a, b) => b.date.localeCompare(a.date));

        const historyRows = [];

        filteredRecords.forEach(record => {
            (record.teachers || []).forEach(teacher => {
                if (
                    selectedStaff &&
                    teacher.staffId !== selectedStaff
                ) return;

                historyRows.push({
                    date: record.date,
                    ...teacher
                });
            });
        });

        if (historyRows.length === 0) {
            historyBody.innerHTML = `
                <tr>
                    <td colspan="6" class="teacher-attendance-empty">
                        No matching teacher attendance records found.
                    </td>
                </tr>
            `;
            return;
        }

        historyBody.innerHTML = historyRows.map(teacher => `
            <tr>
                <td>${escapeHTML(teacher.date)}</td>
                <td>${escapeHTML(teacher.name)}</td>
                <td>${escapeHTML(teacher.status)}</td>
                <td>${escapeHTML(teacher.clockIn || "—")}</td>
                <td>${escapeHTML(teacher.clockOut || "—")}</td>
                <td>${escapeHTML(teacher.comment || "—")}</td>
            </tr>
        `).join("");
    }

    $("filterTeacherHistory").addEventListener("click", renderHistory);

    // Initialise
    dateInput.value = todayString();

    loadData();
    populateTeacherFilter();
    updateStatistics();
    renderHistory();

});

/* =========================================================
   UASCMP — NOTICE BOARD MANAGEMENT
   Storage: localStorage
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const noticeForm = document.getElementById("noticeForm");

    // Only run this module on the Notice Board page.
    if (!noticeForm) return;

    const showNoticeFormBtn = document.getElementById("showNoticeForm");
    const cancelNoticeBtn = document.getElementById("cancelNoticeBtn");

    const noticeIdInput = document.getElementById("noticeId");
    const noticeTitleInput = document.getElementById("noticeTitle");
    const noticeCategoryInput = document.getElementById("noticeCategory");
    const noticeAudienceInput = document.getElementById("noticeAudience");
    const noticePriorityInput = document.getElementById("noticePriority");
    const noticePublishDateInput = document.getElementById("noticePublishDate");
    const noticeExpiryDateInput = document.getElementById("noticeExpiryDate");
    const noticeDescriptionInput = document.getElementById("noticeDescription");

    const noticeFormTitle = document.getElementById("noticeFormTitle");
    const saveNoticeBtn = document.getElementById("saveNoticeBtn");
    const noticeFeedback = document.getElementById("noticeFeedback");

    const noticesList = document.getElementById("noticesList");
    const noticeSearch = document.getElementById("noticeSearch");
    const noticeCategoryFilter = document.getElementById("noticeCategoryFilter");
    const noticePriorityFilter = document.getElementById("noticePriorityFilter");

    const totalNotices = document.getElementById("totalNotices");
    const publishedNotices = document.getElementById("publishedNotices");
    const importantNotices = document.getElementById("importantNotices");

    const STORAGE_KEY = "uascmp_notices";

    let notices = [];

    /* -----------------------------------------------------
       DATE HELPERS
    ----------------------------------------------------- */

    function getToday() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(dateString) {
        if (!dateString) return "Not set";

        const date = new Date(dateString + "T00:00:00");

        if (Number.isNaN(date.getTime())) return "Not set";

        return date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function getNoticeStatus(notice) {
        const today = getToday();

        if (notice.publishDate > today) {
            return "Scheduled";
        }

        if (notice.expiryDate && notice.expiryDate < today) {
            return "Expired";
        }

        return "Published";
    }


    /* -----------------------------------------------------
       SAFE HTML OUTPUT
    ----------------------------------------------------- */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }


    /* -----------------------------------------------------
       LOAD AND SAVE NOTICES
    ----------------------------------------------------- */

    function loadNotices() {
        try {
            const savedNotices = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            notices = Array.isArray(savedNotices) ? savedNotices : [];

        } catch (error) {
            console.error("Could not load notices:", error);
            notices = [];
        }
    }

    function saveNotices() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(notices));
            return true;

        } catch (error) {
            console.error("Could not save notices:", error);

            showFeedback(
                "Unable to save. Your browser storage may be full.",
                "error"
            );

            return false;
        }
    }


    /* -----------------------------------------------------
       FEEDBACK MESSAGE
    ----------------------------------------------------- */

    function showFeedback(message, type = "") {
        noticeFeedback.textContent = message;
        noticeFeedback.className = "notice-feedback";

        if (type) {
            noticeFeedback.classList.add(type);
        }
    }


    /* -----------------------------------------------------
       OPEN AND CLOSE FORM
    ----------------------------------------------------- */

    function openNoticeForm() {
        noticeForm.hidden = false;
        noticeTitleInput.focus();

        noticeForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function resetNoticeForm() {
        noticeForm.reset();

        noticeIdInput.value = "";
        noticeFormTitle.textContent = "Create New Notice";
        saveNoticeBtn.textContent = "Publish Notice";

        noticePublishDateInput.value = getToday();

        showFeedback("");
    }

    function closeNoticeForm() {
        noticeForm.hidden = true;
        resetNoticeForm();
    }

    showNoticeFormBtn.addEventListener("click", function () {
        resetNoticeForm();
        openNoticeForm();
    });

    cancelNoticeBtn.addEventListener("click", closeNoticeForm);


    /* -----------------------------------------------------
       CREATE OR UPDATE NOTICE
    ----------------------------------------------------- */

    noticeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const title = noticeTitleInput.value.trim();
        const category = noticeCategoryInput.value;
        const audience = noticeAudienceInput.value;
        const priority = noticePriorityInput.value;
        const publishDate = noticePublishDateInput.value;
        const expiryDate = noticeExpiryDateInput.value;
        const description = noticeDescriptionInput.value.trim();

        if (
            !title ||
            !category ||
            !audience ||
            !priority ||
            !publishDate ||
            !description
        ) {
            showFeedback("Please complete all required fields.", "error");
            return;
        }

        if (expiryDate && expiryDate < publishDate) {
            showFeedback(
                "The expiry date cannot be earlier than the publication date.",
                "error"
            );
            noticeExpiryDateInput.focus();
            return;
        }

        const existingId = noticeIdInput.value;

        if (existingId) {

            const noticeIndex = notices.findIndex(function (notice) {
                return notice.id === existingId;
            });

            if (noticeIndex === -1) {
                showFeedback("This notice could not be found.", "error");
                return;
            }

            const updatedNotice = {
                ...notices[noticeIndex],
                title,
                category,
                audience,
                priority,
                publishDate,
                expiryDate,
                description,
                updatedAt: new Date().toISOString()
            };

            notices[noticeIndex] = updatedNotice;

            if (!saveNotices()) return;

            renderNotices();
            closeNoticeForm();

            alert("Notice updated successfully.");

        } else {

            const newNotice = {
                id: (window.crypto && window.crypto.randomUUID)
                    ? window.crypto.randomUUID()
                    : "notice-" + Date.now() + "-" + Math.floor(Math.random() * 100000),

                title,
                category,
                audience,
                priority,
                publishDate,
                expiryDate,
                description,

                createdAt: new Date().toISOString()
            };

            notices.push(newNotice);

            if (!saveNotices()) {
                notices.pop();
                return;
            }

            renderNotices();
            closeNoticeForm();

            alert("Notice created successfully.");
        }

    });


    /* -----------------------------------------------------
       UPDATE SUMMARY CARDS
    ----------------------------------------------------- */

    function updateSummary() {

        const today = getToday();

        const published = notices.filter(function (notice) {
            return notice.publishDate <= today &&
                (!notice.expiryDate || notice.expiryDate >= today);
        });

        const important = notices.filter(function (notice) {
            return notice.priority === "Important";
        });

        totalNotices.textContent = notices.length;
        publishedNotices.textContent = published.length;
        importantNotices.textContent = important.length;
    }


    /* -----------------------------------------------------
       RENDER NOTICES
    ----------------------------------------------------- */

    function renderNotices() {

        updateSummary();

        const searchTerm = noticeSearch.value.trim().toLowerCase();
        const selectedCategory = noticeCategoryFilter.value;
        const selectedPriority = noticePriorityFilter.value;

        let filteredNotices = notices.filter(function (notice) {

            const searchableText = [
                notice.title,
                notice.description,
                notice.category,
                notice.audience
            ].join(" ").toLowerCase();

            const matchesSearch = searchableText.includes(searchTerm);

            const matchesCategory =
                selectedCategory === "All" ||
                notice.category === selectedCategory;

            const matchesPriority =
                selectedPriority === "All" ||
                notice.priority === selectedPriority;

            return matchesSearch && matchesCategory && matchesPriority;
        });

        // Show the most recently scheduled/published dates first.
        filteredNotices.sort(function (a, b) {
            return b.publishDate.localeCompare(a.publishDate);
        });

        if (filteredNotices.length === 0) {
            noticesList.innerHTML = `
                <div class="empty-notices">
                    <p>No notices match your search or filters.</p>
                </div>
            `;

            return;
        }

        noticesList.innerHTML = filteredNotices.map(function (notice) {

            const status = getNoticeStatus(notice);

            let statusClass = "";

            if (status === "Expired") {
                statusClass = "expired";
            } else if (status === "Scheduled") {
                statusClass = "scheduled";
            }

            const priorityClass =
                notice.priority === "Important" ? "important" : "";

            const cardClass =
                notice.priority === "Important" ? "important-notice" : "";

            return `
                <article class="notice-card ${cardClass}">

                    <div class="notice-card-content">

                        <div class="notice-meta">

                            <span class="notice-tag">
                                ${escapeHTML(notice.category)}
                            </span>

                            <span class="notice-tag ${priorityClass}">
                                ${escapeHTML(notice.priority)}
                            </span>

                            <span class="notice-tag ${statusClass}">
                                ${escapeHTML(status)}
                            </span>

                        </div>

                        <h4>${escapeHTML(notice.title)}</h4>

                        <p class="notice-card-description">${escapeHTML(notice.description)}</p>

                        <div class="notice-details">
                            Audience: ${escapeHTML(notice.audience)}
                            <br>
                            Publication: ${formatDate(notice.publishDate)}
                            <br>
                            Expiry: ${formatDate(notice.expiryDate)}
                        </div>

                    </div>

                    <div class="notice-card-actions">

                        <button
                            type="button"
                            class="edit-notice"
                            data-id="${escapeHTML(notice.id)}">
                            Edit
                        </button>

                        <button
                            type="button"
                            class="delete-notice"
                            data-id="${escapeHTML(notice.id)}">
                            Delete
                        </button>

                    </div>

                </article>
            `;

        }).join("");

    }


    /* -----------------------------------------------------
       EDIT AND DELETE NOTICE
    ----------------------------------------------------- */

    noticesList.addEventListener("click", function (event) {

        const editButton = event.target.closest(".edit-notice");
        const deleteButton = event.target.closest(".delete-notice");

        if (editButton) {

            const notice = notices.find(function (item) {
                return item.id === editButton.dataset.id;
            });

            if (!notice) return;

            noticeIdInput.value = notice.id;

            noticeTitleInput.value = notice.title;
            noticeCategoryInput.value = notice.category;
            noticeAudienceInput.value = notice.audience;
            noticePriorityInput.value = notice.priority;

            noticePublishDateInput.value = notice.publishDate;
            noticeExpiryDateInput.value = notice.expiryDate || "";

            noticeDescriptionInput.value = notice.description;

            noticeFormTitle.textContent = "Edit School Notice";
            saveNoticeBtn.textContent = "Update Notice";

            showFeedback("");
            openNoticeForm();

            return;
        }

        if (deleteButton) {

            const noticeId = deleteButton.dataset.id;

            const notice = notices.find(function (item) {
                return item.id === noticeId;
            });

            if (!notice) return;

            const confirmed = confirm(
                `Are you sure you want to delete "${notice.title}"?`
            );

            if (!confirmed) return;

            const previousNotices = [...notices];

            notices = notices.filter(function (item) {
                return item.id !== noticeId;
            });

            if (!saveNotices()) {
                notices = previousNotices;
                return;
            }

            renderNotices();

            alert("Notice deleted successfully.");
        }

    });


    /* -----------------------------------------------------
       SEARCH AND FILTERS
    ----------------------------------------------------- */

    noticeSearch.addEventListener("input", renderNotices);

    noticeCategoryFilter.addEventListener("change", renderNotices);

    noticePriorityFilter.addEventListener("change", renderNotices);


    /* -----------------------------------------------------
       INITIALISE NOTICE BOARD
    ----------------------------------------------------- */

    loadNotices();

    noticePublishDateInput.value = getToday();

    renderNotices();

});

/* =========================================================
   UASCMP — MAIN DASHBOARD DATA CONNECTION
========================================================= */

(function () {
    const dashboard = document.getElementById("totalStudentsCount");

    // Run only on the main dashboard
    if (!dashboard) return;

    const STORAGE_KEYS = {
        students: "uascmp_students",
        staff: "uascmp_staff",
        attendance: "uascmp_attendance",
        notices: "uascmp_notices"
    };

    function getRecords(key) {
        try {
            const records = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(records) ? records : [];
        } catch (error) {
            console.error("Could not read:", key, error);
            return [];
        }
    }

    function isActive(record) {
        const status = String(record.status || "Active").toLowerCase();

        return ![
            "inactive",
            "withdrawn",
            "deactivated",
            "deleted"
        ].includes(status);
    }

    function updateStatistics() {
        const students = getRecords(STORAGE_KEYS.students);
        const staff = getRecords(STORAGE_KEYS.staff);
        const attendance = getRecords(STORAGE_KEYS.attendance);

        const activeStudents = students.filter(isActive);

        const teachingStaff = staff.filter(person => {
            const type = String(
                person.staffType || person.category || ""
            ).toLowerCase();

            return isActive(person) &&
                (type === "teaching" ||
                 type === "teacher" ||
                 type === "teaching staff");
        });

        const today = new Date().toLocaleDateString("en-CA");

        let presentToday = 0;

        attendance.forEach(record => {
            if (record.date !== today || !Array.isArray(record.students)) {
                return;
            }

            presentToday += record.students.filter(student => {
                const status = String(student.status || "").toLowerCase();
                return status === "present" || status === "late";
            }).length;
        });

        document.getElementById("totalStudentsCount").textContent =
            activeStudents.length;

        document.getElementById("teachingStaffCount").textContent =
            teachingStaff.length;

        document.getElementById("presentTodayCount").textContent =
            presentToday;

        const classCount = document.getElementById("classCount");
        if (classCount) classCount.textContent = "13";
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    function updateAnnouncements() {
        const container = document.getElementById("latestAnnouncements");
        if (!container) return;

        const notices = getRecords(STORAGE_KEYS.notices);
        const today = new Date().toLocaleDateString("en-CA");

        const publishedNotices = notices
            .filter(notice => {
                const publishDate = notice.publishDate || "";
                const expiryDate = notice.expiryDate || "";

                return publishDate <= today &&
                    (!expiryDate || expiryDate >= today);
            })
            .sort((a, b) => {
                return String(b.publishDate || "").localeCompare(
                    String(a.publishDate || "")
                );
            })
            .slice(0, 5);

        if (publishedNotices.length === 0) {
            container.innerHTML = `
                <div class="empty-activity">
                    <span>📢</span>
                    <p>No announcements available yet.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = publishedNotices.map(notice => `
            <div class="dashboard-announcement">
                <div class="announcement-top">
                    <span class="announcement-category">
                        ${escapeHTML(notice.category || "General")}
                    </span>
                    <span class="announcement-priority">
                        ${escapeHTML(notice.priority || "Normal")}
                    </span>
                </div>

                <h3>${escapeHTML(notice.title || "Untitled announcement")}</h3>

                <p>${escapeHTML(notice.description || "")}</p>

                <small>
                    Published: ${escapeHTML(notice.publishDate || "Not specified")}
                </small>
            </div>
        `).join("");
    }

    function refreshDashboard() {
        updateStatistics();
        updateAnnouncements();
    }

    // Initial dashboard update
    refreshDashboard();

    // Update when records change in another browser tab
    window.addEventListener("storage", function (event) {
        if (Object.values(STORAGE_KEYS).includes(event.key)) {
            refreshDashboard();
        }
    });

    // Update when returning to the dashboard
    window.addEventListener("focus", refreshDashboard);

})();

/* =========================================================
   UASCMP — REPORT CARDS MODULE
========================================================= */

(function () {
    const selectionForm = document.getElementById("reportSelectionForm");

    // Run only on the Report Cards page
    if (!selectionForm) return;

    const STUDENT_KEY = "uascmp_students";
    const REPORT_KEY = "uascmp_reports";

    const classSelect = document.getElementById("reportClass");
    const studentSelect = document.getElementById("reportStudent");
    const yearInput = document.getElementById("reportYear");
    const termSelect = document.getElementById("reportTerm");
    const resultsBody = document.getElementById("resultsTableBody");
    const studentInfo = document.getElementById("reportStudentInformation");

    const saveButton = document.getElementById("saveReportBtn");
    const printButton = document.getElementById("printReportBtn");
    const feedback = document.getElementById("reportFeedback");

    const averageDisplay = document.getElementById("reportAverage");
    const overallGradeDisplay = document.getElementById("reportOverallGrade");
    const savedReportsBody = document.getElementById("savedReportsBody");

    const subjects = [
        "English Language",
        "Mathematics",
        "Science",
        "Computing",
        "Ghanaian Language",
        "Religious and Moral Education",
        "Our World Our People",
        "Creative Arts",
        "Career Technology",
        "French"
    ];

    let students = [];
    let currentStudent = null;
    let currentReport = null;

    // Read saved records safely
    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage reading error:", error);
            return [];
        }
    }

    function saveStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function getStudentName(student) {
        return [
            student.firstName,
            student.middleName,
            student.surname
        ].filter(Boolean).join(" ");
    }

    function getStudentClass(student) {
        return student.studentClass ||
            student.className ||
            student.currentClass ||
            student.class ||
            student.grade ||
            "";
    }

    function getGrade(score) {
        if (score >= 80) return "A";
        if (score >= 70) return "B";
        if (score >= 60) return "C";
        if (score >= 50) return "D";
        if (score >= 40) return "E";
        return "F";
    }

    function showFeedback(message, type) {
        feedback.textContent = message;
        feedback.className = type;
    }

    // Load registered students
    function loadStudents() {
        students = readStorage(STUDENT_KEY).filter(student => {
            return String(student.status || "Active").toLowerCase() === "active";
        });

        document.getElementById("reportTotalStudents").textContent =
            students.length;

        populateClassFilter();
        populateStudentFilter();
    }

    // Populate class selector from registered students
    function populateClassFilter() {
        const registeredClasses = [
            ...new Set(students.map(getStudentClass).filter(Boolean))
        ].sort();

        const currentValue = classSelect.value;

        classSelect.innerHTML = '<option value="">Choose class</option>';

        registeredClasses.forEach(className => {
            const option = document.createElement("option");
            option.value = className;
            option.textContent = className;
            classSelect.appendChild(option);
        });

        if (registeredClasses.includes(currentValue)) {
            classSelect.value = currentValue;
        }
    }

    // Populate students according to selected class
    function populateStudentFilter() {
        const selectedClass = classSelect.value;

        const filteredStudents = students.filter(student => {
            return getStudentClass(student) === selectedClass;
        });

        studentSelect.innerHTML =
            '<option value="">Choose student</option>';

        filteredStudents.forEach(student => {
            const option = document.createElement("option");
            option.value = student.id;
            option.textContent =
                `${getStudentName(student)} (${student.admissionNumber || "No admission number"})`;

            studentSelect.appendChild(option);
        });
    }

    classSelect.addEventListener("change", function () {
        populateStudentFilter();
        clearReportForm();
    });

    // Clear report entry area
    function clearReportForm() {
        currentStudent = null;
        currentReport = null;

        studentInfo.innerHTML =
            "<p>Select a student above to begin entering results.</p>";

        resultsBody.innerHTML = `
            <tr>
                <td colspan="5">Select a student to load the results table.</td>
            </tr>
        `;

        averageDisplay.textContent = "0%";
        overallGradeDisplay.textContent = "-";

        document.getElementById("teacherRemarks").value = "";
        document.getElementById("headteacherRemarks").value = "";

        showFeedback("", "");
    }

    // Generate subject score rows
    function createResultsTable(report = null) {
        resultsBody.innerHTML = "";

        subjects.forEach(subject => {
            const savedSubject = report?.results?.find(
                item => item.subject === subject
            );

            const ca = savedSubject?.ca ?? "";
            const exam = savedSubject?.exam ?? "";

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(subject)}</td>

                <td>
                    <input
                        type="number"
                        class="ca-score"
                        min="0"
                        max="40"
                        step="1"
                        value="${escapeHTML(ca)}"
                        aria-label="${escapeHTML(subject)} CA score"
                    >
                </td>

                <td>
                    <input
                        type="number"
                        class="exam-score"
                        min="0"
                        max="60"
                        step="1"
                        value="${escapeHTML(exam)}"
                        aria-label="${escapeHTML(subject)} examination score"
                    >
                </td>

                <td class="report-total">-</td>
                <td class="report-grade">-</td>
            `;

            resultsBody.appendChild(row);
        });

        resultsBody.querySelectorAll("input").forEach(input => {
            input.addEventListener("input", calculateResults);
        });

        calculateResults();
    }

    // Calculate totals and averages
    function calculateResults() {
        const rows = [...resultsBody.querySelectorAll("tr")];

        let totalScores = 0;
        let completedSubjects = 0;

        rows.forEach(row => {
            const caInput = row.querySelector(".ca-score");
            const examInput = row.querySelector(".exam-score");

            if (!caInput || !examInput) return;

            const ca = caInput.value === "" ? null : Number(caInput.value);
            const exam = examInput.value === "" ? null : Number(examInput.value);

            const totalCell = row.querySelector(".report-total");
            const gradeCell = row.querySelector(".report-grade");

            if (ca === null || exam === null) {
                totalCell.textContent = "-";
                gradeCell.textContent = "-";
                return;
            }

            if (
                !Number.isFinite(ca) ||
                !Number.isFinite(exam) ||
                ca < 0 || ca > 40 ||
                exam < 0 || exam > 60
            ) {
                totalCell.textContent = "Invalid";
                gradeCell.textContent = "-";
                return;
            }

            const total = ca + exam;

            totalCell.textContent = total;
            gradeCell.textContent = getGrade(total);

            totalScores += total;
            completedSubjects++;
        });

        const average = completedSubjects
            ? totalScores / completedSubjects
            : 0;

        averageDisplay.textContent = `${average.toFixed(1)}%`;

        overallGradeDisplay.textContent = completedSubjects
            ? getGrade(average)
            : "-";

        return {
            average: Number(average.toFixed(1)),
            overallGrade: completedSubjects ? getGrade(average) : "-",
            completedSubjects
        };
    }

    // Load a selected student's report
    selectionForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const studentId = studentSelect.value;
        const selectedStudent = students.find(
            student => String(student.id) === String(studentId)
        );

        if (!selectedStudent) {
            showFeedback("Please select a valid student.", "error");
            return;
        }

        if (!yearInput.value.trim() || !termSelect.value) {
            showFeedback("Please select the academic year and term.", "error");
            return;
        }

        currentStudent = selectedStudent;
        currentReport = null;

        const reports = readStorage(REPORT_KEY);

        const existingReport = reports.find(report =>
            String(report.studentId) === String(selectedStudent.id) &&
            report.academicYear === yearInput.value.trim() &&
            report.term === termSelect.value
        );

        if (existingReport) {
            currentReport = existingReport;

            document.getElementById("teacherRemarks").value =
                existingReport.teacherRemarks || "";

            document.getElementById("headteacherRemarks").value =
                existingReport.headteacherRemarks || "";
        } else {
            document.getElementById("teacherRemarks").value = "";
            document.getElementById("headteacherRemarks").value = "";
        }

        studentInfo.innerHTML = `
            <p>
                <strong>Student:</strong> ${escapeHTML(getStudentName(selectedStudent))}
                &nbsp; | &nbsp;
                <strong>Admission No:</strong> ${escapeHTML(selectedStudent.admissionNumber || "-")}
                &nbsp; | &nbsp;
                <strong>Class:</strong> ${escapeHTML(getStudentClass(selectedStudent))}
            </p>
        `;

        createResultsTable(existingReport);

        showFeedback(
            existingReport
                ? "Existing report loaded. You can update it."
                : "Student loaded. You can now enter scores.",
            "success"
        );
    });

    // Collect and validate entered scores
    function collectResults() {
        const results = [];

        const rows = [...resultsBody.querySelectorAll("tr")];

        for (const row of rows) {
            const caInput = row.querySelector(".ca-score");
            const examInput = row.querySelector(".exam-score");

            if (!caInput || !examInput) continue;

            if (caInput.value === "" || examInput.value === "") {
                showFeedback("Please enter both scores for every subject.", "error");
                return null;
            }

            const ca = Number(caInput.value);
            const exam = Number(examInput.value);

            if (
                !Number.isFinite(ca) ||
                !Number.isFinite(exam) ||
                ca < 0 || ca > 50 ||
                exam < 0 || exam > 50
            ) {
                showFeedback("CA must be 0–50 and examination must be 0–50.", "error");
                return null;
            }

            const subject = row.cells[0].textContent;
            const total = ca + exam;

            results.push({
                subject,
                ca,
                exam,
                total,
                grade: getGrade(total)
            });
        }

        return results;
    }

    // Save report
    saveButton.addEventListener("click", function () {
        if (!currentStudent) {
            showFeedback("Please load a student first.", "error");
            return;
        }

        const results = collectResults();
        if (!results) return;

        const totalScores = results.reduce(
            (sum, item) => sum + item.total, 0
        );

        const average = totalScores / results.length;

        const reports = readStorage(REPORT_KEY);

        const report = {
            id: currentReport?.id ||
                (crypto.randomUUID
                    ? crypto.randomUUID()
                    : `report-${Date.now()}`),

            studentId: currentStudent.id,
            studentName: getStudentName(currentStudent),
            admissionNumber: currentStudent.admissionNumber || "",
            studentClass: getStudentClass(currentStudent),

            academicYear: yearInput.value.trim(),
            term: termSelect.value,

            results,
            average: Number(average.toFixed(1)),
            overallGrade: getGrade(average),

            teacherRemarks:
                document.getElementById("teacherRemarks").value.trim(),

            headteacherRemarks:
                document.getElementById("headteacherRemarks").value.trim(),

            updatedAt: new Date().toISOString()
        };

        const existingIndex = reports.findIndex(item =>
            String(item.studentId) === String(report.studentId) &&
            item.academicYear === report.academicYear &&
            item.term === report.term
        );

        if (existingIndex >= 0) {
            reports[existingIndex] = report;
        } else {
            reports.push(report);
        }

        try {
            saveStorage(REPORT_KEY, reports);
            currentReport = report;

            renderSavedReports();

            document.getElementById("reportsRecorded").textContent =
                reports.length;

            showFeedback("Student report saved successfully.", "success");
        } catch (error) {
            console.error(error);
            showFeedback("Could not save report. Browser storage may be full.", "error");
        }
    });

    // Display saved reports
    function renderSavedReports() {
        const reports = readStorage(REPORT_KEY);

        document.getElementById("reportsRecorded").textContent =
            reports.length;

        if (!reports.length) {
            savedReportsBody.innerHTML = `
                <tr><td colspan="6">No reports saved yet.</td></tr>
            `;
            return;
        }

        savedReportsBody.innerHTML = reports
            .slice()
            .sort((a, b) =>
                String(b.updatedAt || "").localeCompare(
                    String(a.updatedAt || "")
                )
            )
            .map(report => `
                <tr>
                    <td>${escapeHTML(report.studentName)}</td>
                    <td>${escapeHTML(report.studentClass)}</td>
                    <td>${escapeHTML(report.academicYear)}</td>
                    <td>${escapeHTML(report.term)}</td>
                    <td>${escapeHTML(report.average)}%</td>
                    <td>
                        <button
                            type="button"
                            class="saved-report-action"
                            data-report-id="${escapeHTML(report.id)}"
                        >
                            View
                        </button>
                    </td>
                </tr>
            `).join("");
    }

    // Open a saved report for editing or printing
    savedReportsBody.addEventListener("click", function (event) {
        const button = event.target.closest("[data-report-id]");
        if (!button) return;

        const reportId = button.dataset.reportId;

        const report = readStorage(REPORT_KEY).find(item =>
            String(item.id) === String(reportId)
        );

        if (!report) return;

        const student = students.find(item =>
            String(item.id) === String(report.studentId)
        );

        if (!student) {
            showFeedback("This student is no longer in the active student list.", "error");
            return;
        }

        currentStudent = student;
        currentReport = report;

        classSelect.value = getStudentClass(student);
        populateStudentFilter();

        studentSelect.value = String(student.id);
        yearInput.value = report.academicYear;
        termSelect.value = report.term;

        studentInfo.innerHTML = `
            <p>
                <strong>Student:</strong> ${escapeHTML(getStudentName(student))}
                &nbsp; | &nbsp;
                <strong>Admission No:</strong> ${escapeHTML(student.admissionNumber || "-")}
                &nbsp; | &nbsp;
                <strong>Class:</strong> ${escapeHTML(getStudentClass(student))}
            </p>
        `;

        document.getElementById("teacherRemarks").value =
            report.teacherRemarks || "";

        document.getElementById("headteacherRemarks").value =
            report.headteacherRemarks || "";

        createResultsTable(report);

        showFeedback("Saved report loaded successfully.", "success");

        selectionForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Print current report
    printButton.addEventListener("click", function () {
        if (!currentStudent) {
            showFeedback("Please load a student report before printing.", "error");
            return;
        }

        const results = collectResults();
        if (!results) return;

        const summary = calculateResults();

        if (summary.completedSubjects !== subjects.length) {
            showFeedback("Complete all subject scores before printing.", "error");
            return;
        }

        const studentName = getStudentName(currentStudent);

        const rows = results.map(item => `
            <tr>
                <td>${escapeHTML(item.subject)}</td>
                <td>${item.ca}</td>
                <td>${item.exam}</td>
                <td>${item.total}</td>
                <td>${item.grade}</td>
            </tr>
        `).join("");

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            showFeedback("Please allow pop-ups to print the report.", "error");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Student Report Card</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 35px;
                        color: #222;
                    }
                    h1, h2, p { text-align: center; }
                    h1 { color: #4C1D95; margin-bottom: 5px; }
                    .details { margin: 25px 0; }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 20px;
                    }
                    th, td {
                        border: 1px solid #ccc;
                        padding: 10px;
                        text-align: left;
                    }
                    th { background: #f0e9ff; }
                    .remarks { margin-top: 25px; }
                    .signatures {
                        display: flex;
                        justify-content: space-between;
                        margin-top: 60px;
                    }
                    @media print {
                        body { padding: 10px; }
                    }
                </style>
            </head>
            <body>
                <h1>UNIQUE ASSURANCE SCHOOL COMPLEX</h1>
                <h2>STUDENT ACADEMIC REPORT</h2>

                <div class="details">
                    <p><strong>Student:</strong> ${escapeHTML(studentName)}</p>
                    <p><strong>Admission Number:</strong> ${escapeHTML(currentStudent.admissionNumber || "-")}</p>
                    <p><strong>Class:</strong> ${escapeHTML(getStudentClass(currentStudent))}</p>
                    <p><strong>Academic Year:</strong> ${escapeHTML(yearInput.value)}</p>
                    <p><strong>Term:</strong> ${escapeHTML(termSelect.value)}</p>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>CA / 40</th>
                            <th>Exam / 60</th>
                            <th>Total / 100</th>
                            <th>Grade</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>

                <h3>Average: ${summary.average}%</h3>
                <h3>Overall Grade: ${summary.overallGrade}</h3>

                <div class="remarks">
                    <p><strong>Class Teacher's Remarks:</strong></p>
                    <p>${escapeHTML(document.getElementById("teacherRemarks").value)}</p>

                    <p><strong>Headteacher's Remarks:</strong></p>
                    <p>${escapeHTML(document.getElementById("headteacherRemarks").value)}</p>
                </div>

                <div class="signatures">
                    <p>____________________<br>Class Teacher</p>
                    <p>____________________<br>Headteacher</p>
                </div>

                <script>
                    window.onload = function () {
                        window.print();
                    };
                <\/script>
            </body>
            </html>
        `);

        printWindow.document.close();
    });

    // Academic period display
    function loadAcademicPeriod() {
        const period = readStorage("uascmp_academic_period");

        const yearDisplay = document.getElementById("reportAcademicYear");
        const termDisplay = document.getElementById("reportAcademicTerm");

        const now = new Date();
        const defaultYear = `${now.getFullYear()}/${now.getFullYear() + 1}`;

        yearInput.value = defaultYear;
        yearDisplay.textContent = defaultYear;

        if (period.length) {
            const savedPeriod = period[0];

            if (savedPeriod.academicYear) {
                yearInput.value = savedPeriod.academicYear;
                yearDisplay.textContent = savedPeriod.academicYear;
            }

            if (savedPeriod.academicTerm) {
                termSelect.value = savedPeriod.academicTerm;
                termDisplay.textContent = savedPeriod.academicTerm;
            }
        } else {
            termDisplay.textContent = "Select term";
        }
    }

    // Initial setup
    loadStudents();
    loadAcademicPeriod();
    renderSavedReports();

})();

/* =========================================================
   UASCMP - FEES & PAYMENTS MODULE
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const paymentForm = document.getElementById("feePaymentForm");

    // Only run on the Fees & Payments page
    if (!paymentForm) return;

    const STORAGE = {
        students: "uascmp_students",
        accounts: "uascmp_fee_accounts",
        payments: "uascmp_fee_payments"
    };

    const getData = (key) => {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    };

    const saveData = (key, data) => {
        localStorage.setItem(key, JSON.stringify(data));
    };

    const students = getData(STORAGE.students);

    const classSelect = document.getElementById("feeStudentClass");
    const studentSelect = document.getElementById("feeStudent");
    const yearInput = document.getElementById("feeAcademicYear");
    const termSelect = document.getElementById("feeAcademicTerm");
    const amountDueInput = document.getElementById("feeAmountDue");
    const amountPaidInput = document.getElementById("feeAmountPaid");
    const paymentDateInput = document.getElementById("feePaymentDate");
    const feedback = document.getElementById("feePaymentFeedback");

    const money = (amount) =>
        "GH₵ " + Number(amount || 0).toLocaleString("en-GH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const escapeHTML = (value) =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const getStudentName = (student) =>
        [
            student.firstName,
            student.middleName,
            student.surname
        ].filter(Boolean).join(" ");

    const getStudentClass = (student) =>
        student.studentClass || student.class || "";

    const getAdmissionNumber = (student) =>
        student.admissionNumber || student.id || "";

    const isActive = (student) =>
        String(student.status || "Active").toLowerCase() === "active";

    const getAccountKey = (studentId, year, term, feeType) =>
        [studentId, year, term, feeType].join("|");

    // Set today's date
    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    if (paymentDateInput) {
        paymentDateInput.value = localDate;
    }

    // Populate class dropdown
    const activeStudents = students.filter(isActive);

    const classes = [...new Set(
        activeStudents.map(getStudentClass).filter(Boolean)
    )].sort();

    classSelect.innerHTML =
        '<option value="">Select class</option>' +
        classes.map(className =>
            `<option value="${escapeHTML(className)}">${escapeHTML(className)}</option>`
        ).join("");

    // Populate students when class changes
    classSelect.addEventListener("change", function () {

        const selectedClass = this.value;

        const matchingStudents = activeStudents.filter(student =>
            getStudentClass(student) === selectedClass
        );

        studentSelect.innerHTML =
            '<option value="">Select student</option>' +
            matchingStudents.map(student =>
                `<option value="${escapeHTML(student.id)}">
                    ${escapeHTML(getStudentName(student))}
                </option>`
            ).join("");

    });

    // Load academic period if available
    try {
        const period = JSON.parse(
            localStorage.getItem("uascmp_academic_period")
        );

        if (period && !Array.isArray(period)) {
            if (period.year) yearInput.value = period.year;
            if (period.academicYear) yearInput.value = period.academicYear;

            if (period.term) {
                const option = [...termSelect.options].find(
                    item => item.value.toLowerCase() ===
                        String(period.term).toLowerCase()
                );

                if (option) termSelect.value = option.value;
            }
        }
    } catch (error) {
        console.warn("Academic period could not be loaded.", error);
    }

    // Display feedback
    function showFeedback(message, type) {
        feedback.textContent = message;
        feedback.className = type;
    }

    // Render financial statistics
    function renderStatistics() {

        const accounts = getData(STORAGE.accounts);
        const payments = getData(STORAGE.payments);

        const totalCollected = payments.reduce(
            (sum, payment) => sum + Number(payment.amountPaid || 0), 0
        );

        const outstanding = accounts.reduce(
            (sum, account) => sum + Math.max(
                0,
                Number(account.amountDue || 0) -
                Number(account.amountPaid || 0)
            ),
            0
        );

        const studentsOwing = new Set(
            accounts
                .filter(account =>
                    Number(account.amountDue || 0) >
                    Number(account.amountPaid || 0)
                )
                .map(account => account.studentId)
        );

        const todayPayments = payments.filter(
            payment => payment.paymentDate === localDate
        ).length;

        document.getElementById("totalFeesCollected").textContent =
            money(totalCollected);

        document.getElementById("outstandingFees").textContent =
            money(outstanding);

        document.getElementById("paymentsToday").textContent =
            todayPayments;

        document.getElementById("studentsWithBalances").textContent =
            studentsOwing.size;
    }

    // Render payment history
    function renderPayments() {

        const payments = getData(STORAGE.payments)
            .slice()
            .reverse();

        const tbody = document.getElementById("feePaymentsTableBody");

        if (!payments.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8">No payment records available.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = payments.map(payment => `
            <tr>
                <td>${escapeHTML(payment.receiptNumber)}</td>
                <td>${escapeHTML(payment.studentName)}</td>
                <td>${escapeHTML(payment.studentClass)}</td>
                <td>${escapeHTML(payment.feeType)}</td>
                <td>${money(payment.amountPaid)}</td>
                <td>${escapeHTML(payment.paymentDate)}</td>
                <td>${escapeHTML(payment.paymentMethod)}</td>
                <td>
                    <button type="button"
                        data-receipt="${escapeHTML(payment.id)}">
                        Receipt
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // Render outstanding balances
    function renderBalances() {

        const accounts = getData(STORAGE.accounts);
        const tbody = document.getElementById("feeBalancesTableBody");

        const owingAccounts = accounts.filter(account =>
            Number(account.amountDue || 0) >
            Number(account.amountPaid || 0)
        );

        if (!owingAccounts.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">No outstanding balances available.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = owingAccounts.map(account => `
            <tr>
                <td>${escapeHTML(account.studentName)}</td>
                <td>${escapeHTML(account.admissionNumber)}</td>
                <td>${escapeHTML(account.studentClass)}</td>
                <td>${money(account.amountDue)}</td>
                <td>${money(account.amountPaid)}</td>
                <td><strong>${money(
                    account.amountDue - account.amountPaid
                )}</strong></td>
            </tr>
        `).join("");
    }

    function refreshFeesPage() {
        renderStatistics();
        renderPayments();
        renderBalances();
    }

    // Record a payment
    paymentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const studentId = studentSelect.value;

        const student = students.find(item =>
            String(item.id) === String(studentId)
        );

        if (!student) {
            showFeedback("Please select a valid student.", "error");
            return;
        }

        const year = yearInput.value.trim();
        const term = termSelect.value;
        const feeType = document.getElementById("feeType").value;

        const amountDue = Number(amountDueInput.value);
        const amountPaid = Number(amountPaidInput.value);

        const paymentDate = paymentDateInput.value;
        const paymentMethod =
            document.getElementById("feePaymentMethod").value;

        if (!year || !term || !feeType || !paymentDate || !paymentMethod) {
            showFeedback("Please complete all required fields.", "error");
            return;
        }

        if (
            !Number.isFinite(amountDue) ||
            !Number.isFinite(amountPaid) ||
            amountDue <= 0 ||
            amountPaid <= 0
        ) {
            showFeedback("Enter valid amounts greater than zero.", "error");
            return;
        }

        if (amountPaid > amountDue) {
            showFeedback(
                "The payment cannot be greater than the total amount due.",
                "error"
            );
            return;
        }

        const accounts = getData(STORAGE.accounts);
        const payments = getData(STORAGE.payments);

        const accountKey = getAccountKey(
            studentId, year, term, feeType
        );

        let account = accounts.find(item =>
            item.accountKey === accountKey
        );

        if (account) {

            const remainingBalance =
                Number(account.amountDue) - Number(account.amountPaid);

            if (Math.abs(Number(account.amountDue) - amountDue) > 0.009) {
                showFeedback(
                    "The amount due differs from the existing fee record. Please enter the original total fee.",
                    "error"
                );
                return;
            }

            if (amountPaid > remainingBalance) {
                showFeedback(
                    "This payment exceeds the student's remaining balance.",
                    "error"
                );
                return;
            }

            account.amountPaid =
                Number(account.amountPaid) + amountPaid;

        } else {

            account = {
                id: "ACC-" + Date.now(),
                accountKey,
                studentId: student.id,
                studentName: getStudentName(student),
                admissionNumber: getAdmissionNumber(student),
                studentClass: getStudentClass(student),
                academicYear: year,
                academicTerm: term,
                feeType,
                amountDue,
                amountPaid
            };

            accounts.push(account);
        }

        const receiptNumber =
            "UA-" + Date.now().toString().slice(-8);

        const payment = {
            id: (typeof crypto !== "undefined" && crypto.randomUUID)
                ? crypto.randomUUID()
                : "PAY-" + Date.now(),

            receiptNumber,
            accountKey,
            studentId: student.id,
            studentName: getStudentName(student),
            admissionNumber: getAdmissionNumber(student),
            studentClass: getStudentClass(student),
            academicYear: year,
            academicTerm: term,
            feeType,
            amountDue,
            amountPaid,
            paymentDate,
            paymentMethod,
            reference: document.getElementById("feeReference").value.trim(),
            notes: document.getElementById("feePaymentNotes").value.trim()
        };

        payments.push(payment);

        saveData(STORAGE.accounts, accounts);
        saveData(STORAGE.payments, payments);

        refreshFeesPage();

        showFeedback(
            "Payment recorded successfully. Receipt: " + receiptNumber,
            "success"
        );

        paymentForm.reset();

        paymentDateInput.value = localDate;
        studentSelect.innerHTML =
            '<option value="">Select student</option>';

    });

    // Generate and print receipt
    function printReceipt(paymentId) {

        const payments = getData(STORAGE.payments);

        const payment = payments.find(item =>
            String(item.id) === String(paymentId)
        );

        if (!payment) return;

        const accounts = getData(STORAGE.accounts);

        const account = accounts.find(item =>
            item.accountKey === payment.accountKey
        );

        const balance = account
            ? Math.max(
                0,
                Number(account.amountDue) - Number(account.amountPaid)
            )
            : 0;

        const receiptWindow = window.open("", "_blank");

        if (!receiptWindow) {
            showFeedback(
                "Please allow pop-ups to print receipts.",
                "error"
            );
            return;
        }

        receiptWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Payment Receipt - ${escapeHTML(payment.receiptNumber)}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 35px;
                        color: #333;
                    }
                    .receipt {
                        max-width: 650px;
                        margin: auto;
                        border: 1px solid #ddd;
                        padding: 30px;
                    }
                    h1, h2, p {
                        text-align: center;
                    }
                    h1 {
                        color: #6D28D9;
                        margin-bottom: 5px;
                    }
                    .details {
                        margin-top: 25px;
                    }
                    .details p {
                        display: flex;
                        justify-content: space-between;
                        text-align: left;
                        border-bottom: 1px solid #eee;
                        padding: 9px 0;
                    }
                    .amount {
                        font-size: 22px;
                        font-weight: bold;
                        color: #6D28D9;
                    }
                    .footer {
                        margin-top: 30px;
                        font-size: 12px;
                    }
                    @media print {
                        body { padding: 0; }
                        .receipt { border: none; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <h1>UNIQUE ASSURANCE SCHOOL COMPLEX</h1>
                    <p>OFFICIAL PAYMENT RECEIPT</p>

                    <hr>

                    <div class="details">
                        <p><strong>Receipt Number</strong>
                           <span>${escapeHTML(payment.receiptNumber)}</span></p>

                        <p><strong>Student</strong>
                           <span>${escapeHTML(payment.studentName)}</span></p>

                        <p><strong>Admission Number</strong>
                           <span>${escapeHTML(payment.admissionNumber)}</span></p>

                        <p><strong>Class</strong>
                           <span>${escapeHTML(payment.studentClass)}</span></p>

                        <p><strong>Academic Year</strong>
                           <span>${escapeHTML(payment.academicYear)}</span></p>

                        <p><strong>Term</strong>
                           <span>${escapeHTML(payment.academicTerm)}</span></p>

                        <p><strong>Fee Type</strong>
                           <span>${escapeHTML(payment.feeType)}</span></p>

                        <p><strong>Payment Date</strong>
                           <span>${escapeHTML(payment.paymentDate)}</span></p>

                        <p><strong>Payment Method</strong>
                           <span>${escapeHTML(payment.paymentMethod)}</span></p>

                        <p><strong>Amount Paid</strong>
                           <span class="amount">${money(payment.amountPaid)}</span></p>

                        <p><strong>Outstanding Balance</strong>
                           <span>${money(balance)}</span></p>

                        <p><strong>Reference</strong>
                           <span>${escapeHTML(payment.reference || "N/A")}</span></p>
                    </div>

                    <div class="footer">
                        <p>Thank you for your payment.</p>
                        <p>UASCMP · Developed by DE IT SOLUTIONS</p>
                    </div>
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                    };
                <\/script>
            </body>
            </html>
        `);

        receiptWindow.document.close();
    }

    // Receipt button actions
    document.getElementById("feePaymentsTableBody")
        .addEventListener("click", function (event) {

            const button = event.target.closest("button[data-receipt]");

            if (!button) return;

            printReceipt(button.dataset.receipt);
        });

    // Initial page load
    refreshFeesPage();

});

/* =========================================================
   UASCMP — SETTINGS MODULE JAVASCRIPT
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {

        const settingsPage = document.getElementById("schoolSettingsForm");

        // Only run on the Settings page.
        if (!settingsPage) return;

        const STORAGE_KEY = "uascmp_settings";

        function readSettings() {
            try {
                return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
            } catch (error) {
                return {};
            }
        }

        function saveSettings(settings) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        }

        function showFeedback(elementId, message, success = true) {
            const element = document.getElementById(elementId);

            if (!element) return;

            element.textContent = message;
            element.className = success
                ? "settings-feedback-success"
                : "settings-feedback-error";
        }

        function getValue(id) {
            const element = document.getElementById(id);
            return element ? element.value.trim() : "";
        }

        function setValue(id, value) {
            const element = document.getElementById(id);

            if (element && value !== undefined && value !== null) {
                element.value = value;
            }
        }


        // ==========================================
        // 1. SETTINGS CATEGORY TABS
        // ==========================================

        const settingsTabs = document.querySelectorAll(".settings-tab");
        const settingsSections = document.querySelectorAll(".settings-section");

        settingsTabs.forEach(function (tab) {

            tab.addEventListener("click", function () {

                const sectionId = tab.dataset.section;
                const targetSection = document.getElementById(sectionId);

                if (!targetSection) return;

                settingsTabs.forEach(function (item) {
                    item.classList.remove("active");
                });

                settingsSections.forEach(function (section) {
                    section.classList.remove("active");
                });

                tab.classList.add("active");
                targetSection.classList.add("active");

            });

        });


        // ==========================================
        // 2. LOAD SAVED SETTINGS
        // ==========================================

        let settings = readSettings();

        // School information
        const school = settings.school || {};

        setValue("schoolName", school.name || "Unique Assurance School Complex");
        setValue("schoolMotto", school.motto);
        setValue("schoolPhone", school.phone);
        setValue("schoolEmail", school.email);
        setValue("schoolAddress", school.address);
        setValue("schoolWebsite", school.website);

        // Academic settings
        const academic = JSON.parse(
            localStorage.getItem("uascmp_academic_period") || "{}"
        );

        setValue(
            "settingsAcademicYear",
            academic.year || academic.academicYear || settings.academic?.year
        );

        setValue(
            "settingsAcademicTerm",
            academic.term || settings.academic?.term
        );

        setValue(
            "termOpeningDate",
            academic.openingDate || settings.academic?.openingDate
        );

        setValue(
            "termClosingDate",
            academic.closingDate || settings.academic?.closingDate
        );

        // Appearance
        const appearance = settings.appearance || {};

        setValue("portalTheme", appearance.theme || "purple");
        setValue("displayMode", appearance.mode || "light");
        setValue("portalDisplayName", appearance.displayName || "UASCMP");
        setValue("sidebarAppearance", appearance.sidebar || "expanded");

        // System preferences
        const preferences = settings.preferences || {};

        function setCheckbox(id, value, defaultValue) {
            const element = document.getElementById(id);

            if (element) {
                element.checked = value === undefined
                    ? defaultValue
                    : Boolean(value);
            }
        }

        setCheckbox("enableNotifications", preferences.notifications, true);
        setCheckbox("sessionTimeout", preferences.sessionTimeout, true);
        setCheckbox("offlineMode", preferences.offlineMode, true);
        setCheckbox("maintenanceMode", preferences.maintenanceMode, false);


        // ==========================================
        // 3. SAVE SCHOOL INFORMATION
        // ==========================================

        settingsPage.addEventListener("submit", function (event) {

            event.preventDefault();

            const schoolInfo = {
                name: getValue("schoolName"),
                motto: getValue("schoolMotto"),
                phone: getValue("schoolPhone"),
                email: getValue("schoolEmail"),
                address: getValue("schoolAddress"),
                website: getValue("schoolWebsite")
            };

            if (!schoolInfo.name) {
                showFeedback(
                    "schoolSettingsFeedback",
                    "Please enter the school name.",
                    false
                );
                return;
            }

            settings = readSettings();
            settings.school = schoolInfo;

            const logoInput = document.getElementById("schoolLogo");
            const logoFile = logoInput?.files?.[0];

            function finishSaving() {
                saveSettings(settings);

                showFeedback(
                    "schoolSettingsFeedback",
                    "School information saved successfully."
                );
            }

            if (logoFile) {

                if (!logoFile.type.startsWith("image/")) {
                    showFeedback(
                        "schoolSettingsFeedback",
                        "Please select a valid image file.",
                        false
                    );
                    return;
                }

                if (logoFile.size > 1024 * 1024) {
                    showFeedback(
                        "schoolSettingsFeedback",
                        "Please use a logo smaller than 1 MB.",
                        false
                    );
                    return;
                }

                const reader = new FileReader();

                reader.onload = function () {
                    settings.school.logo = reader.result;
                    finishSaving();
                };

                reader.onerror = function () {
                    showFeedback(
                        "schoolSettingsFeedback",
                        "Could not read the logo file.",
                        false
                    );
                };

                reader.readAsDataURL(logoFile);

            } else {
                finishSaving();
            }

        });


        // ==========================================
        // 4. SAVE ACADEMIC SETTINGS
        // ==========================================

        const academicForm = document.getElementById("academicSettingsForm");

        if (academicForm) {

            academicForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const academicInfo = {
                    year: getValue("settingsAcademicYear"),
                    academicYear: getValue("settingsAcademicYear"),
                    term: getValue("settingsAcademicTerm"),
                    openingDate: getValue("termOpeningDate"),
                    closingDate: getValue("termClosingDate")
                };

                if (!academicInfo.year || !academicInfo.term) {
                    showFeedback(
                        "academicSettingsFeedback",
                        "Please enter the academic year and select a term.",
                        false
                    );
                    return;
                }

                if (
                    academicInfo.openingDate &&
                    academicInfo.closingDate &&
                    academicInfo.closingDate < academicInfo.openingDate
                ) {
                    showFeedback(
                        "academicSettingsFeedback",
                        "The closing date cannot be before the opening date.",
                        false
                    );
                    return;
                }

                settings = readSettings();
                settings.academic = academicInfo;
                saveSettings(settings);

                // Preserve other existing academic-period properties.
                let existingPeriod = {};

                try {
                    existingPeriod = JSON.parse(
                        localStorage.getItem("uascmp_academic_period")
                    ) || {};
                } catch (error) {
                    existingPeriod = {};
                }

                localStorage.setItem(
                    "uascmp_academic_period",
                    JSON.stringify({
                        ...existingPeriod,
                        ...academicInfo
                    })
                );

                showFeedback(
                    "academicSettingsFeedback",
                    "Academic settings saved successfully."
                );

            });

        }


        // ==========================================
        // 5. CLASS ACCOUNT FORM
        // ==========================================

        const classAccountForm = document.getElementById("classAccountForm");

        if (classAccountForm) {

            classAccountForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const selectedClass = getValue("accountClass");
                const username = getValue("classUsername");
                const password = getValue("classPassword");
                const confirmPassword = getValue("confirmClassPassword");

                if (!selectedClass || !username || !password || !confirmPassword) {
                    showFeedback(
                        "classAccountFeedback",
                        "Please complete all class account fields.",
                        false
                    );
                    return;
                }

                if (password.length < 8) {
                    showFeedback(
                        "classAccountFeedback",
                        "Use a password with at least 8 characters.",
                        false
                    );
                    return;
                }

                if (password !== confirmPassword) {
                    showFeedback(
                        "classAccountFeedback",
                        "The passwords do not match.",
                        false
                    );
                    return;
                }

                // Do not store passwords in browser localStorage.
                showFeedback(
                    "classAccountFeedback",
                    "Details validated. Actual account creation requires the secure server login system.",
                    false
                );

            });

        }


        // ==========================================
        // 6. APPEARANCE SETTINGS
        // ==========================================

        const appearanceForm = document.getElementById("appearanceSettingsForm");

        const themeColours = {
            purple: ["#6D28D9", "#4C1D95"],
            blue: ["#2563EB", "#1E40AF"],
            green: ["#15803D", "#166534"],
            maroon: ["#9F1239", "#881337"]
        };

        function applyAppearance(appearance) {

            const colours = themeColours[appearance.theme] || themeColours.purple;

            document.documentElement.style.setProperty(
                "--primary",
                colours[0]
            );

            document.documentElement.style.setProperty(
                "--primary-dark",
                colours[1]
            );

            const layout = document.querySelector(".dashboard-layout");

            if (layout) {
                layout.classList.toggle(
                    "settings-dark",
                    appearance.mode === "dark"
                );

                layout.classList.toggle(
                    "settings-compact-sidebar",
                    appearance.sidebar === "compact"
                );
            }

        }

        applyAppearance(appearance);

        if (appearanceForm) {

            appearanceForm.addEventListener("submit", function (event) {

                event.preventDefault();

                const appearanceInfo = {
                    theme: getValue("portalTheme"),
                    mode: getValue("displayMode"),
                    displayName: getValue("portalDisplayName"),
                    sidebar: getValue("sidebarAppearance")
                };

                settings = readSettings();
                settings.appearance = appearanceInfo;
                saveSettings(settings);

                applyAppearance(appearanceInfo);

                showFeedback(
                    "appearanceSettingsFeedback",
                    "Appearance settings saved successfully."
                );

            });

        }


        // ==========================================
        // 7. SYSTEM PREFERENCES
        // ==========================================

        const saveSystemButton = document.getElementById("saveSystemSettings");

        if (saveSystemButton) {

            saveSystemButton.addEventListener("click", function () {

                settings = readSettings();

                settings.preferences = {
                    notifications: document.getElementById("enableNotifications").checked,
                    sessionTimeout: document.getElementById("sessionTimeout").checked,
                    offlineMode: document.getElementById("offlineMode").checked,
                    maintenanceMode: document.getElementById("maintenanceMode").checked
                };

                saveSettings(settings);

                showFeedback(
                    "systemSettingsFeedback",
                    "System preferences saved successfully."
                );

            });

        }


        // ==========================================
        // 8. EXPORT SCHOOL DATA
        // ==========================================

        const exportButton = document.getElementById("exportSchoolData");

        if (exportButton) {

            exportButton.addEventListener("click", function () {

                const backup = {
                    application: "UASCMP",
                    backupDate: new Date().toISOString(),
                    version: 1,
                    data: {}
                };

                Object.keys(localStorage).forEach(function (key) {

                    if (key.startsWith("uascmp_")) {
                        backup.data[key] = localStorage.getItem(key);
                    }

                });

                const file = new Blob(
                    [JSON.stringify(backup, null, 2)],
                    { type: "application/json" }
                );

                const url = URL.createObjectURL(file);
                const link = document.createElement("a");

                link.href = url;
                link.download = "UASCMP-Backup-" +
                    new Date().toISOString().slice(0, 10) + ".json";

                document.body.appendChild(link);
                link.click();
                link.remove();

                URL.revokeObjectURL(url);

                showFeedback(
                    "backupFeedback",
                    "School data backup exported successfully."
                );

            });

        }


        // ==========================================
        // 9. IMPORT SCHOOL DATA
        // ==========================================

        const importButton = document.getElementById("importSchoolData");
        const backupFile = document.getElementById("backupFile");

        if (importButton && backupFile) {

            importButton.addEventListener("click", function () {
                backupFile.click();
            });

            backupFile.addEventListener("change", function () {

                const file = backupFile.files[0];

                if (!file) return;

                const reader = new FileReader();

                reader.onload = function () {

                    try {

                        const backup = JSON.parse(reader.result);

                        if (
                            backup.application !== "UASCMP" ||
                            !backup.data ||
                            typeof backup.data !== "object" ||
                            Array.isArray(backup.data)
                        ) {
                            throw new Error("Invalid UASCMP backup file.");
                        }

                        const entries = Object.entries(backup.data);

                        if (
                            entries.length === 0 ||
                            entries.some(function ([key, value]) {
                                return !key.startsWith("uascmp_") ||
                                    typeof value !== "string";
                            })
                        ) {
                            throw new Error("Backup contains invalid data.");
                        }

                        const confirmed = confirm(
                            "Importing this backup will replace matching UASCMP records on this browser. Continue?"
                        );

                        if (!confirmed) return;

                        entries.forEach(function ([key, value]) {
                            localStorage.setItem(key, value);
                        });

                        showFeedback(
                            "backupFeedback",
                            "Backup imported. Reloading the portal..."
                        );

                        setTimeout(function () {
                            window.location.reload();
                        }, 1200);

                    } catch (error) {

                        showFeedback(
                            "backupFeedback",
                            error.message || "Could not import this backup.",
                            false
                        );

                    }

                };

                reader.onerror = function () {
                    showFeedback(
                        "backupFeedback",
                        "Could not read the backup file.",
                        false
                    );
                };

                reader.readAsText(file);

            });

        }

    });

})();

/* ==========================================
   UASCMP — TEMPORARY LOGIN SYSTEM
   TESTING ONLY
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        const feedback = document.getElementById("loginFeedback");

        if (username === "admin" && password === "UASCMP@2026") {

            sessionStorage.setItem("uascmp_logged_in", "true");
            sessionStorage.setItem("uascmp_user_role", "admin");
            sessionStorage.setItem("uascmp_username", "admin");

            window.location.href = "admin/dashboard.html";

        } else {

            if (feedback) {
                feedback.textContent = "Incorrect username or password.";
                feedback.style.color = "red";
            }

        }

    });

});

/* =========================================================
   UASCMP — TEACHER DASHBOARD JAVASCRIPT
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {

        const dashboard = document.querySelector(".teacher-dashboard");

        // Run only on the Teacher Dashboard.
        if (!dashboard) return;


        // ==========================================
        // 1. READ SAVED DATA
        // ==========================================

        function readStorage(key, fallback = []) {
            try {
                const value = JSON.parse(localStorage.getItem(key));
                return value ?? fallback;
            } catch (error) {
                return fallback;
            }
        }

        const students = readStorage("uascmp_students");
        const staff = readStorage("uascmp_staff");
        const notices = readStorage("uascmp_notices");

        const attendance = readStorage("uascmp_attendance");

        const username = sessionStorage.getItem("uascmp_username") || "";
        const loggedInName = sessionStorage.getItem("uascmp_teacher_name") || "";

        function normalize(value) {
            return String(value || "").trim().toLowerCase();
        }

        function getName(person) {
            return [
                person.firstName,
                person.middleName,
                person.surname
            ].filter(Boolean).join(" ") ||
            person.name ||
            person.fullName ||
            "";
        }

        function getTeacherRecord() {
            return staff.find(function (person) {
                return (
                    normalize(person.username) === normalize(username) ||
                    normalize(person.email) === normalize(username) ||
                    normalize(getName(person)) === normalize(loggedInName)
                );
            }) || null;
        }

        const teacher = getTeacherRecord();

        const teacherName = loggedInName || (teacher ? getName(teacher) : "Teacher");

        const welcomeName = document.getElementById("teacherWelcomeName");

        if (welcomeName) {
            welcomeName.textContent = teacherName;
        }


        // ==========================================
        // 2. DISPLAY TODAY'S DATE
        // ==========================================

        const dateElement = document.getElementById("teacherCurrentDate");

        if (dateElement) {
            dateElement.textContent = new Date().toLocaleDateString(
                "en-GH",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
        }


        // ==========================================
        // 3. FIND TEACHER'S ASSIGNED CLASSES
        // ==========================================

        function getAssignedClasses() {
            if (!teacher) return [];

            const possibleClasses =
                teacher.assignedClasses ||
                teacher.classes ||
                teacher.classAssigned ||
                [];

            if (Array.isArray(possibleClasses)) {
                return possibleClasses.map(function (item) {
                    return typeof item === "string"
                        ? item
                        : item.className || item.name || item.studentClass || "";
                }).filter(Boolean);
            }

            if (typeof possibleClasses === "string" && possibleClasses.trim()) {
                return possibleClasses.split(",").map(function (item) {
                    return item.trim();
                }).filter(Boolean);
            }

            if (teacher.studentClass) {
                return [teacher.studentClass];
            }

            return [];
        }

        const assignedClasses = getAssignedClasses();

        const teacherStudents = students.filter(function (student) {
            return assignedClasses.some(function (className) {
                return normalize(className) === normalize(student.studentClass);
            });
        });

        const uniqueClasses = [...new Set(
            teacherStudents.map(function (student) {
                return student.studentClass;
            }).filter(Boolean)
        )];


        // ==========================================
        // 4. UPDATE DASHBOARD STATISTICS
        // ==========================================

        function updateNumber(id, value) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        }

        updateNumber("teacherStudentCount", teacherStudents.length);
        updateNumber("teacherClassCount", uniqueClasses.length);

        // Pending results will be connected to the grading module.
        updateNumber("teacherPendingResults", "—");


        // ==========================================
        // 5. DISPLAY TEACHER'S CLASSES
        // ==========================================

        const classesBody = document.getElementById(
            "teacherClassesTableBody"
        );

        if (classesBody) {

            if (uniqueClasses.length === 0) {

                classesBody.innerHTML = `
                    <tr>
                        <td colspan="3">
                            No assigned classes found.
                            Ask the administrator to assign your classes.
                        </td>
                    </tr>
                `;

            } else {

                classesBody.innerHTML = uniqueClasses.map(function (className) {

                    const classStudents = teacherStudents.filter(function (student) {
                        return normalize(student.studentClass) === normalize(className);
                    });

                    return `
                        <tr>
                            <td>${escapeHTML(className)}</td>
                            <td>${classStudents.length}</td>
                            <td>
                                <a href="students.html">View Students</a>
                            </td>
                        </tr>
                    `;

                }).join("");

            }

        }


        // ==========================================
        // 6. DISPLAY TODAY'S ATTENDANCE
        // ==========================================

        const today = new Date().toISOString().slice(0, 10);

        const todayAttendance = Array.isArray(attendance)
            ? attendance.filter(function (record) {
                const recordDate = String(
                    record.date || record.attendanceDate || ""
                ).slice(0, 10);

                return recordDate === today &&
                    assignedClasses.some(function (className) {
                        return normalize(className) ===
                            normalize(record.studentClass || record.class);
                    });
            })
            : [];

        const presentCount = todayAttendance.filter(function (record) {
            return normalize(record.status) === "present";
        }).length;

        updateNumber("teacherPresentCount", presentCount);


        // ==========================================
        // 7. DISPLAY ANNOUNCEMENTS
        // ==========================================

        const announcementsContainer = document.getElementById(
            "teacherAnnouncements"
        );

        if (announcementsContainer) {

            const activeNotices = Array.isArray(notices)
                ? notices.filter(function (notice) {

                    const status = normalize(notice.status);

                    const audience = normalize(notice.audience);
                    const expiry = notice.expiryDate;

                    const notExpired = !expiry || expiry >= today;

                    const isForTeachers =
                        !audience ||
                        ["everyone", "teachers", "staff"].includes(audience);

                    return status === "published" &&
                        notExpired &&
                        isForTeachers;

                }).slice(0, 4)
                : [];

            if (activeNotices.length === 0) {

                announcementsContainer.innerHTML = `
                    <p class="empty-state">
                        No current announcements.
                    </p>
                `;

            } else {

                announcementsContainer.innerHTML = activeNotices.map(function (notice) {

                    return `
                        <article class="teacher-announcement">
                            <span class="teacher-announcement-label">
                                ${escapeHTML(notice.category || "Announcement")}
                            </span>

                            <h4>${escapeHTML(notice.title || "Untitled notice")}</h4>

                            <p>${escapeHTML(notice.message || "")}</p>

                            <small>
                                ${escapeHTML(notice.publishDate || "")}
                            </small>
                        </article>
                    `;

                }).join("");

            }

        }


        // ==========================================
        // 8. TIMETABLE PLACEHOLDER
        // ==========================================

        const scheduleContainer = document.getElementById(
            "teacherTodaySchedule"
        );

        if (scheduleContainer) {
            scheduleContainer.innerHTML = `
                <p class="empty-state">
                    Your timetable will appear here once the
                    teacher timetable module is connected.
                </p>
            `;
        }


        // ==========================================
        // 9. SAFE HTML OUTPUT
        // ==========================================

        function escapeHTML(value) {
            return String(value ?? "").replace(/[&<>"']/g, function (character) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"
                }[character];
            });
        }


        // ==========================================
        // 10. LOGOUT
        // ==========================================

        const logoutButton = document.getElementById("teacherLogout");

        if (logoutButton) {

            logoutButton.addEventListener("click", function () {

                const confirmLogout = confirm(
                    "Are you sure you want to log out?"
                );

                if (!confirmLogout) return;

                sessionStorage.removeItem("uascmp_logged_in");
                sessionStorage.removeItem("uascmp_user_role");
                sessionStorage.removeItem("uascmp_username");
                sessionStorage.removeItem("uascmp_teacher_name");

                window.location.href = "index.html";

            });

        }

    });

})();

/* =========================================================
   UASCMP — TEACHER MY STUDENTS
   ========================================================= */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {

        const tableBody = document.getElementById("myStudentsTableBody");

        // Run only on the My Students page.
        if (!tableBody) return;


        // ==========================================
        // 1. STORAGE
        // ==========================================

        function readData(key) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                return Array.isArray(data) ? data : [];
            } catch (error) {
                return [];
            }
        }

        function normalize(value) {
            return String(value || "").trim().toLowerCase();
        }

        function escapeHTML(value) {
            return String(value ?? "").replace(/[&<>"']/g, function (character) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"
                }[character];
            });
        }

        function getStudentName(student) {
            return [
                student.firstName,
                student.middleName,
                student.surname
            ].filter(Boolean).join(" ");
        }


        // ==========================================
        // 2. IDENTIFY THE LOGGED-IN TEACHER
        // ==========================================

        function getTeacher() {
            const staff = readData("uascmp_staff");

            const teacherEmail = normalize(
                sessionStorage.getItem("uascmp_teacher_email") ||
                sessionStorage.getItem("uascmp_username")
            );

            const teacherId =
                sessionStorage.getItem("uascmp_staff_id") ||
                sessionStorage.getItem("uascmp_teacher_id");

            if (!teacherEmail && !teacherId) {
                return null;
            }

            return staff.find(function (person) {

                const isTeaching =
                    normalize(person.category || person.staffType) === "teaching";

                const emailMatches =
                    teacherEmail &&
                    normalize(person.email) === teacherEmail;

                const idMatches =
                    teacherId &&
                    (
                        String(person.staffId || "") === teacherId ||
                        String(person.id || "") === teacherId
                    );

                return isTeaching && (emailMatches || idMatches);

            }) || null;
        }


        // ==========================================
        // 3. GET ASSIGNED CLASSES
        // ==========================================

        function getAssignedClasses(teacher) {

            if (!teacher) return [];

            let classes = teacher.assignedClasses || [];

            // Support the older single-class registration field.
            if (!Array.isArray(classes)) {
                classes = [classes];
            }

            if (teacher.assignedClass) {
                classes.push(teacher.assignedClass);
            }

            return [...new Set(
                classes.map(function (item) {

                    if (typeof item === "string") {
                        return item.trim();
                    }

                    return (
                        item.className ||
                        item.name ||
                        item.studentClass ||
                        ""
                    ).trim();

                }).filter(Boolean)
            )];
        }


        // ==========================================
        // 4. DISPLAY DATE
        // ==========================================

        const dateElement = document.getElementById("teacherCurrentDate");

        if (dateElement) {
            dateElement.textContent = new Date().toLocaleDateString(
                "en-GH",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
        }


        // ==========================================
        // 5. LOAD STUDENT RECORDS
        // ==========================================

        let visibleStudents = [];
        let assignedClasses = [];

        const teacher = getTeacher();

        const sidebarName = document.getElementById("teacherSidebarName");

        if (teacher && sidebarName) {
            sidebarName.textContent =
                [teacher.firstName, teacher.surname].filter(Boolean).join(" ");
        }


        function loadStudents() {

            const allStudents = readData("uascmp_students");

            if (!teacher) {

                visibleStudents = [];
                assignedClasses = [];

                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5">
                            Teacher account not identified.
                            Please sign in through the teacher login.
                        </td>
                    </tr>
                `;

                updateStatistics();
                updateClassFilter();

                const feedback = document.getElementById(
                    "studentDirectoryFeedback"
                );

                if (feedback) {
                    feedback.textContent =
                        "Your teacher account could not be matched to a staff record.";
                }

                return;
            }

            assignedClasses = getAssignedClasses(teacher);

            visibleStudents = allStudents.filter(function (student) {

                const studentClass = normalize(student.studentClass);

                return assignedClasses.some(function (className) {
                    return normalize(className) === studentClass;
                });

            });

            updateStatistics();
            updateClassFilter();
            displayStudents();

        }


        // ==========================================
        // 6. UPDATE STATISTICS
        // ==========================================

        function updateStatistics() {

            const activeStudents = visibleStudents.filter(function (student) {
                return normalize(student.status) === "active";
            });

            const inactiveStudents = visibleStudents.filter(function (student) {
                return normalize(student.status) !== "active";
            });

            const total = visibleStudents.length;

            const values = {
                myTotalStudents: total,
                myActiveStudents: activeStudents.length,
                myStudentClasses: assignedClasses.length,
                myInactiveStudents: inactiveStudents.length
            };

            Object.keys(values).forEach(function (id) {

                const element = document.getElementById(id);

                if (element) {
                    element.textContent = values[id];
                }

            });

        }


        // ==========================================
        // 7. CLASS FILTER
        // ==========================================

        function updateClassFilter() {

            const classFilter = document.getElementById(
                "studentClassFilter"
            );

            if (!classFilter) return;

            const previousValue = classFilter.value;

            classFilter.innerHTML = `
                <option value="">All My Classes</option>
            `;

            assignedClasses.forEach(function (className) {

                const option = document.createElement("option");

                option.value = className;
                option.textContent = className;

                classFilter.appendChild(option);

            });

            if (assignedClasses.includes(previousValue)) {
                classFilter.value = previousValue;
            }

        }


        // ==========================================
        // 8. DISPLAY STUDENTS
        // ==========================================

        function displayStudents() {

            const searchInput = document.getElementById("studentSearch");
            const classFilter = document.getElementById("studentClassFilter");
            const statusFilter = document.getElementById("studentStatusFilter");

            const searchTerm = normalize(searchInput?.value);
            const selectedClass = normalize(classFilter?.value);
            const selectedStatus = normalize(statusFilter?.value);

            const filteredStudents = visibleStudents.filter(function (student) {

                const fullName = normalize(getStudentName(student));
                const admissionNumber = normalize(student.admissionNumber);
                const studentClass = normalize(student.studentClass);
                const status = normalize(student.status);

                const matchesSearch =
                    fullName.includes(searchTerm) ||
                    admissionNumber.includes(searchTerm);

                const matchesClass =
                    !selectedClass || studentClass === selectedClass;

                const matchesStatus =
                    !selectedStatus || status === selectedStatus;

                return matchesSearch && matchesClass && matchesStatus;

            });

            if (filteredStudents.length === 0) {

                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5">
                            No matching student records found.
                        </td>
                    </tr>
                `;

            } else {

                tableBody.innerHTML = filteredStudents.map(function (student) {

                    const isActive = normalize(student.status) === "active";

                    return `
                        <tr>
                            <td>${escapeHTML(student.admissionNumber || "—")}</td>

                            <td>${escapeHTML(getStudentName(student) || "Unnamed Student")}</td>

                            <td>${escapeHTML(student.studentClass || "—")}</td>

                            <td>
                                <span class="student-status ${isActive ? "active" : "inactive"}">
                                    ${escapeHTML(student.status || "Unknown")}
                                </span>
                            </td>

                            <td>
                                <span>—</span>
                            </td>
                        </tr>
                    `;

                }).join("");

            }

            const feedback = document.getElementById(
                "studentDirectoryFeedback"
            );

            if (feedback) {
                feedback.textContent =
                    `Showing ${filteredStudents.length} of ${visibleStudents.length} assigned students.`;
            }

        }


        // ==========================================
        // 9. SEARCH AND FILTER EVENTS
        // ==========================================

        const searchInput = document.getElementById("studentSearch");
        const classFilter = document.getElementById("studentClassFilter");
        const statusFilter = document.getElementById("studentStatusFilter");

        [searchInput, classFilter, statusFilter].forEach(function (element) {

            if (element) {
                element.addEventListener("input", displayStudents);
                element.addEventListener("change", displayStudents);
            }

        });


        // ==========================================
        // 10. REFRESH WHEN ADMIN DATA CHANGES
        // ==========================================

        // Updates when another tab in the same browser changes
        // the shared localStorage records.
        window.addEventListener("storage", function (event) {

            if (
                event.key === "uascmp_students" ||
                event.key === "uascmp_staff"
            ) {
                loadStudents();
            }

        });

        // Refresh when the teacher returns to this page.
        window.addEventListener("focus", loadStudents);


        // Initial load.
        loadStudents();

    });

})();
