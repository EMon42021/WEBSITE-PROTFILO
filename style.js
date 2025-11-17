// Theme Management
const themeBtn = document.getElementById('themeBtn');
const htmlElement = document.documentElement;

const savedTheme = localStorage.getItem('theme') || 'dark';
if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    htmlElement.setAttribute('data-theme', 'light');
}

themeBtn.addEventListener('click', () => {
    const isLightMode = document.body.classList.toggle('light-mode');
    const theme = isLightMode ? 'light' : 'dark';
    localStorage.setItem('theme', theme);
    htmlElement.setAttribute('data-theme', theme);
});

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close menu when link is clicked
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// GitHub Repos Fetcher
const GITHUB_USERNAME = 'EMon42021';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos`;

const repoCategories = {
    ai: ['tensorflow', 'pytorch', 'ml', 'ai', 'machine', 'neural'],
    flutter: ['flutter', 'dart'],
    python: ['python'],
    security: ['security', 'crypto', 'encrypt'],
    eee: ['electronics', 'hardware', 'circuit', 'arduino']
};

function categorizeRepo(repo) {
    const name = repo.name.toLowerCase();
    const description = (repo.description || '').toLowerCase();
    const language = (repo.language || '').toLowerCase();
    const content = name + ' ' + description + ' ' + language;

    for (const [category, keywords] of Object.entries(repoCategories)) {
        if (keywords.some(keyword => content.includes(keyword))) {
            return category;
        }
    }
    return 'all';
}

async function fetchGitHubRepos() {
    const container = document.getElementById('repos-container');
    const loading = document.getElementById('repos-loading');
    const error = document.getElementById('repos-error');

    try {
        const response = await fetch(GITHUB_API_URL);
        if (!response.ok) throw new Error('Failed to fetch repos');

        const repos = await response.json();
        loading.style.display = 'none';

        const sortedRepos = repos
            .filter(repo => !repo.fork)
            .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));

        renderRepos(sortedRepos, container);
        setupFilterButtons(sortedRepos);
    } catch (err) {
        console.error('Error fetching repos:', err);
        loading.style.display = 'none';
        error.style.display = 'block';
    }
}

function renderRepos(repos, container, filter = 'all') {
    container.innerHTML = '';

    const filtered = filter === 'all' 
        ? repos 
        : repos.filter(repo => categorizeRepo(repo) === filter);

    if (filtered.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">No repositories found in this category.</p>';
        return;
    }

    filtered.forEach(repo => {
        const category = categorizeRepo(repo);
        const languages = repo.language ? [repo.language] : [];
        
        const card = document.createElement('a');
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.className = 'repo-card';
        card.innerHTML = `
            <h3>${repo.name}</h3>
            <p>${repo.description || 'No description available'}</p>
            <div class="repo-stats">
                ${repo.stargazers_count > 0 ? `
                    <div class="repo-stat">
                        <span>⭐</span>
                        <span>${repo.stargazers_count}</span>
                    </div>
                ` : ''}
                ${repo.forks_count > 0 ? `
                    <div class="repo-stat">
                        <span>🔀</span>
                        <span>${repo.forks_count}</span>
                    </div>
                ` : ''}
            </div>
            ${languages.length > 0 ? `
                <div class="repo-languages">
                    ${languages.map(lang => `<span class="language-badge">${lang}</span>`).join('')}
                </div>
            ` : ''}
        `;
        container.appendChild(card);
    });
}

function setupFilterButtons(repos) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            renderRepos(repos, document.getElementById('repos-container'), filter);
        });
    });
}

// Contact Form Handler
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);
    
    // Create mailto link with form data
    const subject = encodeURIComponent('Contact from Enu Profilo');
    const body = encodeURIComponent(
        `Name: ${data.name}\nEmail: ${data.email}\n\nMessage:\n${data.message}`
    );
    
    window.location.href = `mailto:md.emonhang121@gmail.com?subject=${subject}&body=${body}`;
    
    // Reset form
    contactForm.reset();
});

// Scroll Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe cards for animation
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.tool-card, .project-card, .repo-card').forEach(card => {
        card.style.opacity = '0';
        observer.observe(card);
    });
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchGitHubRepos();
});
