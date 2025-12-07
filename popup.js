// DOM Elements
const jobList = document.getElementById('jobList');
const emptyState = document.getElementById('emptyState');
const saveJobBtn = document.getElementById('saveJobBtn');
const jobModal = document.getElementById('jobModal');
const closeModal = document.getElementById('closeModal');
const cancelJob = document.getElementById('cancelJob');
const saveJob = document.getElementById('saveJob');
const companyInput = document.getElementById('company');
const roleInput = document.getElementById('role');
const urlInput = document.getElementById('url');
const platformSelect = document.getElementById('platform');

// State
let jobs = [];
let isEditing = false;
let currentJobId = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  loadJobs();
  setupEventListeners();
  // Auto-fill form with current tab info when popup opens
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      urlInput.value = tabs[0].url;
      detectPlatform(tabs[0].url);
    }
  });
});

// Event Listeners
function setupEventListeners() {
  saveJobBtn.addEventListener('click', () => {
    isEditing = false;
    currentJobId = null;
    resetForm();
    jobModal.classList.add('active');
  });

  closeModal.addEventListener('click', closeJobModal);
  cancelJob.addEventListener('click', closeJobModal);
  saveJob.addEventListener('click', saveJobHandler);

  // Close modal when clicking outside the modal content
  jobModal.addEventListener('click', (e) => {
    if (e.target === jobModal) {
      closeJobModal();
    }
  });
}

// Load jobs from Chrome storage
function loadJobs() {
  chrome.storage.local.get(['jobs'], (result) => {
    jobs = result.jobs || [];
    renderJobList();
  });
}

// Save jobs to Chrome storage
function saveJobs() {
  return new Promise((resolve) => {
    chrome.storage.local.set({ jobs }, () => {
      renderJobList();
      resolve();
    });
  });
}

// Render job list
function renderJobList() {
  if (jobs.length === 0) {
    jobList.innerHTML = '';
    jobList.appendChild(emptyState);
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';
  
  // Sort jobs by date (newest first)
  const sortedJobs = [...jobs].sort((a, b) => 
    new Date(b.appliedDate) - new Date(a.appliedDate)
  );

  jobList.innerHTML = '';
  
  sortedJobs.forEach(job => {
    const jobElement = createJobElement(job);
    jobList.appendChild(jobElement);
  });
}

// Create job card element
function createJobElement(job) {
  const jobElement = document.createElement('div');
  jobElement.className = 'job-card fade-in';
  jobElement.dataset.id = job.id;
  
  const appliedDate = new Date(job.appliedDate);
  const formattedDate = appliedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const statusClass = `status-${job.status.toLowerCase()}`;
  
  jobElement.innerHTML = `
    <div class="job-header">
      <div>
        <h3 class="job-title">${escapeHtml(job.role)}</h3>
        <div class="job-company">${escapeHtml(job.company)}</div>
      </div>
      <div class="job-actions">
        <button class="btn-icon edit-job" title="Edit">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="btn-icon delete-job" title="Delete">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H5H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M10 11V17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14 11V17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
    <div class="job-meta">
      <span class="status-badge ${statusClass}">${job.status}</span>
      <span>${formattedDate}</span>
      <span class="platform">
        <span class="platform-icon" style="background-color: ${getPlatformColor(job.platform)}"></span>
        ${escapeHtml(job.platform)}
      </span>
    </div>
  `;

  // Add event listeners to the new elements
  const editBtn = jobElement.querySelector('.edit-job');
  const deleteBtn = jobElement.querySelector('.delete-job');
  const statusBadge = jobElement.querySelector('.status-badge');
  
  editBtn.addEventListener('click', () => editJob(job.id));
  deleteBtn.addEventListener('click', () => deleteJob(job.id));
  statusBadge.addEventListener('click', (e) => changeJobStatus(e, job.id));
  
  return jobElement;
}

// Handle save job
async function saveJobHandler() {
  const company = companyInput.value.trim();
  const role = roleInput.value.trim();
  const url = urlInput.value.trim();
  const platform = platformSelect.value;
  
  if (!company || !role || !url) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }

  const jobData = {
    id: isEditing ? currentJobId : Date.now().toString(),
    company,
    role,
    url,
    platform,
    appliedDate: isEditing ? jobs.find(job => job.id === currentJobId).appliedDate : new Date().toISOString(),
    status: isEditing ? jobs.find(job => job.id === currentJobId).status : 'Applied'
  };

  if (isEditing) {
    const index = jobs.findIndex(job => job.id === currentJobId);
    if (index !== -1) {
      jobs[index] = jobData;
    }
    showNotification('Job updated successfully!');
  } else {
    jobs.unshift(jobData);
    showNotification('Job saved successfully!');
  }

  await saveJobs();
  closeJobModal();
}

