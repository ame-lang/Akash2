// AKASH COIN v3.0 - Main Game Logic

let userStats = {
  coins: 0,
  level: 1,
  mineRate: 1,
  totalMined: 0,
  referrals: 0,
  lastBonus: 0,
  userId: generateUserId(),
  joinedAt: new Date().getTime()
};

let gameConfig = {
  baseUpgradeCost: 100,
  upgradeMultiplier: 1.15,
  dailyBonusAmount: (level) => 500 * level,
  referralCommission: 0.1
};

// ========== UTILITIES ==========

function generateUserId() {
  return 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
}

function saveStats() {
  try {
    localStorage.setItem('akashStats', JSON.stringify(userStats));
  } catch (e) {
    console.error('Failed to save stats:', e);
  }
}

function loadStats() {
  try {
    const saved = localStorage.getItem('akashStats');
    if (saved) {
      userStats = JSON.parse(saved);
      updateDisplay();
    }
  } catch (e) {
    console.error('Failed to load stats:', e);
  }
}

function updateDisplay() {
  const coinsElement = document.getElementById('coins');
  const levelElement = document.getElementById('level');
  const mineRateElement = document.getElementById('mineRate');
  
  if (coinsElement) {
    coinsElement.textContent = Math.floor(userStats.coins).toLocaleString();
  }
  if (levelElement) {
    levelElement.textContent = userStats.level;
  }
  if (mineRateElement) {
    mineRateElement.textContent = userStats.mineRate;
  }
}

function formatNumber(num) {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return Math.floor(num).toString();
}

function showNotification(message, type = 'info') {
  console.log(`[${type.toUpperCase()}] ${message}`);
}

// ========== MODAL FUNCTIONS ==========

function openModal(content) {
  const modal = document.getElementById('modal');
  const overlay = document.getElementById('modalOverlay');
  const modalContent = document.getElementById('modalContent');
  
  if (modalContent) {
    modalContent.innerHTML = content;
  }
  if (modal) modal.classList.add('show');
  if (overlay) overlay.classList.add('show');
}

function closeModal() {
  const modal = document.getElementById('modal');
  const overlay = document.getElementById('modalOverlay');
  
  if (modal) modal.classList.remove('show');
  if (overlay) overlay.classList.remove('show');
}

// ========== MINING SYSTEM ==========

function mineCoin() {
  userStats.coins += userStats.mineRate;
  userStats.totalMined += userStats.mineRate;
  
  updateDisplay();
  saveStats();
  
  // Animation
  const coinBtn = document.getElementById('mineCoinBtn');
  if (coinBtn) {
    coinBtn.classList.add('bounce');
    setTimeout(() => coinBtn.classList.remove('bounce'), 600);
  }
  
  const coinsElement = document.getElementById('coins');
  if (coinsElement) {
    coinsElement.classList.add('update-animation');
    setTimeout(() => coinsElement.classList.remove('update-animation'), 600);
  }
  
  // Send to Telegram if available
  if (window.Telegram && window.Telegram.WebApp) {
    sendToTelegram('mine', {
      rate: userStats.mineRate,
      totalCoins: userStats.coins,
      totalMined: userStats.totalMined
    });
  }
}

// ========== UPGRADE SYSTEM ==========

function getUpgradeCost(level) {
  return Math.floor(gameConfig.baseUpgradeCost * Math.pow(gameConfig.upgradeMultiplier, level - 1));
}

function openUpgrade() {
  const currentLevel = userStats.level;
  const upgradeCost = getUpgradeCost(currentLevel);
  const canUpgrade = userStats.coins >= upgradeCost;
  const newMineRate = userStats.mineRate + 1;
  
  const content = `
    <h2>🚀 Upgrade Level</h2>
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-label">Current Level</div>
        <div class="stat-value">${currentLevel}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Next Level</div>
        <div class="stat-value">${currentLevel + 1}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Current Rate</div>
        <div class="stat-value">${userStats.mineRate}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">New Rate</div>
        <div class="stat-value">${newMineRate}</div>
      </div>
    </div>
    <p style="text-align: center; margin-top: 20px; font-size: 18px;">
      <strong>Cost: ${formatNumber(upgradeCost)} coins</strong>
    </p>
    <p style="text-align: center; color: ${canUpgrade ? '#90EE90' : '#FF6B6B'};">
      ${canUpgrade ? '✅ You can afford this upgrade!' : '❌ Not enough coins'}
    </p>
    <button class="copy-btn" style="${!canUpgrade ? 'opacity: 0.5; cursor: not-allowed;' : ''}" 
            onclick="${canUpgrade ? 'performUpgrade()' : 'closeModal()'}">
      ${canUpgrade ? '✅ UPGRADE' : '❌ Not Enough'}
    </button>
  `;
  
  openModal(content);
}

