# AppliedLater - Smart Job Application Tracker

A minimalist Chrome extension to help you track job applications across multiple job boards without leaving your browser.

## Features

- One-click job application saving
- Automatic detection of job details (company, role, URL)
- Track application status (Applied, Interview, Rejected)
- Clean, modern UI with dark/light theme support
- Works with LinkedIn, Indeed, Wellfound, and company career pages
- No account or signup required
- All data stored locally in your browser

## Installation


### Manual Installation

1. Download or clone this repository
2. Open Chrome and go to chrome://extensions/
3. Enable "Developer mode" in the top-right corner
4. Click "Load unpacked" and select the extension directory
5. The extension icon should appear in your Chrome toolbar

## How to Use

1. *Save a Job:*
   - Navigate to any job posting on LinkedIn, Indeed, Wellfound, or company career pages
   - Click the AppliedLater extension icon
   - Click "Save this job"
   - Review and edit the job details if needed
   - Click "Save Job"

2. *Track Your Applications:*
   - Click the extension icon to view all saved jobs
   - Update status by clicking on the status badge (cycles through Applied → Interview → Rejected)
   - Edit or delete jobs using the action buttons

3. *Keyboard Shortcuts:*
   - Alt+Shift+S - Quick save current job (configurable in Chrome extensions settings)

## Data & Privacy

- All your job application data is stored locally in your browser using chrome.storage.local
- No data is ever sent to any external servers
- Your data will persist even if you uninstall the extension (you can export it first if needed)

## Supported Platforms

- LinkedIn Jobs
- Indeed
- Wellfound (formerly AngelList)
- Most company career pages

## Troubleshooting

- If job details aren't automatically detected, you can always enter them manually
- Make sure you're on the actual job posting page, not the job search results
- Try refreshing the page if the extension doesn't detect the job details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

---

Built with ❤ for job seekers everywhere