// Edit job
function editJob(jobId) {
  const job = jobs.find(job => job.id === jobId);
  if (!job) return;

  isEditing = true;
  currentJobId = jobId;
  
  companyInput.value = job.company;
  roleInput.value = job.role;
  urlInput.value = job.url;
  platformSelect.value = job.platform;
  
  jobModal.classList.add('active');
  saveJob.textContent = 'Update Job';
}

// Delete job
function deleteJob(jobId) {
  if (confirm('Are you sure you want to delete this job?')) {
    jobs = jobs.filter(job => job.id !== jobId);
    saveJobs().then(() => {
      showNotification('Job deleted successfully!');
    });
  }
}

// Change job status
function changeJobStatus(event, jobId) {
  const job = jobs.find(job => job.id === jobId);
  if (!job) return;

  const statuses = ['Applied', 'Interview', 'Rejected'];
  const currentIndex = statuses.indexOf(job.status);
  const nextIndex = (currentIndex + 1) % statuses.length;
  job.status = statuses[nextIndex];
  
  saveJobs().then(() => {
    showNotification(`Status updated to ${job.status}`);
  });
  
  // Prevent event bubbling to avoid triggering parent click events
  event.stopPropagation();
}

// Close modal
function closeJobModal() {
  jobModal.classList.remove('active');
  // Small delay to allow the fade-out animation to complete
  setTimeout(() => {
    resetForm();
  }, 200);
}

// Reset form
function resetForm() {
  companyInput.value = '';
  roleInput.value = '';
  urlInput.value = '';
  platformSelect.value = 'LinkedIn';
  saveJob.textContent = 'Save Job';
  
  // Reset any validation states
  document.querySelectorAll('input, select').forEach(input => {
    input.classList.remove('error');
  });
}

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Trigger reflow
  notification.offsetHeight;
  
  // Add show class
  notification.classList.add('show');
  
  // Remove notification after delay
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// Detect platform from URL
function detectPlatform(url) {
  if (!url) return;
  
  const urlObj = new URL(url);
  const hostname = urlObj.hostname;
  
  if (hostname.includes('linkedin.com')) {
    platformSelect.value = 'LinkedIn';
  } else if (hostname.includes('indeed.com')) {
    platformSelect.value = 'Indeed';
  } else if (hostname.includes('wellfound.com') || hostname.includes('angel.co')) {
    platformSelect.value = 'Wellfound';
  } else {
    // Try to extract company name from URL for company websites
    const domain = hostname.replace('www.', '').split('.')[0];
    if (domain) {
      const companyName = domain.charAt(0).toUpperCase() + domain.slice(1);
      // Check if it's a common TLD
      if (!['com', 'org', 'net', 'io', 'co', 'ai', 'dev'].includes(companyName.toLowerCase())) {
        platformSelect.value = 'Company Website';
        // Set the company name if the field is empty
        if (!companyInput.value) {
          companyInput.value = companyName;
        }
      }
    }
  }
  
  // Focus on the first empty field
  if (!companyInput.value) {
    companyInput.focus();
  } else if (!roleInput.value) {
    roleInput.focus();
  }
}

// Get platform color for UI
function getPlatformColor(platform) {
  const colors = {
    'LinkedIn': '#0A66C2',
    'Indeed': '#2164F4',
    'Wellfound': '#14B8A6',
    'Company Website': '#6B7280',
    'Other': '#8B5CF6'
  };
  return colors[platform] || '#6B7280';
}

// Escape HTML to prevent XSS
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'jobInfoDetected') {
    const { company, role, url } = request.data;
    if (company) companyInput.value = company;
    if (role) roleInput.value = role;
    if (url) {
      urlInput.value = url;
      detectPlatform(url);
    }
    
    // Only auto-open the modal if we have some data
    if (company || role) {
      jobModal.classList.add('active');
    }
  }
  
  // Required for async response
  return true;
});
