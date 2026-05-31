const API_URL = 'http://localhost:5000/api/warranty';

// Navigation Elements
const navAdd = document.getElementById('nav-add');
const navView = document.getElementById('nav-view');
const sectionForm = document.getElementById('section-form');
const sectionView = document.getElementById('section-view');

// Form Elements
const warrantyForm = document.getElementById('warranty-form');
const submitBtn = document.getElementById('submit-btn');
const spinner = document.getElementById('spinner');
const btnText = submitBtn.querySelector('span');
const alertBox = document.getElementById('alert-box');

// Table Elements
const warrantyList = document.getElementById('warranty-list');
const warrantyTable = document.getElementById('warranty-table');
const loadingWarranties = document.getElementById('loading-warranties');
const noWarranties = document.getElementById('no-warranties');

// Navigation Logic
navAdd.addEventListener('click', () => {
    navAdd.classList.add('active');
    navView.classList.remove('active');
    sectionForm.classList.add('active-section');
    sectionForm.classList.remove('hidden-section');
    sectionView.classList.remove('active-section');
    sectionView.classList.add('hidden-section');
    hideAlert();
});

navView.addEventListener('click', () => {
    navView.classList.add('active');
    navAdd.classList.remove('active');
    sectionView.classList.add('active-section');
    sectionView.classList.remove('hidden-section');
    sectionForm.classList.remove('active-section');
    sectionForm.classList.add('hidden-section');
    fetchWarranties();
});

// Helper functions for Alert
function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert ${type}`;
    // Remove hidden nicely
    alertBox.classList.remove('hidden');
    
    // Auto hide after 5 seconds
    if (type === 'success') {
        setTimeout(hideAlert, 5000);
    }
}

function hideAlert() {
    alertBox.classList.add('hidden');
    alertBox.className = 'alert hidden';
}

function setLoading(isLoading) {
    if (isLoading) {
        submitBtn.disabled = true;
        btnText.textContent = 'Processing...';
        spinner.classList.remove('hidden');
    } else {
        submitBtn.disabled = false;
        btnText.textContent = 'Register Warranty';
        spinner.classList.add('hidden');
    }
}

// Form Submission
warrantyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    setLoading(true);

    const formData = new FormData(warrantyForm);
    const formProps = Object.fromEntries(formData);
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formProps)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        showAlert('Warranty registered successfully!', 'success');
        warrantyForm.reset();
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        setLoading(false);
    }
});

// Fetching Data
async function fetchWarranties() {
    // UI states
    warrantyTable.classList.add('hidden');
    noWarranties.classList.add('hidden');
    loadingWarranties.classList.remove('hidden');
    warrantyList.innerHTML = '';

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Failed to fetch warranties');
        }
        
        const data = await response.json();
        
        loadingWarranties.classList.add('hidden');

        if (data.length === 0) {
            noWarranties.classList.remove('hidden');
        } else {
            warrantyTable.classList.remove('hidden');
            renderTable(data);
        }
    } catch (error) {
        loadingWarranties.classList.add('hidden');
        noWarranties.classList.remove('hidden');
        noWarranties.innerHTML = `<p style="color: #ef4444;">Error: ${error.message}. Is the backend running?</p>`;
    }
}

function renderTable(warranties) {
    warrantyList.innerHTML = '';
    
    warranties.forEach(w => {
        const row = document.createElement('tr');
        
        // Format date beautifully
        const dateObj = new Date(w.purchase_date);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        row.innerHTML = `
            <td>
                <div style="font-weight: 600;">${escapeHTML(w.product_name)}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${escapeHTML(w.model)}</div>
            </td>
            <td style="font-family: monospace;">${escapeHTML(w.serial_number)}</td>
            <td>
                <div>${escapeHTML(w.customer_name)}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted);">${escapeHTML(w.email)}</div>
            </td>
            <td>${formattedDate}</td>
            <td>${escapeHTML(w.warranty_period)}</td>
            <td><span class="status-badge">Active</span></td>
        `;
        warrantyList.appendChild(row);
    });
}

function escapeHTML(str) {
    return str ? str.toString().replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)) : '';
}
