/* js/app.js - StudyHub core logic (localStorage-based) */

/* ---------- Utilities ---------- */
function qs(id) { return document.getElementById(id); }
function saveToLS(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function readFromLS(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }

/* ---------- Initial sample data ---------- */
const SAMPLE_DB_KEY = "studyhub_db";
const CURRENT_USER_KEY = "studyhub_current_user";

/* If database doesn't exist, create sample structure */
function ensureDB() {
    let db = readFromLS(SAMPLE_DB_KEY);
    if (!db) {
        db = {
            users: [], // {name, email, phone, password, role, dept, year, bio, avatar}
            departments: {
                ads: { name: "AI & DS", years: { 1: [], 2: [], 3: [], 4: [] } },
                cse: { name: "CSE", years: { 1: [], 2: [], 3: [], 4: [] } },
                ece: { name: "ECE", years: { 1: [], 2: [], 3: [], 4: [] } },
                it: { name: "IT", years: { 1: [], 2: [], 3: [], 4: [] } },
                civil: { name: "Civil", years: { 1: [], 2: [], 3: [], 4: [] } },
                mech: { name: "Mechanical", years: { 1: [], 2: [], 3: [], 4: [] } }
            }
        };

        // Add example items to demonstrate
        db.departments.ads.years[1].push({
            type: "syllabus", title: "ADS - Semester 1 Syllabus", content: "Intro to Python, Linear Algebra, Calculus"
        });
        db.departments.cse.years[2].push({
            type: "pastpaper", title: "CSE - Sem 3 - 2019 Past Paper", content: "PDF link or notes"
        });
        db.departments.ece.years[3].push({
            type: "notes", title: "ECE - Signals & Systems - Notes", content: "Comprehensive notes PDF"
        });

        saveToLS(SAMPLE_DB_KEY, db);
    }
}
ensureDB();

/* ---------- Auth: register/login/logout ---------- */

function register() {
    let name = qs("r_name").value.trim();
    let email = qs("r_email").value.trim().toLowerCase();
    let password = qs("r_password").value;
    let role = qs("r_role").value;
    let dept = qs("r_dept") ? qs("r_dept").value : "";
    let year = qs("r_year") ? qs("r_year").value : "";

    if (!name || !email || !password) { alert("Please fill required fields."); return; }

    let db = readFromLS(SAMPLE_DB_KEY);
    if (db.users.find(u => u.email === email)) { alert("Account with this email already exists."); return; }

    let user = { name, email, password, role, dept, year, bio: "", avatar: "" };
    db.users.push(user);
    saveToLS(SAMPLE_DB_KEY, db);

    // auto-login
    localStorage.setItem(CURRENT_USER_KEY, email);
    alert("Registered & logged in!");
    location.href = "dashboard.html";
}

function login() {
    let email = qs("l_email").value.trim().toLowerCase();
    let password = qs("l_password").value;
    let db = readFromLS(SAMPLE_DB_KEY);
    let user = db.users.find(u => u.email === email && u.password === password);
    if (!user) { alert("Wrong credentials or account not found."); return; }
    localStorage.setItem(CURRENT_USER_KEY, email);
    location.href = "dashboard.html";
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    location.href = "index.html";
}

/* ---------- Current user helper ---------- */
function getCurrentUser() {
    let email = localStorage.getItem(CURRENT_USER_KEY);
    if (!email) return null;
    let db = readFromLS(SAMPLE_DB_KEY);
    return db.users.find(u => u.email === email) || null;
}
function updateCurrentUser(updated) {
    let db = readFromLS(SAMPLE_DB_KEY);
    let idx = db.users.findIndex(u => u.email === updated.email);
    if (idx >= 0) { db.users[idx] = updated; saveToLS(SAMPLE_DB_KEY, db); }
}

/* ---------- Dashboard / Profile ---------- */

function initDashboard() {
    let user = getCurrentUser();
    if (!user) { location.href = "index.html"; return; }

    // show name in header
    let profileBox = document.getElementById("dash_user");
    if (profileBox) {
        profileBox.innerHTML = `<div class="user">
      <div class="avatar">${(user.name || "U").charAt(0).toUpperCase()}</div>
      <div>
        <div style="font-weight:700">${user.name}</div>
        <div style="font-size:13px;color:var(--muted)">${user.role} • ${user.dept || '—'}</div>
      </div>
    </div>
    <div>
      <button class="small-btn" onclick="location.href='profile.html'">Profile</button>
      <button class="small-btn" onclick="logout()" style="margin-left:8px;background:#f15b5b">Logout</button>
    </div>`;
    }
}

function initProfilePage() {
    let user = getCurrentUser();
    if (!user) { location.href = "index.html"; return; }

    qs("p_name").value = user.name;
    qs("p_email").value = user.email;
    qs("p_role").value = user.role;
    qs("p_dept").value = user.dept || "";
    qs("p_year").value = user.year || "";
    qs("p_bio").value = user.bio || "";
    // password left blank for safety; if user fills it, update it.
}

function saveProfile() {
    let user = getCurrentUser();
    if (!user) return;
    user.name = qs("p_name").value.trim();
    // email not editable to keep simple
    let newPass = qs("p_password").value;
    if (newPass) user.password = newPass;
    user.dept = qs("p_dept").value;
    user.year = qs("p_year").value;
    user.bio = qs("p_bio").value;
    updateCurrentUser(user);
    alert("Profile updated.");
    location.href = "dashboard.html";
}

/* ---------- Department / Syllabus / Notes / Materials / Past Papers ---------- */

function openDeptShort(deptKey) {
    // set selected dept and go to syllabus page
    localStorage.setItem("studyhub_selected_dept", deptKey);
    location.href = "syllabus.html";
}

function initSyllabusPage() {
    let deptKey = localStorage.getItem("studyhub_selected_dept");
    let db = readFromLS(SAMPLE_DB_KEY);
    if (!deptKey || !db.departments[deptKey]) {
        document.getElementById("syllabus_area").innerHTML = "<p>Select a department from Dashboard.</p>";
        return;
    }

    const dept = db.departments[deptKey];
    document.getElementById("dept_title").innerText = dept.name;
    // show year buttons and list
    let html = `<div style="display:flex;gap:10px;flex-wrap:wrap">`;
    for (let y = 1; y <= 4; y++) {
        html += `<button class="small-btn" onclick="showYear('${deptKey}',${y})">${y} Year</button>`;
    }
    html += `</div><div id="year_list" style="margin-top:14px"></div>`;
    html += `<div style="margin-top:12px"><button onclick="goToNotes()">Go to Notes</button> <button onclick="goToMaterials()" style="margin-left:8px">Materials</button> <button onclick="goToPapers()" style="margin-left:8px">Past Papers</button></div>`;
    document.getElementById("syllabus_area").innerHTML = html;
    // optionally auto show year 1
    showYear(deptKey, 1);
}

function showYear(deptKey, year) {
    let db = readFromLS(SAMPLE_DB_KEY);
    let items = (db.departments[deptKey].years[year] || []);
    let listHtml = `<h3>${db.departments[deptKey].name} — Year ${year}</h3>`;
    if (items.length === 0) listHtml += `<p style="color:var(--muted)">No items yet</p>`;
    listHtml += `<div class="card-list">`;
    items.forEach((it, idx) => {
        listHtml += `<div class="card"><div>
      <div style="font-weight:700">${it.title}</div>
      <div style="font-size:13px;color:var(--muted)">${it.type.toUpperCase()}</div>
    </div>
    <div>
      <button class="small-btn" onclick="viewItem('${deptKey}', ${year}, ${idx})">View</button>
      ${getCurrentUser() && getCurrentUser().role === 'teacher' ? `<button class="small-btn" style="margin-left:8px" onclick="removeItem('${deptKey}',${year},${idx})">Delete</button>` : ''}
    </div></div>`;
    });
    listHtml += `</div>`;

    // if teacher, show add form
    let user = getCurrentUser();
    if (user && user.role === 'teacher') {
        listHtml += `<div style="margin-top:12px;border-top:1px dashed #eef3ff;padding-top:12px">
      <h4>Add item (teacher)</h4>
      <input id="add_title" placeholder="Title">
      <select id="add_type">
        <option value="syllabus">Syllabus</option>
        <option value="notes">Notes</option>
        <option value="material">Material</option>
        <option value="pastpaper">Past Paper</option>
      </select>
      <textarea id="add_content" placeholder="Short description or link" rows="3"></textarea>
      <button onclick="addItem('${deptKey}',${year})">Add</button>
    </div>`;
    }

    document.getElementById("year_list").innerHTML = listHtml;
}

function addItem(deptKey, year) {
    let title = qs("add_title").value.trim();
    let type = qs("add_type").value;
    let content = qs("add_content").value.trim();
    if (!title) { alert("Add a title"); return; }
    let db = readFromLS(SAMPLE_DB_KEY);
    db.departments[deptKey].years[year].push({ type, title, content });
    saveToLS(SAMPLE_DB_KEY, db);
    alert("Added.");
    showYear(deptKey, year);
}

function removeItem(deptKey, year, idx) {
    if (!confirm("Delete this item?")) return;
    let db = readFromLS(SAMPLE_DB_KEY);
    db.departments[deptKey].years[year].splice(idx, 1);
    saveToLS(SAMPLE_DB_KEY, db);
    showYear(deptKey, year);
}

function viewItem(deptKey, year, idx) {
    let db = readFromLS(SAMPLE_DB_KEY);
    let it = db.departments[deptKey].years[year][idx];
    alert(`${it.title}\n\nType: ${it.type}\n\n${it.content}`);
}

/* convenience navigation */
function goToNotes() { location.href = "notes.html"; }
function goToMaterials() { location.href = "materials.html"; }
function goToPapers() { location.href = "pastpapers.html"; }
function ensureDB() {
    let db = readFromLS(SAMPLE_DB_KEY);
    if (db) return;  // Already created

    db = {
        users: [],
        departments: {
            ads: { name: "AI & DS", years: { 1: [], 2: [], 3: [], 4: [] } },
            cse: { name: "CSE", years: { 1: [], 2: [], 3: [], 4: [] } },
            ece: { name: "ECE", years: { 1: [], 2: [], 3: [], 4: [] } },
            it: { name: "IT", years: { 1: [], 2: [], 3: [], 4: [] } },
            civil: { name: "Civil", years: { 1: [], 2: [], 3: [], 4: [] } },
            mech: { name: "Mechanical", years: { 1: [], 2: [], 3: [], 4: [] } }
        }
    };

    /* -----------------------------
        AI & DS (REAL SAMPLE DATA)
    ------------------------------*/

    // Year 1
    db.departments.ads.years[1].push(
        { type: "syllabus", title: "Mathematics for AI (Sem 1)", content: "Linear Algebra, Calculus, Probability, Matrices" },
        { type: "notes", title: "Python Basics Notes", content: "Variables, loops, functions — PDF" },
        { type: "material", title: "AI Intro Reference Book", content: "Stuart Russell — Intro to AI" },
        { type: "pastpaper", title: "2021 Sem 1 Maths Past Paper", content: "Full question PDF" }
    );

    // Year 2
    db.departments.ads.years[2].push(
        { type: "syllabus", title: "Machine Learning (Sem 3)", content: "Regression, Classification, Clustering, Model Evaluation" },
        { type: "notes", title: "ML Algorithms Notes", content: "Linear Regression, KNN, SVM notes PDF" },
        { type: "material", title: "ML Lab Programs", content: "Jupyter Notebook links" },
        { type: "pastpaper", title: "2022 ML Past Paper", content: "Unit-wise questions" }
    );

    // Year 3
    db.departments.ads.years[3].push(
        { type: "syllabus", title: "Deep Learning (Sem 5)", content: "CNN, RNN, LSTM, ANN, Autoencoders" },
        { type: "notes", title: "Neural Network Notes", content: "Activation functions, backpropagation" },
        { type: "material", title: "DL Book — Goodfellow", content: "Full reference chapters" },
        { type: "pastpaper", title: "2023 DL Past Paper", content: "Mid-term + Final exam set" }
    );

    // Year 4
    db.departments.ads.years[4].push(
        { type: "syllabus", title: "AI Project & Deployment", content: "Model deployment, MLOps, Cloud AI" },
        { type: "notes", title: "MLOps Notes", content: "CI/CD, Docker, Kubernetes intro" },
        { type: "material", title: "Final Year Project Ideas", content: "50+ project list" },
        { type: "pastpaper", title: "Project Viva Sample Q&A", content: "50 viva questions" }
    );

    /* -----------------------------
          CSE (REAL SAMPLE DATA)
    ------------------------------*/

    db.departments.cse.years[1].push(
        { type: "syllabus", title: "C Programming Syllabus", content: "Basics, Loops, Arrays, Functions" },
        { type: "notes", title: "C Full Notes", content: "Pointers, Structures — PDF" },
        { type: "material", title: "DSA Book (Karumanchi)", content: "Linked List, Stack, Tree" },
        { type: "pastpaper", title: "2020 C Programming Paper", content: "Full exam paper" }
    );

    db.departments.cse.years[2].push(
        { type: "syllabus", title: "Data Structures", content: "Stacks, Queues, Trees, Graphs" },
        { type: "notes", title: "Tree Traversal Notes", content: "Inorder, Preorder, Postorder" },
        { type: "material", title: "Lab Programs", content: "20+ DSA programs" },
        { type: "pastpaper", title: "2021 DSA Paper", content: "University exam" }
    );

    db.departments.cse.years[3].push(
        { type: "syllabus", title: "Operating Systems", content: "Process, Threads, Memory, Scheduling" },
        { type: "notes", title: "Deadlock Notes", content: "Banker's algorithm" },
        { type: "material", title: "OS Textbook", content: "Silberschatz" },
        { type: "pastpaper", title: "2022 OS Paper", content: "Full paper" }
    );

    db.departments.cse.years[4].push(
        { type: "syllabus", title: "Cloud Computing", content: "AWS, Azure, Virtualization" },
        { type: "notes", title: "Docker Basics Notes", content: "Images, containers" },
        { type: "material", title: "Cloud PPT Slides", content: "12 modules" },
        { type: "pastpaper", title: "2023 Cloud Paper", content: "Final paper" }
    );

    /* -----------------------------
          ECE (REAL SAMPLE DATA)
    ------------------------------*/

    db.departments.ece.years[1].push(
        { type: "syllabus", title: "Basic Electronics", content: "PN junction, Diode, BJT, MOSFET" },
        { type: "notes", title: "Circuit Theory Notes", content: "KVL, KCL" },
        { type: "material", title: "Electronics Book", content: "Sedra Smith" },
        { type: "pastpaper", title: "2019 Electronics Paper", content: "Complete exam" }
    );

    db.departments.ece.years[2].push(
        { type: "syllabus", title: "Signals & Systems", content: "LTI systems, Fourier Transform" },
        { type: "notes", title: "Fourier Notes", content: "Transforms summary" },
        { type: "material", title: "Signal Processing Book", content: "Oppenheim" },
        { type: "pastpaper", title: "2021 SS Paper", content: "University exam" }
    );

    db.departments.ece.years[3].push(
        { type: "syllabus", title: "Digital Communication", content: "ASK, PSK, QPSK, PCM" },
        { type: "notes", title: "Modulation Notes", content: "All modulation theories" },
        { type: "material", title: "VLSI Material", content: "Lecture notes" },
        { type: "pastpaper", title: "2022 DC Paper", content: "Exam paper" }
    );

    db.departments.ece.years[4].push(
        { type: "syllabus", title: "Embedded Systems", content: "ARM, IoT, Interrupts" },
        { type: "notes", title: "Microcontroller Notes", content: "Registers, timers" },
        { type: "material", title: "IoT Projects Book", content: "20+ ideas" },
        { type: "pastpaper", title: "2023 Embedded Paper", content: "Final exam" }
    );

    /* -----------------------------
              IT DEPARTMENT
    ------------------------------*/

    db.departments.it.years[1].push(
        { type: "syllabus", title: "Web Development Basics", content: "HTML, CSS, JS" },
        { type: "notes", title: "HTML Full Notes", content: "Tags, forms" },
        { type: "material", title: "CSS Handbook", content: "Selectors, Flexbox" },
        { type: "pastpaper", title: "2020 Web Dev Paper", content: "Complete paper" }
    );

    db.departments.it.years[2].push(
        { type: "syllabus", title: "Database Systems", content: "SQL, ER diagrams" },
        { type: "notes", title: "SQL Queries Notes", content: "Joins, subqueries" },
        { type: "material", title: "DBMS Book", content: "Korth" },
        { type: "pastpaper", title: "2021 DBMS Paper", content: "University exam" }
    );

    db.departments.it.years[3].push(
        { type: "syllabus", title: "Networks", content: "TCP/IP, Routing" },
        { type: "notes", title: "OSI Model Notes", content: "Layer-wise" },
        { type: "material", title: "Network Handbook", content: "IP addressing" },
        { type: "pastpaper", title: "2022 CN Paper", content: "Exam" }
    );

    db.departments.it.years[4].push(
        { type: "syllabus", title: "Software Engineering", content: "SDLC, Agile" },
        { type: "notes", title: "UML Notes", content: "Diagrams explained" },
        { type: "material", title: "SE Textbook", content: "Pressman" },
        { type: "pastpaper", title: "2023 SE Paper", content: "Final" }
    );

    /* -----------------------------
             CIVIL ENGINEERING
    ------------------------------*/

    db.departments.civil.years[1].push(
        { type: "syllabus", title: "Engineering Mechanics", content: "Statics, Dynamics" },
        { type: "notes", title: "Mechanics Notes", content: "Force analysis" },
        { type: "material", title: "Basic Civil Book", content: "Surveying basics" },
        { type: "pastpaper", title: "2018 Mechanics Paper", content: "Full paper" }
    );

    db.departments.civil.years[2].push(
        { type: "syllabus", title: "Fluid Mechanics", content: "Hydraulics, Bernoulli" },
        { type: "notes", title: "FM Notes", content: "Flow measurements" },
        { type: "material", title: "Civil Lab Manual", content: "FM experiments" },
        { type: "pastpaper", title: "2020 FM Paper", content: "Exam set" }
    );

    db.departments.civil.years[3].push(
        { type: "syllabus", title: "Structural Engineering", content: "Beams, Trusses" },
        { type: "notes", title: "Strength of Materials", content: "Stress-strain" },
        { type: "material", title: "Structural Design Book", content: "Reinforcement design" },
        { type: "pastpaper", title: "2022 SE Paper", content: "Final exam" }
    );

    db.departments.civil.years[4].push(
        { type: "syllabus", title: "Construction Management", content: "CPM, PERT" },
        { type: "notes", title: "Management Notes", content: "Cost, scheduling" },
        { type: "material", title: "Civil Project Ideas", content: "30+ topics" },
        { type: "pastpaper", title: "2023 CM Paper", content: "University" }
    );

    /* -----------------------------
            MECHANICAL ENGINEERING
    ------------------------------*/

    db.departments.mech.years[1].push(
        { type: "syllabus", title: "Engineering Graphics", content: "Projections, Isometric" },
        { type: "notes", title: "Drawing Notes", content: "Orthographic" },
        { type: "material", title: "EG Workbook", content: "Practicals" },
        { type: "pastpaper", title: "2019 EG Paper", content: "Exam" }
    );

    db.departments.mech.years[2].push(
        { type: "syllabus", title: "Thermodynamics", content: "Laws, entropy" },
        { type: "notes", title: "Thermo Notes", content: "Cycles" },
        { type: "material", title: "Thermo Book", content: "Nag" },
        { type: "pastpaper", title: "2020 Thermo Paper", content: "Full set" }
    );

    db.departments.mech.years[3].push(
        { type: "syllabus", title: "Machine Design", content: "Gears, shafts" },
        { type: "notes", title: "MD Notes", content: "Design formulas" },
        { type: "material", title: "Machine Handbook", content: "Design data" },
        { type: "pastpaper", title: "2022 MD Paper", content: "Exam" }
    );

    db.departments.mech.years[4].push(
        { type: "syllabus", title: "Manufacturing Technology", content: "CNC, forming" },
        { type: "notes", title: "Manufacturing Notes", content: "Processes" },
        { type: "material", title: "Workshop Manual", content: "Machining" },
        { type: "pastpaper", title: "2023 MT Paper", content: "Final" }
    );

    saveToLS(SAMPLE_DB_KEY, db);
}
const profilePicInput = document.getElementById('profilePic');
const preview = document.getElementById('preview');

profilePicInput.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.src = e.target.result;
        }
        reader.readAsDataURL(file);
    }
});

document.getElementById('profileForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const file = profilePicInput.files[0];
    if (file) {
        // You can send file to backend here using fetch or AJAX
        alert('Profile photo ready to upload!');
    }
});
