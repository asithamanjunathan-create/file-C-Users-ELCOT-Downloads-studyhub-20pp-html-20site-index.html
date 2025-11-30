const profileForm = document.getElementById('profileForm');
const profilePicInput = document.getElementById('profilePic');
const preview = document.getElementById('preview');
const profileList = document.getElementById('profileList');

// Show preview
profilePicInput.addEventListener('change', () => {
    const file = profilePicInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => preview.src = e.target.result;
        reader.readAsDataURL(file);
    }
});

// Form submit
profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const role = document.getElementById('role').value;
    const file = profilePicInput.files[0];
    if (!file) return alert("Please select a profile photo.");

    const formData = new FormData();
    formData.append('profilePic', file);
    formData.append('name', name);
    formData.append('role', role);

    const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: formData
    });
    const result = await response.json();
    alert(result.message);

    profileForm.reset();
    preview.src = '';
    fetchProfiles();
});

// Fetch all profiles
async function fetchProfiles() {
    const res = await fetch('http://localhost:3000/profiles');
    const profiles = await res.json();

    profileList.innerHTML = '';
    profiles.forEach(profile => {
        const div = document.createElement('div');
        div.className = 'profile-card';
        div.innerHTML = `
            <img src="${profile.photoUrl}" alt="${profile.name}" />
            <h4>${profile.name}</h4>
            <p>${profile.role}</p>
        `;
        profileList.appendChild(div);
    });
}

// Initial fetch
fetchProfiles();
const departmentInput = document.getElementById('department');
const filterDepartment = document.getElementById('filterDepartment');

profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const role = document.getElementById('role').value;
    const department = departmentInput.value;
    const file = profilePicInput.files[0];
    if (!file) return alert("Please select a profile photo.");

    const formData = new FormData();
    formData.append('profilePic', file);
    formData.append('name', name);
    formData.append('role', role);
    formData.append('department', department);

    const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: formData
    });
    const result = await response.json();
    alert(result.message);

    profileForm.reset();
    preview.src = '';
    fetchProfiles(filterDepartment.value);
});

// Fetch all profiles or filtered by department
async function fetchProfiles(department = '') {
    let url = 'http://localhost:3000/profiles';
    if (department) url += `?department=${department}`;

    const res = await fetch(url);
    const profiles = await res.json();

    profileList.innerHTML = '';
    profiles.forEach(profile => {
        const div = document.createElement('div');
        div.className = 'profile-card';
        div.innerHTML = `
            <img src="${profile.photoUrl}" alt="${profile.name}" />
            <h4>${profile.name}</h4>
            <p>${profile.role}</p>
            <p>${profile.department}</p>
        `;
        profileList.appendChild(div);
    });
}

// Filter change event
filterDepartment.addEventListener('change', () => fetchProfiles(filterDepartment.value));

// Initial fetch
fetchProfiles();
const loginSection = document.getElementById('loginSection');
const appSection = document.getElementById('appSection');
const loginBtn = document.getElementById('loginBtn');

let currentUser;
const socket = io('http://localhost:3000');

loginBtn.addEventListener('click', async () => {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const res = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();

    if (data.success) {
        currentUser = data.user;
        loginSection.style.display = 'none';
        appSection.style.display = 'block';
        if (currentUser.role !== 'admin') {
            departmentInput.value = currentUser.department;
            departmentInput.disabled = true;
        }
        fetchProfiles();
    } else alert(data.message);
});

// Listen for real-time updates
socket.on('profileAdded', profile => {
    addProfileCard(profile);
});

// Add a single profile card
function addProfileCard(profile) {
    const div = document.createElement('div');
    div.className = 'profile-card';
    div.innerHTML = `
        <img src="${profile.photoUrl}" alt="${profile.name}" />
        <h4>${profile.name}</h4>
        <p>${profile.role}</p>
        <p>${profile.department}</p>
    `;
    profileList.appendChild(div);
}

// Fetch profiles (use same as before)
async function fetchProfiles(department = '') {
    let url = 'http://localhost:3000/profiles';
    if (department) url += `?department=${department}`;
    const res = await fetch(url);
    const profiles = await res.json();
    profileList.innerHTML = '';
    profiles.forEach(addProfileCard);
}
const groupNameInput = document.getElementById('groupName');
const createGroupBtn = document.getElementById('createGroupBtn');
const groupSelect = document.getElementById('groupSelect');

const materialTitle = document.getElementById('materialTitle');
const materialFile = document.getElementById('materialFile');
const uploadMaterialBtn = document.getElementById('uploadMaterialBtn');
const materialList = document.getElementById('materialList');

// Create group
createGroupBtn.addEventListener('click', async () => {
    const name = groupNameInput.value;
    if (!name) return alert("Enter group name");

    const res = await fetch('http://localhost:3000/createGroup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, department: currentUser.department, createdBy: currentUser.username })
    });
    const data = await res.json();
    alert(data.message);
    fetchGroups();
});

// Fetch groups
async function fetchGroups() {
    let url = `http://localhost:3000/groups?department=${currentUser.department}`;
    const res = await fetch(url);
    const groups = await res.json();

    groupSelect.innerHTML = '<option value="">Select Group</option>';
    groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        groupSelect.appendChild(opt);
    });
}
fetchGroups();

// Upload material
uploadMaterialBtn.addEventListener('click', async () => {
    const groupId = groupSelect.value;
    if (!groupId) return alert("Select a group");
    if (!materialFile.files[0]) return alert("Select a file");

    const formData = new FormData();
    formData.append('file', materialFile.files[0]);
    formData.append('title', materialTitle.value);
    formData.append('groupId', groupId);
    formData.append('uploadedBy', currentUser.username);

    const res = await fetch('http://localhost:3000/uploadMaterial', { method: 'POST', body: formData });
    const data = await res.json();
    alert(data.message);
    materialTitle.value = '';
    materialFile.value = '';
    fetchMaterials(groupId);
});

// Fetch materials for selected group
groupSelect.addEventListener('change', () => {
    fetchMaterials(groupSelect.value);
});

async function fetchMaterials(groupId) {
    if (!groupId) return materialList.innerHTML = '';
    const res = await fetch(`http://localhost:3000/materials/${groupId}`);
    const mats = await res.json();
    materialList.innerHTML = '';
    mats.forEach(m => {
        const li = document.createElement('li');
        li.innerHTML = `<a href="${m.fileUrl}" target="_blank">${m.title}</a> (by ${m.uploadedBy})`;
        materialList.appendChild(li);
    });
}

// Real-time updates
socket.on('groupCreated', g => { if (g.department === currentUser.department) fetchGroups(); });
socket.on('materialUploaded', m => { if (m.uploadedBy !== currentUser.username && groupSelect.value == m.groupId) fetchMaterials(groupSelect.value); });
