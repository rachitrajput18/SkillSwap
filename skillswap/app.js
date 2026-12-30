// 1. DATA: read from LocalStorage, or start with the sample data
const data = JSON.parse(localStorage.getItem('skillswap-v4')) || sampleData;
const form = document.getElementById('profileForm');

function save() {
  localStorage.setItem('skillswap-v4', JSON.stringify(data));
}

// 2. SMALL HELPERS
function getUser(id) {
  return data.users.find(user => user.id === id);
}
function showMessage(text) {
  document.getElementById('message').textContent = text;
}
// Stops typed text from running as HTML
function safe(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}
function options(list) {
  return list.map(item => `<option>${safe(item)}</option>`).join('');
}
function button(action, id, label) {
  return `<button data-action="${action}" data-id="${id}">${label}</button>`;
}
function ratingText(userId) {
  const list = data.reviews.filter(review => review.to === userId);
  if (list.length === 0) return 'No ratings yet';
  let total = 0;
  list.forEach(review => total += review.stars);
  const latest = list[list.length - 1].text;
  const average = total / list.length;
  const filled = Math.round(average);
  const count = list.length === 1 ? '1 review' : `${list.length} reviews`;
  const stars = `<span class="stars">${'★'.repeat(filled)}<span class="empty">${'★'.repeat(5 - filled)}</span></span>`;
  // show the comment only if it contains words (not just a number)
  const comment = /[a-z]/i.test(latest) ? `<br><em>“${safe(latest)}”</em>` : '';
  return `${stars} ${average.toFixed(1)} <small>(${count})</small>${comment}`;
}
// A match means each person teaches something the other wants
function isMatch(a, b) {
  return a.teach.some(skill => b.want.includes(skill)) && b.teach.some(skill => a.want.includes(skill));
}

// 3. RENDERING
function showPeople() {
  const me = getUser(data.currentId);
  const text = document.getElementById('search').value.toLowerCase();
  const skill = document.getElementById('skillFilter').value;

  const people = data.users.filter(user => {
    const allText = (user.name + ' ' + user.teach + ' ' + user.want).toLowerCase();
    return user.id !== me.id && allText.includes(text) && (skill === '' || user.teach.includes(skill));
  });
  people.sort((a, b) => isMatch(me, b) - isMatch(me, a)); // matches first

  document.getElementById('people').innerHTML = people.map(user => `
    <article class="card">
      <h3>${safe(user.name)}</h3>
      ${isMatch(me, user) ? '<strong>Suggested match</strong>' : ''}
      <p>Teaches: ${safe(user.teach.join(', '))}<br>Wants: ${safe(user.want.join(', '))}</p>
      <p>${ratingText(user.id)}</p>
      <div class="row">
        <label>Learn <select class="learn">${options(user.teach)}</select></label>
        <label>Offer <select class="offer">${options(me.teach)}</select></label>
        ${button('send', user.id, 'Send request')}
      </div>
    </article>`).join('') || '<p>No people found.</p>';
}

function requestButtons(r) {
  if (r.status === 'pending') {
    if (r.to === data.currentId) return button('accept', r.id, 'Accept') + button('reject', r.id, 'Reject');
    return button('cancel', r.id, 'Cancel');
  }
  if (r.status === 'accepted') {
    return `<input type="datetime-local" value="${r.date}" aria-label="Session time">
      ${button('schedule', r.id, 'Schedule session')}
      ${r.date ? button('complete', r.id, 'Mark completed') : ''}`;
  }
  if (r.status === 'completed' && !r.reviewedBy.includes(data.currentId)) {
    return `<input type="number" min="1" max="5" value="5" aria-label="Stars out of 5">
      <input type="text" placeholder="Short review" aria-label="Short review">
      ${button('review', r.id, 'Post review')}`;
  }
  return '';
}

function showRequests() {
  const mine = data.requests.filter(r => r.from === data.currentId || r.to === data.currentId);
  const done = mine.filter(r => r.status === 'completed').length;

  document.getElementById('requests').innerHTML = `<h2>Completed exchanges: ${done}</h2>` + mine.map(r => `
    <article class="card">
      <h3>${safe(getUser(r.from).name)} asked ${safe(getUser(r.to).name)}</h3>
      <p>Learn ${safe(r.learn)}, offer ${safe(r.offer)}</p>
      <p>Status: ${r.status} ${r.date ? '. Session: ' + new Date(r.date).toLocaleString() : ''}</p>
      <div class="row">${requestButtons(r)}</div>
    </article>`).join('');
}

