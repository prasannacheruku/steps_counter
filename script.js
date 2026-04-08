// =============================
//  Step Counter App - script.js
// =============================

// State
let stepGoal = 10000;
let steps = 0;
let isRunning = false;
let intervalId = null;
let startTime = null;
let userWeight = 70; // default kg
let userName = '';

// Calorie multiplier: ~0.04 kcal per step per kg (simplified)
const CAL_PER_STEP_PER_KG = 0.00004;
// Distance: ~0.762 m per step (average stride)
const DIST_PER_STEP = 0.000762;

// ===================
//  Init on page load
// ===================
window.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  updateUI();
  loadNameSuggestions();
});

function loadFromStorage() {
  const savedGoal = localStorage.getItem('stepGoal');
  if (savedGoal) {
    stepGoal = Number(savedGoal);
    document.getElementById('goalInput').value = stepGoal;
  }

  const savedSteps = localStorage.getItem('steps');
  if (savedSteps) {
    steps = Number(savedSteps);
  }

  const savedName = localStorage.getItem('userName');
  if (savedName) {
    userName = savedName;
    document.getElementById('nameInput').value = userName;
  }

  const savedWeight = localStorage.getItem('userWeight');
  if (savedWeight) {
    userWeight = Number(savedWeight);
    document.getElementById('weightInput').value = userWeight;
  }

  const savedDarkMode = localStorage.getItem('darkMode');
  if (savedDarkMode === 'true') {
    document.body.classList.remove('light-mode');
    document.body.classList.add('dark-mode');
    updateDarkModeButton(true);
  }
}

function loadNameSuggestions() {
  const suggestions = JSON.parse(localStorage.getItem('nameSuggestions') || '[]');
  const datalist = document.getElementById('nameSuggestions');
  datalist.innerHTML = '';
  suggestions.forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    datalist.appendChild(option);
  });
}

// ==================
//  Set Goal
// ==================
function setGoal() {
  const input = document.getElementById('goalInput');
  const val = parseInt(input.value, 10);
  if (!val || val < 1) {
    showToast('Please enter a valid step goal.');
    return;
  }
  stepGoal = val;
  localStorage.setItem('stepGoal', stepGoal);
  updateUI();
  showToast(`Step goal updated to ${stepGoal.toLocaleString()} steps!`);
}

// ==================
//  Toggle Counter
// ==================
function toggleCounter() {
  if (isRunning) {
    stopCounter();
  } else {
    startCounter();
  }
}

function startCounter() {
  isRunning = true;
  startTime = startTime || Date.now() - (steps > 0 ? (steps * 1500) : 0);
  const btn = document.getElementById('startStopBtn');
  btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop';
  btn.style.background = 'linear-gradient(135deg, #c0392b, #e74c3c)';
  btn.style.boxShadow = '0 2px 8px rgba(231, 76, 60, 0.4)';

  intervalId = setInterval(() => {
    const increment = Math.floor(Math.random() * 5) + 1;
    steps += increment;
    localStorage.setItem('steps', steps);
    updateUI();
  }, 1000);
}

function stopCounter() {
  isRunning = false;
  clearInterval(intervalId);
  intervalId = null;
  const btn = document.getElementById('startStopBtn');
  btn.innerHTML = '<i class="fa-solid fa-play"></i> Start';
  btn.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';
  btn.style.boxShadow = '0 2px 8px rgba(46, 204, 113, 0.4)';
}

// ==================
//  Update UI
// ==================
function updateUI() {
  // Step count
  document.getElementById('stepCount').textContent = `Steps: ${steps.toLocaleString()}`;

  // Progress bar
  const pct = Math.min((steps / stepGoal) * 100, 100);
  document.getElementById('progressBar').style.width = `${pct}%`;
  document.getElementById('progressText').textContent = `${steps.toLocaleString()} / ${stepGoal.toLocaleString()} Steps`;

  // Calories: steps * weight * constant
  const calories = (steps * userWeight * CAL_PER_STEP_PER_KG * 1000).toFixed(2);
  document.getElementById('calories').textContent = calories;

  // Distance in km
  const distance = (steps * DIST_PER_STEP).toFixed(2);
  document.getElementById('distance').textContent = distance;

  // Time active in minutes (simulated: ~1 step per 1.5 seconds)
  const timeMinutes = ((steps * 1.5) / 60).toFixed(2);
  document.getElementById('timeActive').textContent = timeMinutes;
}

// ==================
//  User Profile
// ==================
function updateProfile() {
  const nameInput = document.getElementById('nameInput');
  const weightInput = document.getElementById('weightInput');

  const name = nameInput.value.trim();
  const weight = parseFloat(weightInput.value);

  if (!name) {
    nameInput.focus();
    return;
  }

  if (!weight || weight < 1) {
    weightInput.focus();
    return;
  }

  userName = name;
  userWeight = weight;

  localStorage.setItem('userName', userName);
  localStorage.setItem('userWeight', userWeight);

  // Save name to suggestions list
  let suggestions = JSON.parse(localStorage.getItem('nameSuggestions') || '[]');
  if (!suggestions.includes(name)) {
    suggestions.push(name);
    localStorage.setItem('nameSuggestions', JSON.stringify(suggestions));
    loadNameSuggestions();
  }

  updateUI();
  showToast(`Profile updated for ${userName}. Weight: ${userWeight} kg`);
}

// ==================
//  Dark Mode
// ==================
function toggleDarkMode() {
  const isDark = document.body.classList.toggle('dark-mode');
  document.body.classList.toggle('light-mode', !isDark);
  localStorage.setItem('darkMode', isDark);
  updateDarkModeButton(isDark);
}

function updateDarkModeButton(isDark) {
  const btn = document.getElementById('darkModeToggle');
  if (isDark) {
    btn.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
  } else {
    btn.innerHTML = '<i class="fa-solid fa-moon"></i> Dark Mode';
  }
}

// ==================
//  Toast notification
// ==================
let toastTimeout = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}