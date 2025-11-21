// Notifications management
let allNotifications = [];

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await loadNotifications();
    setupFilters();
    startPolling();
});

async function loadNotifications() {
    try {
        const response = await ApiClient.get('/notifications');
        allNotifications = response.notifications || [];
        
        renderNotifications(allNotifications);
        updateUnreadBadge(response.unread_count);
        
    } catch (error) {
        console.error('Failed to load notifications:', error);
        showToast('Failed to load notifications', 'error');
    }
}

function renderNotifications(notifications) {
    const container = document.getElementById('notificationsList');
    
    if (notifications.length === 0) {
        container.style.display = 'none';
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    
    document.getElementById('emptyState').style.display = 'none';
    container.style.display = 'block';
    
    container.innerHTML = notifications.map(notif => `
        <div class="notification-item ${notif.is_read ? '' : 'unread'}" data-id="${notif.id}">
            <div class="notification-icon ${notif.type}">
                <i class="fas fa-${getNotificationIcon(notif.type)}"></i>
            </div>
            <div class="notification-content">
                <h3>${notif.title}</h3>
                <p>${notif.message}</p>
                <span class="notification-time">${getTimeAgo(notif.created_at)}</span>
            </div>
            <button class="notification-close" onclick="deleteNotification('${notif.id}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function setupFilters() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.dataset.filter;
            
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            let filtered = allNotifications;
            
            if (filter === 'unread') {
                filtered = allNotifications.filter(n => !n.is_read);
            } else if (filter === 'alerts') {
                filtered = allNotifications.filter(n => n.type === 'alert');
            } else if (filter === 'reminders') {
                filtered = allNotifications.filter(n => n.type === 'reminder');
            }
            
            renderNotifications(filtered);
        });
    });
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'alert': 'exclamation-triangle',
        'info': 'info-circle',
        'warning': 'bell',
        'reminder': 'calendar-check'
    };
    return icons[type] || 'bell';
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60,
        second: 1
    };
    
    for (const [key, value] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / value);
        if (interval >= 1) {
            return `${interval} ${key}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

async function deleteNotification(notifId) {
    try {
        await ApiClient.delete(`/notifications/${notifId}`);
        allNotifications = allNotifications.filter(n => n.id !== notifId);
        renderNotifications(allNotifications);
        showToast('Notification deleted', 'success');
        
    } catch (error) {
        showToast('Failed to delete notification', 'error');
    }
}

async function markAsRead(notifId) {
    try {
        await ApiClient.post(`/notifications/${notifId}/read`, {});
        const notif = allNotifications.find(n => n.id === notifId);
        if (notif) notif.is_read = true;
        renderNotifications(allNotifications);
        
    } catch (error) {
        console.error('Failed to mark as read:', error);
    }
}

document.addEventListener('click', function(e) {
    if (e.target.closest('.notification-item')) {
        const notifId = e.target.closest('.notification-item').dataset.id;
        markAsRead(notifId);
    }
});

document.getElementById('markAllRead')?.addEventListener('click', async function() {
    try {
        await ApiClient.post('/notifications/read-all', {});
        allNotifications.forEach(n => n.is_read = true);
        renderNotifications(allNotifications);
        showToast('All notifications marked as read', 'success');
        
    } catch (error) {
        showToast('Failed to mark all as read', 'error');
    }
});

function updateUnreadBadge(count) {
    const badge = document.querySelector('[data-unread-count]');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'block' : 'none';
    }
}

// Poll for new notifications every 30 seconds
function startPolling() {
    setInterval(async function() {
        try {
            const response = await ApiClient.get('/notifications?limit=5');
            const newNotifs = response.notifications || [];
            
            // Check if there are new notifications
            const newUnread = newNotifs.filter(n => !n.is_read);
            if (newUnread.length > 0) {
                updateUnreadBadge(newUnread.length);
            }
            
        } catch (error) {
            console.error('Polling error:', error);
        }
    }, 30000); // Poll every 30 seconds
}
