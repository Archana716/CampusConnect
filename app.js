// ===== MOCK DATA =====
const mockUsers = [
  { id: 'u1', name: 'User5678', avatar: '🐼', branch: 'CSE', year: '2nd Year', interests: ['💻 Coding','🤖 AI/ML'], skills: ['Python','React'], match: 87 },
  { id: 'u2', name: 'User9012', avatar: '🦁', branch: 'ECE', year: '3rd Year', interests: ['🎵 Music','🎮 Gaming'], skills: ['Java','DSA'], match: 72 },
  { id: 'u3', name: 'User3456', avatar: '🐸', branch: 'IT',  year: '2nd Year', interests: ['💻 Coding','🚀 Startups'], skills: ['JavaScript','Node.js'], match: 91 },
  { id: 'u4', name: 'User7890', avatar: '🦋', branch: 'AIDS',year: '1st Year', interests: ['🎨 Design','📸 Photography'], skills: ['UI/UX','Figma'], match: 65 },
  { id: 'u5', name: 'User2468', avatar: '🐉', branch: 'AIML',year: '3rd Year', interests: ['🤖 AI/ML','🔬 Research'], skills: ['ML','Python'], match: 94 },
  { id: 'u6', name: 'User1357', avatar: '🦄', branch: 'CSE', year: '4th Year', interests: ['🚀 Startups','💻 Coding'], skills: ['React','DevOps'], match: 78 },
];

const leaderboardData = [
  { name: 'User3456', avatar: '🐸', branch: 'IT • 2nd Year', score: 340 },
  { name: 'User2468', avatar: '🐉', branch: 'AIML • 3rd Year', score: 290 },
  { name: 'User1357', avatar: '🦄', branch: 'CSE • 4th Year', score: 255 },
  { name: 'User5678', avatar: '🐼', branch: 'CSE • 2nd Year', score: 210 },
  { name: 'User9012', avatar: '🦁', branch: 'ECE • 3rd Year', score: 180 },
  { name: 'User7890', avatar: '🦋', branch: 'AIDS • 1st Year', score: 145 },
];

// ===== SESSION =====
function getUser() {
  const u = localStorage.getItem('cc_user');
  return u ? JSON.parse(u) : null;
}
function saveUser(u) { localStorage.setItem('cc_user', JSON.stringify(u)); }

// ===== AUTH =====
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const pass  = document.getElementById('loginPassword').value;
  if (!email || !pass) return showToast('Please fill all fields');
  // Mock login — in production, call your backend
  const user = { email, name: 'User' + Math.floor(1000 + Math.random()*9000), avatar: '🦊', branch: 'CSE', year: '2nd Year', rep: 120, interests: ['💻 Coding','🤖 AI/ML'], skills: ['Python','React'] };
  saveUser(user);
  showToast('Welcome back! 👋');
  setTimeout(() => window.location.href = 'dashboard.html', 800);
}

function socialLogin(provider) {
  // Mock social login
  const user = { email: `user@campus.edu`, name: 'User' + Math.floor(1000 + Math.random()*9000), avatar: '🦊', branch: 'CSE', year: '2nd Year', rep: 120, interests: ['💻 Coding'], skills: ['Python'] };
  saveUser(user);
  showToast(`Signing in with ${provider === 'google' ? 'Google' : 'Facebook'}...`);
  setTimeout(() => window.location.href = 'signup.html', 900);
}

function logout() {
  localStorage.removeItem('cc_user');
  window.location.href = 'index.html';
}

// ===== SIGNUP STEPS =====
let currentStep = 1;
let selectedAvatar = '🦊';

function nextStep(from) {
  if (from === 1) {
    const email = document.getElementById('regEmail')?.value;
    const pass  = document.getElementById('regPassword')?.value;
    const conf  = document.getElementById('regConfirm')?.value;
    if (!email || !pass) return showToast('Please fill email and password');
    if (pass.length < 8) return showToast('Password must be at least 8 characters');
    if (pass !== conf) return showToast('Passwords do not match');
  }
  if (from === 2) {
    const branch = document.getElementById('regBranch')?.value;
    const year   = document.getElementById('regYear')?.value;
    if (!branch || !year) return showToast('Please select branch and year');
  }
  goToStep(from + 1);
}

function prevStep(from) { goToStep(from - 1); }

function goToStep(n) {
  document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
  document.getElementById('step' + n)?.classList.add('active');
  document.querySelectorAll('.step').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 < n) el.classList.add('done');
    if (i + 1 === n) el.classList.add('active');
  });
  currentStep = n;
}

function selectAvatar(el) {
  document.querySelectorAll('.avatar-opt').forEach(a => a.classList.remove('selected'));
  el.classList.add('selected');
  selectedAvatar = el.dataset.val;
}

function toggleTag(el) {
  const grid = el.closest('.tag-grid');
  const active = grid.querySelectorAll('.tag.active');
  if (!el.classList.contains('active') && active.length >= 5) {
    showToast('Max 5 selections'); return;
  }
  el.classList.toggle('active');
}

