// ============================================
// AKASH COIN v3.0 - JavaScript
// ============================================

// Initialize Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

// Game State
let gameState = {
  coins: 0,
  totalCoins: 0,
  clickPower: 1,
  energy: 100,
  maxEnergy: 100,
  level: 1,
  friends: [],
  referralCode: 'AKASH' + Math.random().toString(36).substr(2, 9).toUpperCase(),
  referralEarnings: 0,
  upgrades: [],
  withdrawHistory: []
};

// Upgrades Configuration
const upgradesData = [
  {
    id: 'click-power-1',
    name: '⚡ Bosish Kuchini Ko\'tarish',
    description: 'Har bir bosishdagi AKC +1',
    cost: 1000,
    reward: 1,
    type: 'clickPower',
    icon: '⚡'
  },
  {
    id: 'click-power-2',
    name: '⚡⚡ Bosish Kuchini Ko\'tarish II',
    description: 'Har bir bosishdagi AKC +5',
    cost: 5000,
    reward: 5,
    type: 'clickPower',
    icon: '⚡⚡'
  },
  {
    id: 'click-power-3',
    name: '⚡⚡⚡ Bosish Kuchini Ko\'tarish III',
    description: 'Har bir bosishdagi AKC +10',
    cost: 10000,
    reward: 10,
    type: 'clickPower',
    icon: '⚡⚡⚡'
  },
  {
    id: 'energy-1',
    name: '🔋 Energiya Batarejasi',
    description: 'Jami energiya +50',
    cost: 2000,
    reward: 50,
    type: 'maxEnergy',
    icon: '🔋'
  },
  {
    id: 'auto-mine-1',
    name: '🤖 Avtomatik Qazish',
    description: 'Soat: 1 AKC avtomatik',
    cost: 50000,
    reward: 1,
    type: 'autoMine',
    icon: '🤖'
  }
];

// ============================================
// INITIALIZATION
// ============================================

function init() {
  loadGameState();
  updateUI();
  setupEventListeners();
  startEnergyRecharge();
  initializeUpgrades();
}

function initializeUpgrades() {
  gameState.upgrades = upgradesData.map((u, idx) => ({
    ...u,
    purchased: false,
    purchaseCount: 0
  }));
}

// ============================================
// SAVE/LOAD
// ============================================

function saveGameState() {
  try {
    localStorage.setItem('akashCoinGameState', JSON.stringify(gameState));
  } catch (e) {
    console.error('Saqlanishda xato:', e);
  }
}

