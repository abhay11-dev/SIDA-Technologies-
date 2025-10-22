// API Base URL
const API_URL = 'http://localhost:5000/api/users';

// Bootstrap Modal instances
let editModal;
let deleteModal;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Bootstrap modals
    editModal = new bootstrap.Modal(document.getElementById('editModal'));
    deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    
    // Load all users on page load
    loadUsers();
    
    // Event Listeners
    document.getElementById('userForm').addEventListener('submit', handleAddUser);
    document.getElementById('updateUserBtn').addEventListener('click', handleUpdateUser);
    document.getElementById('confirmDeleteBtn').addEventListener('click', handleDeleteUser);
});

// Show alert message
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alertDiv);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.classList.remove('show');
        setTimeout(() => alertDiv.remove(), 150);
    }, 5000);
    
    // Scroll to top to show alert
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();
        
        if (result.success) {
            displayUsers(result.data);
            updateUserCount(result.count);
        } else {
            showAlert('Error loading users', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to connect to server. Please make sure the backend is running.', 'danger');
        displayEmptyState();
    }
}

// Display users in table
function displayUsers(users) {
    const tbody = document.getElementById('userTableBody');
    
    if (users.length === 0) {
        displayEmptyState();
        return;
    }
    
    tbody.innerHTML = users.map((user, index) => `
        <tr>
            <th scope="row">${index + 1}</th>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${user.age}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-warning me-2" onclick="openEditModal('${user._id}')">
                    <i class="bi bi-pencil-fill"></i> Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="openDeleteModal('${user._id}', '${escapeHtml(user.name)}')">
                    <i class="bi bi-trash-fill"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Display empty state
function displayEmptyState() {
    const tbody = document.getElementById('userTableBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="5" class="text-center text-muted py-5">
                <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                <p class="mt-3 mb-0">No users found. Add your first user above!</p>
            </td>
        </tr>
    `;
}

// Update user count badge
function updateUserCount(count) {
    const userCountBadge = document.getElementById('userCount');
    userCountBadge.textContent = `${count} ${count === 1 ? 'User' : 'Users'}`;
}

// Handle add user form submission
async function handleAddUser(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const age = parseInt(document.getElementById('age').value);
    
    // Validate age
    if (age < 1 || age > 150) {
        showAlert('Age must be between 1 and 150', 'warning');
        return;
    }
    
    const userData = { name, email, age };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert('User added successfully!', 'success');
            document.getElementById('userForm').reset();
            loadUsers();
        } else {
            showAlert(result.message || 'Error adding user', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to add user. Please try again.', 'danger');
    }
}

// Open edit modal and populate with user data
async function openEditModal(userId) {
    try {
        const response = await fetch(`${API_URL}/${userId}`);
        const result = await response.json();
        
        if (result.success) {
            const user = result.data;
            document.getElementById('editUserId').value = user._id;
            document.getElementById('editName').value = user.name;
            document.getElementById('editEmail').value = user.email;
            document.getElementById('editAge').value = user.age;
            editModal.show();
        } else {
            showAlert('Error loading user data', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to load user data', 'danger');
    }
}

// Handle update user
async function handleUpdateUser() {
    const userId = document.getElementById('editUserId').value;
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const age = parseInt(document.getElementById('editAge').value);
    
    // Validate age
    if (age < 1 || age > 150) {
        showAlert('Age must be between 1 and 150', 'warning');
        return;
    }
    
    const userData = { name, email, age };
    
    try {
        const response = await fetch(`${API_URL}/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert('User updated successfully!', 'success');
            editModal.hide();
            loadUsers();
        } else {
            showAlert(result.message || 'Error updating user', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to update user. Please try again.', 'danger');
    }
}

// Open delete confirmation modal
function openDeleteModal(userId, userName) {
    document.getElementById('deleteUserId').value = userId;
    document.getElementById('deleteUserName').textContent = userName;
    deleteModal.show();
}

// Handle delete user
async function handleDeleteUser() {
    const userId = document.getElementById('deleteUserId').value;
    
    try {
        const response = await fetch(`${API_URL}/${userId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert('User deleted successfully!', 'success');
            deleteModal.hide();
            loadUsers();
        } else {
            showAlert(result.message || 'Error deleting user', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Failed to delete user. Please try again.', 'danger');
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}