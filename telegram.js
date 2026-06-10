// AKASH COIN v3.0 - Telegram Integration

// Telegram WebApp API initialization
let tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
  
  // Set app header color
  tg.setHeaderColor('#020617');
  tg.setBackgroundColor('#020617');
}

// ========== TELEGRAM USER DATA ==========

function getTelegramUser() {
  if (!tg) return null;
  
  return {
    id: tg.initDataUnsafe?.user?.id,
    firstName: tg.initDataUnsafe?.user?.first_name,
    lastName: tg.initDataUnsafe?.user?.last_name,
    username: tg.initDataUnsafe?.user?.username,
    photoUrl: tg.initDataUnsafe?.user?.photo_url,
    isBot: tg.initDataUnsafe?.user?.is_bot
  };
}

// ========== SEND DATA TO TELEGRAM BOT ==========

function sendToTelegram(action, data) {
  if (!tg) {
    console.log('Telegram WebApp not available');
    return;
  }
  
  const payload = {
    action: action,
    userId: getTelegramUser()?.id,
    timestamp: Date.now(),
    data: data
  };
  
  // Send to bot via WebApp.sendData
  try {
    tg.sendData(JSON.stringify(payload));
    console.log('Data sent to Telegram:', payload);
  } catch (e) {
    console.error('Failed to send data to Telegram:', e);
  }
}

// ========== TELEGRAM NOTIFICATIONS ==========

function showTelegramNotification(title, message, icon) {
  if (!tg) return;
  
  try {
    tg.showAlert(`${icon} ${title}\n\n${message}`);
  } catch (e) {
    console.error('Failed to show Telegram notification:', e);
  }
}

function showTelegramConfirm(title, onConfirm, onCancel) {
  if (!tg) return;
  
  try {
    tg.showConfirm(title, (result) => {
      if (result) {
        onConfirm();
      } else {
        onCancel();
      }
    });
  } catch (e) {
    console.error('Failed to show Telegram confirm:', e);
  }
}

// ========== TELEGRAM POPUP ==========

function showTelegramPopup(buttons, title, message) {
  if (!tg) return;
  
  try {
    tg.showPopup({
      title: title,
      message: message,
      buttons: buttons
    }, (id) => {
      console.log('Popup button clicked:', id);
    });
  } catch (e) {
    console.error('Failed to show Telegram popup:', e);
  }
}

// ========== TELEGRAM EVENTS ==========

if (tg) {
  // Handle main button click
  tg.MainButton.text = 'MINE COINS';
  tg.MainButton.show();
  tg.MainButton.onClick(() => {
    mineCoin();
  });
  
  // Handle back button
  tg.BackButton.onClick(() => {
    closeModal();
  });
  
  // Handle viewport changed
  tg.onEvent('viewportChanged', () => {
    console.log('Viewport changed');
  });
  
  // Share game link
  window.shareGame = function() {
    if (tg && tg.shareToChat) {
      tg.shareToChat({
        url: window.location.href,
        title: 'AKASH COIN v3.0',
        description: 'Join me in mining coins! 🚀'
      });
    }
  };
}

// ========== TELEGRAM THEME SUPPORT ==========

function applyTelegramTheme() {
  if (!tg || !tg.colorScheme) return;
  
  const isDark = tg.colorScheme === 'dark';
  
  if (isDark) {
    document.body.style.background = 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e293b 100%)';
  } else {
    document.body.style.background = 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)';
    document.body.style.color = '#000';
  }
}

// Apply theme on load and when it changes
applyTelegramTheme();
if (tg) {
  tg.onEvent('themeChanged', applyTelegramTheme);
}

// ========== TELEGRAM HAPTIC FEEDBACK ==========

function hapticFeedback(type = 'impactOccurred') {
  if (!tg || !tg.HapticFeedback) return;
  
  try {
    if (type === 'light') {
      tg.HapticFeedback.impactOccurred('light');
    } else if (type === 'medium') {
      tg.HapticFeedback.impactOccurred('medium');
    } else if (type === 'heavy') {
      tg.HapticFeedback.impactOccurred('heavy');
    } else if (type === 'notification') {
      tg.HapticFeedback.notificationOccurred('success');
    } else if (type === 'selection') {
      tg.HapticFeedback.selectionChanged();
    }
  } catch (e) {
    console.error('Haptic feedback failed:', e);
  }
}

// Add haptic feedback to mining
const originalMineCoin = window.mineCoin;
window.mineCoin = function() {
  hapticFeedback('light');
  originalMineCoin();
};

// ========== TELEGRAM STORAGE API ==========

function saveTelegramData(key, value) {
  if (!tg || !tg.CloudStorage) return;
  
  try {
    tg.CloudStorage.setItem(key, JSON.stringify(value), (err) => {
      if (err) {
        console.error('Failed to save to Telegram Cloud Storage:', err);
      } else {
        console.log('Saved to Telegram Cloud Storage:', key);
      }
    });
  } catch (e) {
    console.error('CloudStorage error:', e);
  }
}

function getTelegramData(key, callback) {
  if (!tg || !tg.CloudStorage) return;
  
  try {
    tg.CloudStorage.getItem(key, (err, result) => {
      if (err) {
        console.error('Failed to get from Telegram Cloud Storage:', err);
        callback(null);
      } else {
        callback(result ? JSON.parse(result) : null);
      }
    });
  } catch (e) {
    console.error('CloudStorage error:', e);
    callback(null);
  }
}

// ========== TELEGRAM WINDOW INFO ==========

console.log('Telegram WebApp Info:', {
  ready: !!tg,
  user: getTelegramUser(),
  viewportHeight: tg?.viewportHeight,
  viewportStableHeight: tg?.viewportStableHeight,
  isExpanded: tg?.isExpanded,
  platform: tg?.platform,
  version: tg?.version
});