function loadGameState() {
  try {
    const saved = localStorage.getItem('akashCoinGameState');
    if (saved) {
      gameState = { ...gameState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Yuklashda xato:', e);
  }
}

// ============================================
// MINING LOGIC
// ============================================

function mineCoin() {
  if (gameState.energy >= gameState.clickPower) {
    gameState.coins += gameState.clickPower;
    gameState.totalCoins += gameState.clickPower;
    gameState.energy -= gameState.clickPower;
    
    // Haptic feedback
    if (tg?.HapticFeedback) {
      tg.HapticFeedback.impactOccurred('light');
    }
    
    // Floating number animation
    createFloatingNumber(gameState.clickPower);
    
    // Coin animation
    const coin = document.getElementById('coin');
    coin.style.animation = 'none';
    setTimeout(() => {
      coin.style.animation = 'bounce 2s ease-in-out infinite';
    }, 10);
    
    updateUI();
    saveGameState();
  } else {
    showToast('⚡ Energiya yetarli emas!');
  }
}

function createFloatingNumber(amount) {
  const container = document.getElementById('floatingNumbers');
  const num = document.createElement('div');
  num.className = 'floating-number';
  num.textContent = '+' + amount + ' AKC';
  num.style.left = Math.random() * 100 + '%';
  num.style.top = '50%';
  container.appendChild(num);
  
  setTimeout(() => num.remove(), 1000);
}

// ============================================
// UPGRADES
// ============================================

function openUpgrade() {
  renderUpgrades();
  showScreen('upgradeScreen');
}

function renderUpgrades() {
  const container = document.querySelector('.upgrades-list');
  container.innerHTML = gameState.upgrades.map(upgrade => `
    <div class="upgrade-item">
      <div class="upgrade-info">
        <div class="upgrade-name">${upgrade.icon} ${upgrade.name}</div>
        <div class="upgrade-desc">${upgrade.description}</div>
        <div class="upgrade-cost">💰 ${upgrade.cost.toLocaleString()} AKC</div>
      </div>
      <button class="upgrade-btn" onclick="purchaseUpgrade('${upgrade.id}')" 
              ${gameState.coins < upgrade.cost ? 'disabled' : ''}>
        ${upgrade.purchased ? '✓' : 'SOTIB'}
      </button>
    </div>
  `).join('');
}

function purchaseUpgrade(upgradeId) {
  const upgrade = gameState.upgrades.find(u => u.id === upgradeId);
  if (!upgrade) return;
  
  if (gameState.coins >= upgrade.cost) {
    gameState.coins -= upgrade.cost;
    
    if (upgrade.type === 'clickPower') {
      gameState.clickPower += upgrade.reward;
    } else if (upgrade.type === 'maxEnergy') {
      gameState.maxEnergy += upgrade.reward;
      gameState.energy = gameState.maxEnergy;
    } else if (upgrade.type === 'autoMine') {
      // Auto mine implementation
      startAutoMine(upgrade.reward);
    }
    
    upgrade.purchaseCount++;
    
    tg?.HapticFeedback?.notificationOccurred('success');
    showToast(`✅ ${upgrade.name} satib olindi!`);
    saveGameState();
    updateUI();
    renderUpgrades();
  } else {
    showToast('❌ Yetarli AKC yo\'q!');
  }
}

// ============================================
// REFERRAL SYSTEM
// ============================================

function openReferral() {
  document.getElementById('refCode').value = gameState.referralCode;
  document.getElementById('refCount').textContent = gameState.friends.length;
  document.getElementById('refEarnings').textContent = gameState.referralEarnings.toLocaleString();
  showScreen('referralScreen');
}

function copyRefCode() {
  const code = document.getElementById('refCode').value;
  navigator.clipboard.writeText(code).then(() => {
    showToast('📋 Nusxa olindi!');
  });
}

// ============================================
// WITHDRAWAL/PAYMENT SYSTEM
// ============================================

function openWithdraw() {
  document.getElementById('withdrawBalance').textContent = gameState.coins.toLocaleString();
  renderWithdrawHistory();
  showScreen('withdrawScreen');
}

function renderWithdrawHistory() {
  const list = document.getElementById('withdrawHistoryList');
  if (gameState.withdrawHistory.length === 0) {
    list.innerHTML = '<p class="empty-state">Chiqarish mavjud emas</p>';
    return;
  }
  
  list.innerHTML = gameState.withdrawHistory.map(item => `
    <div class="history-item">
      <div>
        <div class="history-amount">${item.amount.toLocaleString()} AKC</div>
        <div class="history-date">${new Date(item.date).toLocaleDateString('uz-UZ')}</div>
      </div>
      <span>${item.status === 'success' ? '✅' : '⏳'}</span>
    </div>
  `).join('');
}

function processWithdraw(event) {
  event.preventDefault();
  
  const amount = parseInt(document.getElementById('withdrawAmount').value);
  const cardNumber = document.getElementById('cardNumber').value;
  const cardExpiry = document.getElementById('cardExpiry').value;
  const cardCVV = document.getElementById('cardCVV').value;
  const cardName = document.getElementById('cardName').value;
  
  // Validation
  if (amount < 100000) {
    showToast('❌ Minimal 100,000 AKC kerak!');
    return;
  }
  
  if (amount > 1000000) {
    showToast('❌ Maksimal 1,000,000 AKC gacha!');
    return;
  }
  
  if (amount > gameState.coins) {
    showToast('❌ Yetarli balansingiz yo\'q!');
    return;
  }
  
  if (!validateCardNumber(cardNumber)) {
    showToast('❌ Karta raqami noto\'g\'ri!');
    return;
  }
  
  if (!validateExpiry(cardExpiry)) {
    showToast('❌ Muddati noto\'g\'ri!');
    return;
  }
  
  if (cardCVV.length !== 3) {
    showToast('❌ CVV 3 ta raqam bo\'lishi kerak!');
    return;
  }
  
  // Simulate payment processing
  const btn = document.getElementById('withdrawBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Qayta ishlanmoqda...';
  
  setTimeout(() => {
    // Simulated success (in real app, connect to Payme/Click)
    gameState.coins -= amount;
    gameState.withdrawHistory.push({
      amount: amount,
      date: new Date().toISOString(),
      status: 'success',
      card: cardNumber.slice(-4),
      uzs: amount * 0.01
    });
    
    saveGameState();
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">💰 Pul Chiqarish</span><span class="btn-arrow">→</span>';
    
    showToast(`✅ ${amount.toLocaleString()} AKC chiqarildi!`);
    updateUI();
    
    // Reset form
    document.querySelector('.withdraw-form').reset();
    renderWithdrawHistory();
  }, 2000);
}

function validateCardNumber(card) {
  const cleaned = card.replace(/\s/g, '');
  return cleaned.length === 16 && /^\d+$/.test(cleaned);
}

function validateExpiry(expiry) {
  const [month, year] = expiry.split('/');
  if (!month || !year) return false;
  const m = parseInt(month);
  const y = parseInt(year);
  return m >= 1 && m <= 12 && y >= 25 && y <= 99;
}

// Format card input
document.addEventListener('input', (e) => {
  if (e.target.id === 'withdrawAmount') {
    const amount = parseInt(e.target.value) || 0;
    document.getElementById('amountInUZS').textContent = `= ${(amount * 0.01).toLocaleString()} UZS`;
  }
  
  if (e.target.id === 'cardNumber') {
    let value = e.target.value.replace(/\s/g, '');
    e.target.value = value.replace(/(\d{4})/g, '$1 ').trim();
  }
  
  if (e.target.id === 'cardExpiry') {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    e.target.value = value;
  }
  
  if (e.target.id === 'cardCVV') {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
  }
  
  if (e.target.id === 'cardName') {
    e.target.value = e.target.value.toUpperCase();
  }
});

// ============================================
// ENERGY SYSTEM
// ============================================

function startEnergyRecharge() {
  setInterval(() => {
    if (gameState.energy < gameState.maxEnergy) {
      gameState.energy = Math.min(gameState.energy + 1, gameState.maxEnergy);
      updateUI();
      saveGameState();
    }
  }, 1000);
}

function startAutoMine(rate) {
  setInterval(() => {
    gameState.coins += rate;
    gameState.totalCoins += rate;
    saveGameState();
    updateUI();
  }, 60000); // Every minute
}

// ============================================
// SCREEN NAVIGATION
// ============================================

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  
  // Update nav button
  const screenMap = {
    'homeScreen': 'home',
    'mineScreen': 'mine',
    'referralScreen': 'friends',
    'profileScreen': 'profile'
  };
  
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.screen === screenMap[screenId]) {
      btn.classList.add('active');
    }
  });
  
  // Scroll to top
  document.querySelector('.main-container').scrollTop = 0;
}

