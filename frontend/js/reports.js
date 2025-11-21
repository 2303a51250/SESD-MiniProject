// Reports management
let allReports = [];

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await loadReports();
    setupFilters();
});

async function loadReports() {
    try {
        const response = await ApiClient.get('/reports');
        allReports = response.reports || [];
        
        renderReports(allReports);
        
        if (allReports.length === 0) {
            showEmptyState();
        }
        
    } catch (error) {
        console.error('Failed to load reports:', error);
        showToast('Failed to load reports', 'error');
    }
}

function renderReports(reports) {
    const container = document.getElementById('reportsList');
    
    if (reports.length === 0) {
        showEmptyState();
        return;
    }
    
    container.innerHTML = reports.map((report, index) => `
        <div class="report-card slide-up card-enter-${(index % 4) + 1}">
            <div class="report-header">
                <div class="report-icon">
                    ${getReportIcon(report.report_type)}
                </div>
                <div class="report-title">
                    <h3>${report.report_name}</h3>
                    <p class="report-type">${formatReportType(report.report_type)}</p>
                </div>
                <div class="report-status">
                    <span class="badge badge-${report.processing_status}">
                        ${report.processing_status.toUpperCase()}
                    </span>
                </div>
            </div>
            
            <div class="report-body">
                <p class="report-description">${report.description || 'No description'}</p>
                
                ${report.extracted_data && report.extracted_data.parameters ? `
                    <div class="report-params">
                        <h4>Parameters Found: ${report.extracted_data.parameters.length}</h4>
                        <ul>
                            ${report.extracted_data.parameters.slice(0, 3).map(p => `
                                <li>${p.name}: ${p.value} ${p.unit || ''}</li>
                            `).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                <div class="report-meta">
                    <span>Uploaded: ${formatDate(report.upload_date)}</span>
                </div>
            </div>
            
            <div class="report-actions">
                <button class="btn-sm btn-primary" onclick="viewReport('${report.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-sm btn-secondary" onclick="downloadReport('${report.id}')">
                    <i class="fas fa-download"></i> Download
                </button>
                <button class="btn-sm btn-danger" onclick="deleteReport('${report.id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function showEmptyState() {
    const container = document.getElementById('reportsList');
    container.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-inbox"></i>
            <h3>No reports yet</h3>
            <p>Upload your first medical report to get started</p>
            <a href="upload-reports.html" class="btn-primary">
                <i class="fas fa-upload"></i> Upload Report
            </a>
        </div>
    `;
}

function setupFilters() {
    // Search
    const searchInput = document.getElementById('searchReports');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function(e) {
            const query = e.target.value.toLowerCase();
            const filtered = allReports.filter(r => 
                r.report_name.toLowerCase().includes(query) ||
                r.description.toLowerCase().includes(query)
            );
            renderReports(filtered);
        }, 300));
    }
    
    // Filter by type
    const filterType = document.getElementById('filterType');
    if (filterType) {
        filterType.addEventListener('change', function() {
            const filtered = this.value ? 
                allReports.filter(r => r.report_type === this.value) : 
                allReports;
            renderReports(filtered);
        });
    }
    
    // Sort
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', function() {
            let sorted = [...allReports];
            
            if (this.value === 'newest') {
                sorted.sort((a, b) => new Date(b.upload_date) - new Date(a.upload_date));
            } else if (this.value === 'oldest') {
                sorted.sort((a, b) => new Date(a.upload_date) - new Date(b.upload_date));
            } else if (this.value === 'name') {
                sorted.sort((a, b) => a.report_name.localeCompare(b.report_name));
            }
            
            renderReports(sorted);
        });
    }
}

function getReportIcon(type) {
    const icons = {
        'blood_test': '<i class="fas fa-vial"></i>',
        'xray': '<i class="fas fa-radiation-alt"></i>',
        'ultrasound': '<i class="fas fa-wave-square"></i>',
        'ecg': '<i class="fas fa-heartbeat"></i>',
        'prescription': '<i class="fas fa-prescription-bottle"></i>',
        'pathology': '<i class="fas fa-flask"></i>',
        'general': '<i class="fas fa-file-medical"></i>'
    };
    return icons[type] || icons['general'];
}

function formatReportType(type) {
    const names = {
        'blood_test': 'Blood Test',
        'xray': 'X-Ray',
        'ultrasound': 'Ultrasound',
        'ecg': 'ECG',
        'prescription': 'Prescription',
        'pathology': 'Pathology',
        'general': 'General Report'
    };
    return names[type] || 'Report';
}

async function viewReport(reportId) {
    try {
        const response = await ApiClient.get(`/reports/${reportId}`);
        const report = response.report;
        
        const modal = document.getElementById('reportModal');
        const modalContent = document.getElementById('modalContent');
        
        modalContent.innerHTML = `
            <div class="report-detail">
                <h2>${report.report_name}</h2>
                <p class="report-type">${formatReportType(report.report_type)}</p>
                
                <div class="report-info">
                    <div class="info-row">
                        <span class="label">Status:</span>
                        <span class="value">${report.processing_status}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Uploaded:</span>
                        <span class="value">${formatDate(report.upload_date)}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">File Size:</span>
                        <span class="value">${report.file_info.file_size} bytes</span>
                    </div>
                </div>
                
                ${report.extracted_data && report.extracted_data.parameters ? `
                    <div class="extracted-data">
                        <h3>Extracted Parameters</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Parameter</th>
                                    <th>Value</th>
                                    <th>Unit</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${report.extracted_data.parameters.map(p => `
                                    <tr>
                                        <td>${p.name}</td>
                                        <td>${p.value}</td>
                                        <td>${p.unit || '-'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : ''}
                
                ${report.extracted_data && report.extracted_data.diagnosis ? `
                    <div class="diagnosis">
                        <h3>Diagnosis</h3>
                        <p>${report.extracted_data.diagnosis}</p>
                    </div>
                ` : ''}
                
                <div class="modal-actions">
                    <button class="btn-primary" onclick="downloadReport('${report.id}')">
                        <i class="fas fa-download"></i> Download
                    </button>
                    <button class="btn-secondary" onclick="closeModal()">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        
    } catch (error) {
        showToast('Failed to load report details', 'error');
    }
}

function closeModal() {
    const modal = document.getElementById('reportModal');
    if (modal) modal.style.display = 'none';
}

async function downloadReport(reportId) {
    try {
        const report = allReports.find(r => r.id === reportId);
        if (!report) return;
        
        // In a real app, this would download the file
        showToast('Download started: ' + report.report_name, 'success');
        
    } catch (error) {
        showToast('Failed to download report', 'error');
    }
}

async function deleteReport(reportId) {
    if (!confirm('Are you sure you want to delete this report?')) return;
    
    try {
        await ApiClient.delete(`/reports/${reportId}`);
        allReports = allReports.filter(r => r.id !== reportId);
        renderReports(allReports);
        showToast('Report deleted successfully', 'success');
        
    } catch (error) {
        showToast('Failed to delete report', 'error');
    }
}

// Close modal on outside click
window.addEventListener('click', function(e) {
    const modal = document.getElementById('reportModal');
    if (modal && e.target === modal) {
        closeModal();
    }
});