function performUpgrade() {
  const upgradeCost = getUpgradeCost(userStats.level);
  
  if (userStats.coins >= upgradeCost) {
    userStats.coins -= upgradeCost;
    userStats.level += 1;
    userStats.mineRate += 1;
    
    updateDisplay();
    saveStats();
    closeModal();
    
    showNotification(`Level upgraded to ${userStats.level}!`, 'success');
    
    if (window.Telegram && window.Telegram.WebApp) {
      sendToTelegram('upgrade', {
        newLevel: userStats.level,
        newMineRate: userStats.mineRate
      });
    }
  }
}

// ========== REFERRAL SYSTEM ==========

function openReferral() {
  const referralCode = userStats.userId;
  const referralLink = `https://t.me/akash_coin_bot?start=${referralCode}`;
  
  const content = `
    <h2>🎁 Referral Program</h2>
    <p style="text-align: center;">
      Invite friends and earn <strong>10% commission</strong> from their earnings!
    </p>
    
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-label">Your Referrals</div>
        <div class="stat-value">${userStats.referrals}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Your Code</div>
        <div class="stat-value" style="font-size: 14px; word-break: break-all;">${referralCode.substring(0, 8)}...</div>
      </div>
    </div>
    
    <p style="margin-top: 20px; word-break: break-all; background: rgba(255, 215, 0, 0.05); padding: 15px; border-radius: 10px; border: 1px solid gold;">
      <strong>Your Link:</strong><br>
      <code style="font-size: 12px;">${referralLink}</code>
    </p>
    
    <button class="copy-btn" onclick="copyToClipboard('${referralLink}', 'Referral link copied! 📋')">📋 Copy Link</button>
    <button class="copy-btn" style="margin-top: 10px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: gold; border: 2px solid gold;" 
            onclick="shareViaWhatsApp('${referralLink}')">📱 Share via WhatsApp</button>
  `;
  
  openModal(content);
}

// ========== WALLET INFO ==========

function openWallet() {
  const timePlayed = Math.floor((Date.now() - userStats.joinedAt) / 1000 / 60);
  
  const content = `
    <h2>💰 Your Wallet</h2>
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-label">Current Coins</div>
        <div class="stat-value">${formatNumber(userStats.coins)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Total Mined</div>
        <div class="stat-value">${formatNumber(userStats.totalMined)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Current Level</div>
        <div class="stat-value">${userStats.level}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Mine Rate</div>
        <div class="stat-value">${userStats.mineRate} /tap</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Referrals</div>
        <div class="stat-value">${userStats.referrals}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Time Played</div>
        <div class="stat-value">${timePlayed}m</div>
      </div>
    </div>
    <button class="copy-btn" style="margin-top: 20px;" onclick="closeModal()">✅ Close</button>
  `;
  
  openModal(content);
}

// ========== LEADERBOARD ==========

function openLeaderboard() {
  const userRank = Math.floor(Math.random() * 10000) + 1;
  const topPlayers = [
    { rank: 1, name: '🦁 LionKing', coins: 5000000 },
    { rank: 2, name: '🐯 TigerPro', coins: 3500000 },
    { rank: 3, name: '🦅 EagleMiner', coins: 2800000 },
    { rank: 4, name: '🐉 DragonX', coins: 2200000 },
    { rank: 5, name: '🦊 FoxClash', coins: 1800000 }
  ];
  
  let leaderboardHTML = `
    <h2>🏆 Leaderboard</h2>
    <p style="text-align: center; color: gold; margin-bottom: 20px;">
      Your Rank: <strong>#${userRank.toLocaleString()}</strong>
    </p>
    <div style="display: flex; flex-direction: column; gap: 10px;">
  `;
  
  topPlayers.forEach(player => {
    leaderboardHTML += `
      <div style="background: rgba(255, 215, 0, 0.05); border-left: 4px solid gold; padding: 12px; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span><strong>${player.rank}. ${player.name}</strong></span>
          <span style="color: gold; font-weight: bold;">${formatNumber(player.coins)}</span>
        </div>
      </div>
    `;
  });
  
  leaderboardHTML += `
    </div>
    <button class="copy-btn" style="margin-top: 20px;" onclick="closeModal()">✅ Close</button>
  `;
  
  openModal(leaderboardHTML);
}

