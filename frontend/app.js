// API Base URL
const API_BASE = 'http://localhost:8000';

// Global state
let currentUser = null;
let authToken = null;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('currentUser');
    
    if (token && user) {
        authToken = token;
        currentUser = JSON.parse(user);
        showDashboard(currentUser.role);
    }
    
    // Event listeners
    document.getElementById('loginBtn').addEventListener('click', () => openModal('loginModal'));
    document.getElementById('registerBtn').addEventListener('click', () => openModal('registerModal'));
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
});

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.access_token;
            currentUser = {
                username: data.username,
                role: data.role
            };
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            closeModal('loginModal');
            showDashboard(currentUser.role);
            showNotification('Login successful!', 'success');
        } else {
            showNotification(data.detail || 'Login failed', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    const company_name = document.getElementById('regCompany').value;
    
    try {
        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                username, 
                email, 
                password, 
                role, 
                company_name: company_name || null 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            closeModal('registerModal');
            showNotification('Registration successful! Please login.', 'success');
            openModal('loginModal');
        } else {
            showNotification(data.detail || 'Registration failed', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

// Dashboard selection
function selectDashboard(role) {
    if (!currentUser) {
        showNotification('Please login first', 'warning');
        openModal('loginModal');
        return;
    }
    
    if (currentUser.role !== role) {
        showNotification(`Access denied. You are registered as ${currentUser.role}`, 'error');
        return;
    }
    
    showDashboard(role);
}

// Show dashboard based on role
function showDashboard(role) {
    const mainContent = document.getElementById('mainContent');
    
    switch(role) {
        case 'producer':
            showProducerDashboard();
            break;
        case 'supermarket':
            showSupermarketDashboard();
            break;
        case 'local_market':
            showLocalMarketDashboard();
            break;
        default:
            showNotification('Invalid role', 'error');
    }
}

// Producer Dashboard
function showProducerDashboard() {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50">
            <!-- Header -->
            <div class="bg-white shadow">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between h-16">
                        <div class="flex items-center">
                            <i class="fas fa-tractor text-green-600 text-2xl mr-3"></i>
                            <span class="text-xl font-bold text-gray-900">Producer Dashboard</span>
                        </div>
                        <div class="flex items-center space-x-4">
                            <span class="text-gray-700">Welcome, ${currentUser.username}</span>
                            <button onclick="logout()" class="text-red-600 hover:text-red-800">
                                <i class="fas fa-sign-out-alt mr-1"></i> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <!-- Navigation Tabs -->
                <div class="mb-8">
                    <nav class="flex space-x-8">
                        <button onclick="showProducerTab('upload')" id="uploadTab" class="producer-tab-active px-3 py-2 font-medium text-sm rounded-md">
                            <i class="fas fa-upload mr-2"></i>Upload Stock
                        </button>
                        <button onclick="showProducerTab('history')" id="historyTab" class="producer-tab px-3 py-2 font-medium text-sm rounded-md">
                            <i class="fas fa-history mr-2"></i>Upload History
                        </button>
                    </nav>
                </div>

                <!-- Upload Stock Tab -->
                <div id="uploadContent" class="tab-content">
                    <div class="bg-white rounded-lg shadow p-6">
                        <h2 class="text-2xl font-bold text-gray-900 mb-6">Upload New Stock</h2>
                        <form id="stockUploadForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                                <input type="text" id="productName" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                <select id="category" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                                    <option value="">Select Category</option>
                                    <option value="Dairy">Dairy</option>
                                    <option value="Fruits">Fruits</option>
                                    <option value="Vegetables">Vegetables</option>
                                    <option value="Meat">Meat</option>
                                    <option value="Bakery">Bakery</option>
                                    <option value="Grocery">Grocery</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                                <input type="number" id="quantity" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Price per Unit (₹)</label>
                                <input type="number" step="0.01" id="pricePerUnit" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Manufacturing Date</label>
                                <input type="date" id="manufacturingDate" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                                <input type="date" id="expiryDate" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                            </div>
                            <div class="md:col-span-2">
                                <label class="block text-sm font-medium text-gray-700 mb-2">Storage Type</label>
                                <select id="storageType" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                                    <option value="">Select Storage Type</option>
                                    <option value="Ambient">Ambient</option>
                                    <option value="Refrigerated">Refrigerated</option>
                                    <option value="Frozen">Frozen</option>
                                </select>
                            </div>
                            <div class="md:col-span-2">
                                <button type="submit" class="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-medium">
                                    <i class="fas fa-upload mr-2"></i>Upload Stock
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- History Tab -->
                <div id="historyContent" class="tab-content hidden">
                    <div class="bg-white rounded-lg shadow">
                        <div class="px-6 py-4 border-b border-gray-200">
                            <h2 class="text-2xl font-bold text-gray-900">Upload History</h2>
                        </div>
                        <div id="historyTable" class="p-6">
                            <div class="text-center py-8">
                                <i class="fas fa-spinner fa-spin text-gray-400 text-2xl mb-4"></i>
                                <p class="text-gray-500">Loading history...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add event listeners
    document.getElementById('stockUploadForm').addEventListener('submit', handleStockUpload);
    
    // Load history if on history tab
    loadProducerHistory();
}

// Producer tab switching
function showProducerTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.producer-tab, .producer-tab-active').forEach(btn => {
        btn.className = 'producer-tab px-3 py-2 font-medium text-sm rounded-md text-gray-500 hover:text-gray-700';
    });
    document.getElementById(tab + 'Tab').className = 'producer-tab-active px-3 py-2 font-medium text-sm rounded-md bg-green-100 text-green-700';
    
    // Show/hide content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });
    document.getElementById(tab + 'Content').classList.remove('hidden');
    
    if (tab === 'history') {
        loadProducerHistory();
    }
}

// Handle stock upload
async function handleStockUpload(e) {
    e.preventDefault();
    
    const stockData = {
        product_name: document.getElementById('productName').value,
        category: document.getElementById('category').value,
        quantity: parseInt(document.getElementById('quantity').value),
        price_per_unit: parseFloat(document.getElementById('pricePerUnit').value),
        manufacturing_date: document.getElementById('manufacturingDate').value,
        expiry_date: document.getElementById('expiryDate').value,
        storage_type: document.getElementById('storageType').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/producer/upload-stock`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(stockData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Stock uploaded successfully!', 'success');
            document.getElementById('stockUploadForm').reset();
            // Refresh history if visible
            if (!document.getElementById('historyContent').classList.contains('hidden')) {
                loadProducerHistory();
            }
        } else {
            showNotification(data.detail || 'Upload failed', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

// Load producer history
async function loadProducerHistory() {
    try {
        const response = await fetch(`${API_BASE}/producer/stock-history`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            displayProducerHistory(data.history);
        } else {
            showNotification(data.detail || 'Failed to load history', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

// Display producer history
function displayProducerHistory(history) {
    const historyTable = document.getElementById('historyTable');
    
    if (history.length === 0) {
        historyTable.innerHTML = `
            <div class="text-center py-8">
                <i class="fas fa-inbox text-gray-400 text-3xl mb-4"></i>
                <p class="text-gray-500">No upload history found</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${history.map(item => `
                        <tr>
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${item.Product_Name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.Category}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.Quantity_Available}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹${item.Price_per_Unit}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.Expiry_Date}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                    ${item.Status}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    historyTable.innerHTML = tableHTML;
}

// Supermarket Dashboard (simplified for now)
function showSupermarketDashboard() {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50">
            <div class="bg-white shadow">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between h-16">
                        <div class="flex items-center">
                            <i class="fas fa-store text-blue-600 text-2xl mr-3"></i>
                            <span class="text-xl font-bold text-gray-900">Supermarket Dashboard</span>
                        </div>
                        <div class="flex items-center space-x-4">
                            <span class="text-gray-700">Welcome, ${currentUser.username}</span>
                            <button onclick="logout()" class="text-red-600 hover:text-red-800">
                                <i class="fas fa-sign-out-alt mr-1"></i> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div class="text-center py-20">
                    <i class="fas fa-construction text-blue-600 text-6xl mb-4"></i>
                    <h2 class="text-3xl font-bold text-gray-900 mb-4">Supermarket Dashboard</h2>
                    <p class="text-xl text-gray-600">Coming soon with advanced analytics and redistribution features!</p>
                </div>
            </div>
        </div>
    `;
}

// Local Market Dashboard (simplified for now)


function showLocalMarketDashboard() {
    const mainContent = document.getElementById('mainContent');
    mainContent.innerHTML = `
        <div class="min-h-screen bg-gray-50">
            <div class="bg-white shadow">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between h-16">
                        <div class="flex items-center">
                            <i class="fas fa-shopping-basket text-purple-600 text-2xl mr-3"></i>
                            <span class="text-xl font-bold text-gray-900">Local Market Dashboard</span>
                        </div>
                        <div class="flex items-center space-x-4">
                            <span class="text-gray-700">Welcome, ${currentUser.username}</span>
                            <button onclick="logout()" class="text-red-600 hover:text-red-800">
                                <i class="fas fa-sign-out-alt mr-1"></i> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div class="text-center py-20">
                    <i class="fas fa-construction text-purple-600 text-6xl mb-4"></i>
                    <h2 class="text-3xl font-bold text-gray-900 mb-4">Local Market Dashboard</h2>
                    <p class="text-xl text-gray-600">Coming soon with profit tracking and redistribution recommendations!</p>
                </div>
            </div>
        </div>
    `;
}

// Utility functions
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    authToken = null;
    currentUser = null;
    location.reload();
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg text-white max-w-sm ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
    }`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' : 
                type === 'error' ? 'fa-exclamation-circle' : 
                type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'
            } mr-3"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// CSS for tabs
const style = document.createElement('style');
style.textContent = `
    .producer-tab {
        color: #6b7280;
    }
    .producer-tab:hover {
        color: #374151;
    }
    .producer-tab-active {
        background-color: #dcfce7;
        color: #15803d;
    }
`;
document.head.appendChild(style);