function completeSignup() {
  const interests = [...document.querySelectorAll('#interestTags .tag.active')].map(t => t.textContent.trim());
  const skills    = [...document.querySelectorAll('#skillTags .tag.active')].map(t => t.textContent.trim());
  if (interests.length === 0) return showToast('Pick at least one interest');

  const user = {
    email: document.getElementById('regEmail')?.value || 'user@campus.edu',
    name: 'User' + Math.floor(1000 + Math.random()*9000),
    avatar: selectedAvatar,
    branch: document.getElementById('regBranch')?.value || 'CSE',
    year: document.getElementById('regYear')?.value || '1st Year',
    college: document.getElementById('regCollege')?.value || '',
    rep: 0, interests, skills
  };
  saveUser(user);
  showToast('Account created! 🚀');
  setTimeout(() => window.location.href = 'dashboard.html', 900);
}

// ===== DASHBOARD =====
function initDashboard() {
  const user = getUser();
  if (!user) { window.location.href = 'index.html'; return; }

  // Set user info
  ['sidebarAvatar','mobileAvatar','profileAvatar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = user.avatar;
  });
  ['sidebarName','greetName','profileName'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = user.name;
  });
  ['repScore','profileRep'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = user.rep || 120;
  });
  const pb = document.getElementById('profileBranch');
  if (pb) pb.textContent = `${user.branch} • ${user.year}`;

  renderDiscover();
  renderLeaderboard();
}

function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById('sec-' + name)?.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

// ===== DISCOVER =====
function renderDiscover(filter = {}) {
  const grid = document.getElementById('discoverGrid');
  if (!grid) return;
  let users = mockUsers;
  if (filter.branch) users = users.filter(u => u.branch === filter.branch);
  if (filter.year)   users = users.filter(u => u.year === filter.year);
  if (filter.interest) users = users.filter(u => u.interests.some(i => i.toLowerCase().includes(filter.interest.toLowerCase())));

  grid.innerHTML = users.map(u => `
    <div class="discover-card">
      <div class="discover-avatar">${u.avatar}</div>
      <p class="discover-name">${u.name}</p>
      <p class="discover-branch">${u.branch} • ${u.year}</p>
      <div class="discover-tags">${u.interests.slice(0,3).map(i => `<span class="tag active sm">${i}</span>`).join('')}</div>
      <p class="match-pct">💚 ${u.match}% match</p>
      <button class="btn btn-primary sm btn-full" onclick="startChat('${u.name}','${u.avatar}')">Chat Anonymously</button>
    </div>
  `).join('');
}

function applyFilters() {
  renderDiscover({
    branch: document.getElementById('filterBranch')?.value,
    year:   document.getElementById('filterYear')?.value,
    interest: document.getElementById('filterInterest')?.value,
  });
}

// ===== LEADERBOARD =====
function renderLeaderboard() {
  const list = document.getElementById('leaderboardList');
  if (!list) return;
  const rankClass = ['gold','silver','bronze'];
  const rankEmoji = ['🥇','🥈','🥉'];
  list.innerHTML = leaderboardData.map((u, i) => `
    <div class="lb-item">
      <div class="lb-rank ${rankClass[i] || ''}">${i < 3 ? rankEmoji[i] : i + 1}</div>
      <div class="lb-avatar">${u.avatar}</div>
      <div class="lb-info">
        <p class="lb-name">${u.name}</p>
        <p class="lb-branch">${u.branch}</p>
      </div>
      <div class="lb-score">${u.score} pts</div>
    </div>
  `).join('');
}

// ===== MATCH MODAL =====
let pendingMatch = null;

function findMatch() {
  const modal = document.getElementById('matchModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  document.getElementById('matchFinding')?.classList.remove('hidden');
  document.getElementById('matchFound')?.classList.add('hidden');

  setTimeout(() => {
    const match = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    pendingMatch = match;
    document.getElementById('matchFinding')?.classList.add('hidden');
    const mf = document.getElementById('matchFound');
    if (mf) {
      mf.classList.remove('hidden');
      document.getElementById('mfAvatar').textContent = match.avatar;
      document.getElementById('mfName').textContent = match.name;
      document.getElementById('mfTags').innerHTML = match.interests.map(i => `<span class="tag active sm">${i}</span>`).join('');
    }
  }, 2000);
}

function closeModal() {
  document.getElementById('matchModal')?.classList.add('hidden');
  pendingMatch = null;
}

function goToChat() {
  if (!pendingMatch) return;
  localStorage.setItem('cc_chat_target', JSON.stringify({ name: pendingMatch.name, avatar: pendingMatch.avatar }));
  window.location.href = 'chat.html';
}

function startChat(name, avatar) {
  localStorage.setItem('cc_chat_target', JSON.stringify({ name, avatar }));
  window.location.href = 'chat.html';
}

function openChat(name, avatar) { startChat(name, avatar); }
function skipMatch() { closeModal(); }

function editProfile() { showToast('Profile editing coming soon!'); }

// ===== UTILS =====
function togglePw(id, icon) {
  const input = document.getElementById(id);
  if (!input) return;
  if (input.type === 'password') { input.type = 'text'; icon.classList.replace('fa-eye','fa-eye-slash'); }
  else { input.type = 'password'; icon.classList.replace('fa-eye-slash','fa-eye'); }
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) {
    // Create toast if not in DOM
    const el = document.createElement('div');
    el.className = 'toast'; el.id = 'toast'; el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
    return;
  }
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2500);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  if (path.includes('dashboard')) initDashboard();
});
