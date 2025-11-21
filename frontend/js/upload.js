// File upload handler
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');

if (uploadArea) {
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());
}

fileInput?.addEventListener('change', handleFileSelect);

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave() {
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    handleFiles(files);
}

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

async function handleFiles(files) {
    if (files.length === 0) return;
    
    const file = files[0];
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg'];
    
    if (!allowedTypes.includes(file.type)) {
        showToast('Only PDF and image files are allowed', 'error');
        return;
    }
    
    if (file.size > 16 * 1024 * 1024) {
        showToast('File size must be less than 16MB', 'error');
        return;
    }
    
    // Upload file
    await uploadReport(file);
}

async function uploadReport(file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('report_name', document.getElementById('reportName')?.value || 'Medical Report');
    formData.append('report_type', document.getElementById('reportType')?.value || 'general');
    formData.append('description', document.getElementById('description')?.value || '');
    formData.append('tags', document.getElementById('tags')?.value || '');
    
    try {
        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.disabled = true;
        uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${StorageManager.getToken()}`
            },
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showToast('Report uploaded successfully! Processing...', 'success');
            setTimeout(() => {
                window.location.href = 'user-reports.html';
            }, 2000);
        } else {
            showToast(result.error || 'Upload failed', 'error');
        }
        
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = '<i class="fas fa-upload"></i> Upload Report';
        
    } catch (error) {
        showToast('Upload failed: ' + error.message, 'error');
    }
}
