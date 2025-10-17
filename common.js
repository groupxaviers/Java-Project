// Common functions for all pages

// Check authentication
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const authBtn = document.getElementById('authBtn');
    
    if (user) {
        authBtn.textContent = user.name || 'Profile';
        authBtn.href = 'profile.html';
    } else {
        authBtn.textContent = 'Login';
        authBtn.onclick = () => {
            window.location.href = 'login.html';
        };
    }
}

// Run on page load
checkAuth();