// Function to extract job information from the current page
function extractJobInfo() {
  const url = window.location.href;
  let jobInfo = {
    company: '',
    role: '',
    url: url
  };

  // Helper function to safely get text content
  const getText = (selector) => {
    const element = document.querySelector(selector);
    return element ? element.textContent.trim() : '';
  };

  // LinkedIn Job Posting
  if (url.includes('linkedin.com/jobs/')) {
    jobInfo.company = getText('.job-details-jobs-unified-top-card__company-name') || 
                     getText('.jobs-unified-top-card__company-name');
    jobInfo.role = getText('.job-details-jobs-unified-top-card__job-title') ||
                  getText('.jobs-unified-top-card__job-title');
  }
  // Indeed Job Posting
  else if (url.includes('indeed.com/viewjob') || url.includes('indeed.com/job/')) {
    jobInfo.company = getText('[data-company-name]') || 
                     getText('.jobsearch-CompanyInfoWithoutHeaderImage') ||
                     getText('.jobsearch-CompanyInfoContainer');
    jobInfo.role = getText('.jobsearch-JobInfoHeader-title');
  }
  // Wellfound (formerly AngelList) Job Posting
  else if (url.includes('wellfound.com/jobs/') || url.includes('angel.co/jobs/')) {
    jobInfo.company = getText('a[data-test="CompanyLink"]') || 
                     getText('.company-name');
    jobInfo.role = getText('h1[data-test="JobDetailHeader-title"]') ||
                  getText('.job-title');
  }
  // Generic job page detection (fallback)
  else {
    // Try common selectors for job title
    jobInfo.role = getText('h1.job-title') || 
                   getText('h1.title') ||
                   getText('h1[class*="job"]') ||
                   getText('h1[class*="title"]');
    
    // Try common selectors for company name
    jobInfo.company = getText('.company-name') || 
                     getText('.employer') || 
                     getText('[class*="company"]') ||
                     getText('[class*="employer"]');
    
    // If we couldn't find a company name, try to extract from the URL
    if (!jobInfo.company) {
      const domain = window.location.hostname
        .replace('www.', '')
        .split('.')
        .filter(part => part.length > 3 && !['com', 'org', 'net', 'io', 'co'].includes(part))[0];
      
      if (domain) {
        jobInfo.company = domain.charAt(0).toUpperCase() + domain.slice(1);
      }
    }
  }

  // Clean up the extracted data
  jobInfo.company = jobInfo.company.replace(/^[\s\n]+|[\s\n]+$/g, '').replace(/\n/g, ' ').replace(/\s+/g, ' ');
  jobInfo.role = jobInfo.role.replace(/^[\s\n]+|[\s\n]+$/g, '').replace(/\n/g, ' ').replace(/\s+/g, ' ');

  // Only send the message if we have at least the company or role
  if (jobInfo.company || jobInfo.role) {
    chrome.runtime.sendMessage({
      action: 'jobInfoDetected',
      data: jobInfo
    });
  }
}

// Run the extraction when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', extractJobInfo);
} else {
  extractJobInfo();
}

// Also run extraction when the URL changes (for SPAs like LinkedIn)
let lastUrl = location.href;
new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    // Small delay to allow the page to update
    setTimeout(extractJobInfo, 1000);
  }
}).observe(document, { subtree: true, childList: true });
