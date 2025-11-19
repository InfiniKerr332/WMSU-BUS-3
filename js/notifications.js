// Notification Bell System - FIXED VERSION
let notificationCheckInterval;

function initNotifications() {
    console.log('Initializing notifications...');
    
    // Check immediately
    checkNotifications();
    
    // Then check every 30 seconds
    notificationCheckInterval = setInterval(checkNotifications, 30000);
    
    // Bell click handler
    const bell = document.getElementById('notificationBell');
    if (bell) {
        bell.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleNotificationDropdown();
        });
        console.log('Notification bell click handler attached');
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('notificationDropdown');
        const bellElement = document.getElementById('notificationBell');
        
        if (dropdown && bellElement && !bellElement.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('show');
        }
    });
}

function checkNotifications() {
    const url = window.location.pathname.includes('admin') 
        ? '../api/get_notifications.php' 
        : '../api/get_notifications.php';
    
    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            if (data.success) {
                updateNotificationBell(data.count);
                updateNotificationDropdown(data.notifications);
            }
        })
        .catch(error => {
            console.error('Notification check failed:', error);
        });
}

function updateNotificationBell(count) {
    const countElement = document.getElementById('notificationCount');
    
    if (countElement) {
        if (count > 0) {
            countElement.textContent = count > 99 ? '99+' : count;
            countElement.classList.add('show');
        } else {
            countElement.classList.remove('show');
        }
    }
}

function updateNotificationDropdown(notifications) {
    const dropdown = document.getElementById('notificationDropdown');
    
    if (!dropdown) return;
    
    if (!notifications || notifications.length === 0) {
        dropdown.innerHTML = '<div class="notification-header">Notifications</div><div class="notification-empty">No new notifications</div>';
        return;
    }
    
    let html = '<div class="notification-header">Notifications</div>';
    html += '<div class="notification-body">';
    
    notifications.forEach(notif => {
        const timeAgo = getTimeAgo(notif.created_at);
        const link = notif.link ? `onclick="handleNotificationClick(${notif.id}, '${notif.link}')"` : '';
        const cursor = notif.link ? 'cursor: pointer;' : '';
        
        html += `
            <div class="notification-item unread" ${link} style="${cursor}">
                <div class="notification-title">${escapeHtml(notif.title)}</div>
                <div class="notification-message">${escapeHtml(notif.message)}</div>
                <div class="notification-time">${timeAgo}</div>
            </div>
        `;
    });
    
    html += '</div>';
    html += '<div class="notification-footer"><button onclick="markAllAsRead()">Mark all as read</button></div>';
    
    dropdown.innerHTML = html;
}

function toggleNotificationDropdown() {
    const dropdown = document.getElementById('notificationDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

function handleNotificationClick(notificationId, link) {
    fetch(`../api/mark_notification_read.php?id=${notificationId}`)
        .then(() => {
            checkNotifications();
            if (link) {
                window.location.href = link;
            }
        })
        .catch(error => console.error('Error:', error));
}

function markAllAsRead() {
    fetch('../api/get_notifications.php?mark_read=1')
        .then(() => {
            checkNotifications();
            const dropdown = document.getElementById('notificationDropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        })
        .catch(error => console.error('Error:', error));
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = Math.floor((now - time) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' hr ago';
    if (diff < 604800) return Math.floor(diff / 86400) + ' days ago';
    return 'Long ago';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNotifications);
} else {
    initNotifications();
}