function showHome() { showScreen('homeScreen'); }
function showMine() { showScreen('mineScreen'); }
function showFriends() { showScreen('referralScreen'); }
function showProfile() { showScreen('profileScreen'); }

// ============================================
// MODALS
// ============================================

function openSettings() {
  document.getElementById('settingsModal').classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

function clearData() {
  if (confirm('Barcha ma\'lumotlar o\'chirilishiga ishonchli musiz?')) {
    localStorage.removeItem('akashCoinGameState');
    location.reload();
  }
}

// Close modals on background click
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
});

// ============================================
// UI UPDATE
// ============================================

function updateUI() {
  // Home screen
  document.getElementById('coins').textContent = gameState.coins.toLocaleString();
  document.getElementById('totalCoins').textContent = gameState.totalCoins.toLocaleString();
  document.getElementById('clickPower').textContent = gameState.clickPower;
  
  // Mine screen
  document.getElementById('mineClickPower').textContent = '+' + gameState.clickPower + ' AKC';
  document.getElementById('energyText').textContent = `${gameState.energy}/${gameState.maxEnergy}`;
  const energyPercent = (gameState.energy / gameState.maxEnergy) * 100;
  document.getElementById('energyFill').style.width = energyPercent + '%';
  
  // Profile screen
  document.getElementById('profileBalance').textContent = gameState.coins.toLocaleString();
  document.getElementById('profileClickPower').textContent = gameState.clickPower;
  document.getElementById('profileFriends').textContent = gameState.friends.length;
  document.getElementById('profileLevel').textContent = gameState.level;
}

// ============================================
// TOAST NOTIFICATION
// ============================================

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// ============================================
// SETUP EVENT LISTENERS
// ============================================

function setupEventListeners() {
  // Close modals with ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.active').forEach(m => {
        m.classList.remove('active');
      });
    }
  });
}

// ============================================
// START APP
// ============================================

window.addEventListener('load', init);

// Auto save every 10 seconds
setInterval(saveGameState, 10000);