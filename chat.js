// ===== ICEBREAKER QUESTIONS =====
const icebreakers = [
  "What's your dream company?",
  "Hackathons or internships — which do you prefer?",
  "What's your favorite subject this semester?",
  "Are you a night owl or early bird coder?",
  "What's one project you're proud of?",
  "DSA or development — what's your vibe?",
  "What's your go-to coding playlist?",
  "Open source or startup — where would you work?",
  "What's the hardest bug you've ever fixed?",
  "If you could learn any skill overnight, what would it be?",
];

// ===== BAD WORD FILTER (basic) =====
const badWords = ['spam','abuse','hate']; // extend as needed
function filterMessage(msg) {
  let filtered = msg;
  badWords.forEach(w => {
    const re = new RegExp(w, 'gi');
    filtered = filtered.replace(re, '*'.repeat(w.length));
  });
  return filtered;
}

// ===== CHAT STATE =====
let chatTarget = { name: 'User5678', avatar: '🐼' };
let iceIndex = 0;
let timerSeconds = 30 * 60;
let timerInterval = null;
let typingTimeout = null;
let isTimeLimited = true;

// Mock chat history per user
const chatHistories = {
  'User5678': [
    { type: 'system', text: 'You matched with User5678 based on shared interests 🎯' },
    { type: 'ice', text: "What's your dream company?" },
    { type: 'received', text: 'Probably Google or a cool startup!', time: '10:32 AM' },
    { type: 'sent', text: 'Same! I want to build something impactful.', time: '10:33 AM' },
  ],
  'User9012': [
    { type: 'system', text: 'You matched with User9012 based on shared interests 🎯' },
    { type: 'received', text: 'That hackathon sounds fun!', time: '2:15 PM' },
  ],
  'User3456': [
    { type: 'system', text: 'You matched with User3456 based on shared interests 🎯' },
    { type: 'received', text: 'Which DSA sheet do you follow?', time: '9:00 AM' },
  ],
  'User7890': [
    { type: 'system', text: 'You matched with User7890 based on shared interests 🎯' },
    { type: 'received', text: "Let's collaborate on the project", time: '7:45 PM' },
  ],
};

const chatList = [
  { name: 'User5678', avatar: '🐼', last: 'Same! I want to build something impactful.', time: 'now', unread: 0 },
  { name: 'User9012', avatar: '🦁', last: 'That hackathon sounds fun!', time: '2m', unread: 1 },
  { name: 'User3456', avatar: '🐸', last: 'Which DSA sheet do you follow?', time: '1h', unread: 0 },
  { name: 'User7890', avatar: '🦋', last: "Let's collaborate on the project", time: '3h', unread: 0 },
];

// ===== INIT CHAT =====
function initChat() {
  const stored = localStorage.getItem('cc_chat_target');
  if (stored) chatTarget = JSON.parse(stored);

  const user = getUser();
  isTimeLimited = user ? (localStorage.getItem('cc_timelimit') !== 'false') : true;

  // Set header
  document.getElementById('chatAvatar').textContent = chatTarget.avatar;
  document.getElementById('chatName').textContent = chatTarget.name;

  // Render chat list
  renderChatList();

  // Load messages
  loadMessages(chatTarget.name);

  // Start timer
  if (isTimeLimited) startTimer();
  else document.getElementById('timerBadge').style.display = 'none';

  // Set icebreaker
  setIcebreaker();
}

function renderChatList(filter = '') {
  const panel = document.getElementById('chatListPanel');
  const filtered = chatList.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));
  panel.innerHTML = filtered.map(c => `
    <div class="chat-item ${c.name === chatTarget.name ? 'active' : ''}" onclick="switchChat('${c.name}','${c.avatar}')">
      <span class="chat-avatar">${c.avatar}</span>
      <div class="chat-preview">
        <p class="chat-name">${c.name}</p>
        <p class="chat-last muted">${c.last}</p>
      </div>
      <div class="chat-meta">
        <span class="chat-time muted">${c.time}</span>
        ${c.unread ? `<span class="badge">${c.unread}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function loadMessages(name) {
  const area = document.getElementById('messagesArea');
  const history = chatHistories[name] || [{ type: 'system', text: `You matched with ${name} 🎯` }];
  area.innerHTML = history.map(renderMsg).join('');
  area.scrollTop = area.scrollHeight;
}

function renderMsg(msg) {
  if (msg.type === 'system') return `<div class="system-msg">${msg.text}</div>`;
  if (msg.type === 'ice') return `<div class="msg-ice">❄️ Icebreaker: "${msg.text}"</div>`;
  const cls = msg.type === 'sent' ? 'sent' : 'received';
  const avatar = msg.type === 'received' ? `<span class="msg-avatar">${chatTarget.avatar}</span>` : '';
  return `
    <div class="msg ${cls}">
      ${avatar}
      <div>
        <div class="msg-bubble">${msg.text}</div>
        <div class="msg-time">${msg.time || ''}</div>
      </div>
    </div>`;
}

function switchChat(name, avatar) {
  chatTarget = { name, avatar };
  localStorage.setItem('cc_chat_target', JSON.stringify(chatTarget));
  document.getElementById('chatAvatar').textContent = avatar;
  document.getElementById('chatName').textContent = name;
  loadMessages(name);
  renderChatList();
  // On mobile, hide sidebar
  document.getElementById('chatSidebar')?.classList.add('hidden-mobile');
}

// ===== SEND MESSAGE =====
function sendMessage() {
  const input = document.getElementById('msgInput');
  const raw = input.value.trim();
  if (!raw) return;

  const text = filterMessage(raw);
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const msg = { type: 'sent', text, time };

  // Add to history
  if (!chatHistories[chatTarget.name]) chatHistories[chatTarget.name] = [];
  chatHistories[chatTarget.name].push(msg);

  // Render
  const area = document.getElementById('messagesArea');
  area.insertAdjacentHTML('beforeend', renderMsg(msg));
  area.scrollTop = area.scrollHeight;
  input.value = '';

  // Update chat list preview
  const cl = chatList.find(c => c.name === chatTarget.name);
  if (cl) { cl.last = text; cl.time = 'now'; }
  renderChatList();

  // Simulate reply after delay
  simulateReply();
}

function handleMsgKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}