function render() {
  document.getElementById('welcome').textContent = 'Hi, ' + getUser(data.currentId).name;

  const filter = document.getElementById('skillFilter');
  const selected = filter.value;
  const skills = [...new Set(data.users.flatMap(u => u.teach))]; // unique skills
  filter.innerHTML = '<option value="">All skills</option>' + options(skills);
  filter.value = skills.includes(selected) ? selected : '';

  showPeople();
  showRequests();
}

function fillForm() {
  const me = getUser(data.currentId);
  form.elements.name.value = me.name;
  form.elements.teach.value = me.teach.join(', ');
  form.elements.want.value = me.want.join(', ');
}

function showTab(name) {
  document.querySelectorAll('section').forEach(s => s.classList.toggle('active', s.id === name));
}

// 4. EVENTS
document.getElementById('tabs').addEventListener('click', e => {
  if (!e.target.dataset.tab) return;
  showMessage('');
  showTab(e.target.dataset.tab);
});
document.getElementById('search').addEventListener('input', showPeople);
document.getElementById('skillFilter').addEventListener('change', showPeople);
document.getElementById('logout').addEventListener('click', () => {
  sessionStorage.removeItem('userId');
  location.href = 'login.html';
});

// One listener for all card buttons (event delegation)
document.querySelector('main').addEventListener('click', e => {
  const action = e.target.dataset.action;
  if (!action) return;
  const id = Number(e.target.dataset.id);
  const card = e.target.closest('.card');
  const r = data.requests.find(item => item.id === id);
  showMessage('');

  if (action === 'send') {
    const open = data.requests.some(item => ['pending', 'accepted'].includes(item.status) &&
      [item.from, item.to].includes(data.currentId) && [item.from, item.to].includes(id));
    if (open) return showMessage('You already have an open exchange with this person.');
    data.requests.push({
      id: Date.now(), from: data.currentId, to: id,
      learn: card.querySelector('.learn').value,
      offer: card.querySelector('.offer').value,
      status: 'pending', date: '', reviewedBy: []
    });
    showMessage('Request sent.');
  }
  if (action === 'accept') r.status = 'accepted';
  if (action === 'reject') r.status = 'rejected';
  if (action === 'complete') r.status = 'completed';
  if (action === 'cancel') data.requests = data.requests.filter(item => item !== r);
  if (action === 'schedule') {
    const date = card.querySelector('input').value;
    if (!date || new Date(date) < new Date()) return showMessage('Fill in both the date and the time, in the future.');
    r.date = date;
    showMessage('Session scheduled.');
  }
  if (action === 'review') {
    const stars = Number(card.querySelector('input[type=number]').value);
    if (![1, 2, 3, 4, 5].includes(stars)) return showMessage('Stars must be a whole number from 1 to 5.');
    const other = r.from === data.currentId ? r.to : r.from;
    data.reviews.push({ to: other, stars, text: card.querySelector('input[type=text]').value });
    r.reviewedBy.push(data.currentId);
  }
  save();
  render();
});

// Turns "Python, Figma" into ['Python', 'Figma']
function toList(text) {
  return text.split(',').map(item => item.trim()).filter(item => item !== '');
}

form.addEventListener('submit', e => {
  e.preventDefault(); // stop the page from reloading
  const name = form.elements.name.value.trim();
  const teach = toList(form.elements.teach.value);
  const want = toList(form.elements.want.value);
  if (!name || !teach.length || !want.length) return showMessage('Fill in all three fields.');
  const taken = data.users.some(u => u.id !== data.currentId && u.name.toLowerCase() === name.toLowerCase());
  if (taken) return showMessage('That name is already taken.');
  Object.assign(getUser(data.currentId), { name, teach, want });
  save();
  render();
  showMessage('Profile saved.');
});

// Only logged-in users can stay on this page
data.currentId = Number(sessionStorage.getItem('userId'));
if (getUser(data.currentId)) {
  render();
  fillForm();
  showTab('discover');
} else {
  location.replace('login.html');
}

// Dark mode, also used in the other page's script
const themeBtn = document.getElementById('themeBtn');

function setTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('theme', theme);
}

themeBtn.addEventListener('click', () => {
  setTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
});

setTheme(localStorage.getItem('theme') || 'light');