// ========== DAILY BONUS ==========

function openDailyBonus() {
  const now = Date.now();
  const lastBonus = userStats.lastBonus || 0;
  const timeSinceBonus = now - lastBonus;
  const bonusInterval = 24 * 60 * 60 * 1000; // 24 hours
  const timeUntilBonus = Math.max(0, bonusInterval - timeSinceBonus);
  
  const hoursLeft = Math.ceil(timeUntilBonus / (60 * 60 * 1000));
  const canClaimBonus = timeUntilBonus <= 0;
  const bonusAmount = gameConfig.dailyBonusAmount(userStats.level);
  
  const content = `
    <h2>🎯 Daily Bonus</h2>
    <div class="stats-grid">
      <div class="stat-box">
        <div class="stat-label">Bonus Amount</div>
        <div class="stat-value">${formatNumber(bonusAmount)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Status</div>
        <div class="stat-value" style="font-size: 18px;">${canClaimBonus ? '✅ Ready' : '⏳ ' + hoursLeft + 'h'}</div>
      </div>
    </div>
    <p style="text-align: center; margin-top: 20px; font-size: 16px;">
      ${canClaimBonus ? '🎉 Claim your daily bonus now!' : `⏰ Next bonus available in ${hoursLeft} hour${hoursLeft !== 1 ? 's' : ''}`}
    </p>
    <button class="copy-btn" style="${!canClaimBonus ? 'opacity: 0.5; cursor: not-allowed;' : ''}" 
            onclick="${canClaimBonus ? 'claimDailyBonus()' : 'closeModal()'}">
      ${canClaimBonus ? '🎁 CLAIM BONUS' : '⏳ NOT AVAILABLE'}
    </button>
  `;
  
  openModal(content);
}

function claimDailyBonus() {
  const now = Date.now();
  const lastBonus = userStats.lastBonus || 0;
  const timeSinceBonus = now - lastBonus;
  const bonusInterval = 24 * 60 * 60 * 1000;
  
  if (timeSinceBonus >= bonusInterval) {
    const bonusAmount = gameConfig.dailyBonusAmount(userStats.level);
    userStats.coins += bonusAmount;
    userStats.lastBonus = now;
    
    updateDisplay();
    saveStats();
    closeModal();
    
    showNotification(`Claimed ${formatNumber(bonusAmount)} coins!`, 'success');
    
    if (window.Telegram && window.Telegram.WebApp) {
      sendToTelegram('bonus', {
        amount: bonusAmount
      });
    }
  }
}

// ========== NAVIGATION ==========

function goHome() {
  const links = document.querySelectorAll('.footer-link');
  links.forEach(link => link.classList.remove('active'));
  event.target.classList.add('active');
  closeModal();
  showNotification('Home page', 'info');
}

function goMine() {
  const links = document.querySelectorAll('.footer-link');
  links.forEach(link => link.classList.remove('active'));
  event.target.classList.add('active');
  closeModal();
  showNotification('Mining page', 'info');
}

function goFriends() {
  const links = document.querySelectorAll('.footer-link');
  links.forEach(link => link.classList.remove('active'));
  event.target.classList.add('active');
  closeModal();
  showNotification('Friends list', 'info');
  openReferral();
}

function goProfile() {
  const links = document.querySelectorAll('.footer-link');
  links.forEach(link => link.classList.remove('active'));
  event.target.classList.add('active');
  closeModal();
  showNotification('Profile page', 'info');
  openWallet();
}

// ========== UTILITIES ==========

function copyToClipboard(text, message) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification(message || 'Copied to clipboard!', 'success');
  });
}

function shareViaWhatsApp(link) {
  const text = `Join AKASH COIN v3.0! Mine coins and earn rewards! 🚀\n${link}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

// ========== INITIALIZATION ==========

window.addEventListener('load', () => {
  loadStats();
  
  // Close modal when clicking outside
  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') {
      closeModal();
    }
  });
  
  showNotification('AKASH COIN v3.0 loaded!', 'success');
});

// Auto-save every 5 seconds
setInterval(() => {
  saveStats();
}, 5000);