function handleTyping() {
  // In a real app, emit typing event via socket
}

// ===== SIMULATE REPLY =====
const autoReplies = [
  "That's interesting! Tell me more 😊",
  "Totally agree with that!",
  "Haha yeah, same here 😄",
  "Oh wow, I didn't know that!",
  "That's a great point 🔥",
  "I've been thinking about that too!",
  "Nice! What made you get into that?",
  "Sounds cool, let's collaborate sometime!",
];

function simulateReply() {
  const indicator = document.getElementById('typingIndicator');
  const typingAvatar = document.getElementById('typingAvatar');
  if (typingAvatar) typingAvatar.textContent = chatTarget.avatar;
  indicator?.classList.remove('hidden');

  setTimeout(() => {
    indicator?.classList.add('hidden');
    const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = { type: 'received', text: reply, time };
    if (!chatHistories[chatTarget.name]) chatHistories[chatTarget.name] = [];
    chatHistories[chatTarget.name].push(msg);
    const area = document.getElementById('messagesArea');
    area.insertAdjacentHTML('beforeend', renderMsg(msg));
    area.scrollTop = area.scrollHeight;
  }, 1500 + Math.random() * 1000);
}

// ===== ICEBREAKER =====
function setIcebreaker() {
  const q = document.getElementById('iceQuestion');
  if (q) q.textContent = icebreakers[iceIndex % icebreakers.length];
}

function nextIcebreaker() {
  iceIndex = (iceIndex + 1) % icebreakers.length;
  setIcebreaker();
}

function dismissIcebreaker() {
  document.getElementById('icebreakerBanner')?.classList.add('hidden');
}

function sendIcebreaker() {
  const q = icebreakers[iceIndex % icebreakers.length];
  const area = document.getElementById('messagesArea');
  const msg = { type: 'ice', text: q };
  if (!chatHistories[chatTarget.name]) chatHistories[chatTarget.name] = [];
  chatHistories[chatTarget.name].push(msg);
  area.insertAdjacentHTML('beforeend', renderMsg(msg));
  area.scrollTop = area.scrollHeight;
  nextIcebreaker();
  showToast('Icebreaker sent! ❄️');
}

// ===== TIMER =====
function startTimer() {
  timerInterval = setInterval(() => {
    timerSeconds--;
    const m = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
    const s = (timerSeconds % 60).toString().padStart(2, '0');
    const display = document.getElementById('timerDisplay');
    if (display) display.textContent = `${m}:${s}`;
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      endChat();
    }
    if (timerSeconds === 300) showToast('⏰ 5 minutes left in this chat');
  }, 1000);
}

function endChat() {
  const area = document.getElementById('messagesArea');
  area.insertAdjacentHTML('beforeend', '<div class="system-msg">⏰ Chat time ended. Start a new match!</div>');
  area.scrollTop = area.scrollHeight;
  document.getElementById('msgInput').disabled = true;
  document.querySelector('.send-btn').disabled = true;
  showToast('Chat session ended');
}

// ===== REPORT =====
function toggleReport() {
  const modal = document.getElementById('reportModal');
  modal?.classList.toggle('hidden');
}

function submitReport() {
  const reason = document.querySelector('input[name="report"]:checked')?.value;
  if (!reason) { showToast('Please select a reason'); return; }
  toggleReport();
  showToast('Report submitted. Thank you for keeping us safe 🛡');
  // In production: POST to /api/report
}

function blockUser() {
  if (confirm(`Block ${chatTarget.name}? You won't see them again.`)) {
    showToast(`${chatTarget.name} has been blocked`);
    setTimeout(() => window.location.href = 'dashboard.html', 1500);
  }
}

// ===== EMOJI =====
function toggleEmoji() {
  document.getElementById('emojiPicker')?.classList.toggle('hidden');
}

function addEmoji(e) {
  const input = document.getElementById('msgInput');
  input.value += e;
  input.focus();
  document.getElementById('emojiPicker')?.classList.add('hidden');
}

// ===== MOBILE =====
function showChatList() {
  document.getElementById('chatSidebar')?.classList.remove('hidden-mobile');
}

function searchChats(val) { renderChatList(val); }

// ===== INIT =====
document.addEventListener('DOMContentLoaded', initChat);

// Close emoji picker on outside click
document.addEventListener('click', (e) => {
  const picker = document.getElementById('emojiPicker');
  if (picker && !picker.classList.contains('hidden') && !e.target.closest('.emoji-btn') && !e.target.closest('#emojiPicker')) {
    picker.classList.add('hidden');
  }
});
