const data = JSON.parse(localStorage.getItem('skillswap-v4')) || sampleData;
const message = document.getElementById('message');

// name.26bcs99999@sst.scaler.com (letters, year, bcs, 5-digit roll number)
const emailPattern = /^[a-z]+\.\d{2}bcs\d{5}@sst\.scaler\.com$/;

function cleanEmail(text) {
  return text.trim().toLowerCase();
}
function findUser(email) {
  return data.users.find(user => user.email === cleanEmail(email));
}

// Remember who is logged in (cleared when the tab closes), then open the app
function logIn(user) {
  sessionStorage.setItem('userId', user.id);
  location.href = 'index.html';
}

function toList(text) {
  return text.split(',').map(item => item.trim()).filter(item => item !== '');
}

document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const user = findUser(form.elements.email.value);
  if (!user || user.password !== form.elements.password.value) {
    message.textContent = 'Wrong email or password.';
    return;
  }
  localStorage.setItem('skillswap-v4', JSON.stringify(data));
  logIn(user);
});

document.getElementById('signupForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const user = {
    id: Date.now(),
    name: form.elements.name.value.trim(),
    email: cleanEmail(form.elements.email.value),
    password: form.elements.password.value,
    teach: toList(form.elements.teach.value),
    want: toList(form.elements.want.value)
  };
  if (!user.name || !user.teach.length || !user.want.length) {
    message.textContent = 'Fill in every field.';
  } else if (!emailPattern.test(user.email)) {
    message.textContent = 'Use your college email, like name.26bcs99999@sst.scaler.com';
  } else if (findUser(user.email)) {
    message.textContent = 'An account with this email already exists.';
  } else {
    data.users.push(user);
    localStorage.setItem('skillswap-v4', JSON.stringify(data));
    logIn(user);
  }
});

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

// Tabs: show one form at a time
function showForm(name) {
  ['login', 'signup'].forEach(tab => {
    document.getElementById(tab + 'Box').classList.toggle('active', tab === name);
    document.getElementById(tab + 'Tab').classList.toggle('active', tab === name);
  });
  message.textContent = '';
}

document.getElementById('loginTab').addEventListener('click', () => showForm('login'));
document.getElementById('signupTab').addEventListener('click', () => showForm('signup'));
