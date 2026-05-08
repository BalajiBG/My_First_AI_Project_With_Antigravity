document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.querySelector('.login-btn');
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notificationMessage');
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Form inputs
        const role = document.getElementById('role').value;
        const userId = document.getElementById('userId').value.trim();
        const password = document.getElementById('password').value;
        
        // Basic Validation
        if (!userId || !password) {
            showNotification('Please fill in all fields', 'error');
            return;
        }

        // Simulate API call and loading state
        loginBtn.classList.add('loading');
        
        setTimeout(() => {
            loginBtn.classList.remove('loading');
            
            // Dummy authentication check
            if (userId === 'admin' && password === 'admin') {
                showNotification(`Successfully logged in as ${role}!`, 'success');
                // You would typically redirect here
                // window.location.href = '/dashboard';
            } else {
                showNotification('Invalid credentials. Try admin/admin', 'error');
            }
        }, 1500);
    });
    
    // Add micro-interactions for input fields
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.style.transform = 'translateY(-2px)';
            input.parentElement.style.transition = 'transform 0.3s ease';
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.style.transform = 'translateY(0)';
        });
    });

    let notificationTimeout;
    function showNotification(message, type) {
        notificationMessage.textContent = message;
        notification.className = `notification show ${type}`;
        
        clearTimeout(notificationTimeout);
        notificationTimeout = setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
});
