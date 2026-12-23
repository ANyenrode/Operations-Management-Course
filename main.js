// Main JavaScript file for Operations Management Website

// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(function(popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Active link highlighting based on current page
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        const linkPath = link.getAttribute('href');
        if (currentPath === linkPath) {
            link.classList.add('active');
        }
    });

    // Back to top button functionality
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.style.display = 'block';
            } else {
                backToTopBtn.style.display = 'none';
            }
        });

        backToTopBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Function to toggle dark/light mode if implemented
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-bs-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // Interactive examples initialization
    initInteractiveExamples();
});

// Function to initialize interactive examples
function initInteractiveExamples() {
    // Nash Equilibrium interactive example
    const nashEquilibriumExample = document.getElementById('nash-equilibrium-interactive');
    if (nashEquilibriumExample) {
        const cells = nashEquilibriumExample.querySelectorAll('.game-cell');
        cells.forEach(cell => {
            cell.addEventListener('click', function() {
                // Reset all cells
                cells.forEach(c => c.classList.remove('selected-strategy'));
                
                // Mark selected cell
                this.classList.add('selected-strategy');
                
                // Show explanation based on selected cell
                const rowStrategy = this.dataset.row;
                const colStrategy = this.dataset.col;
                const explanation = document.getElementById('nash-explanation');
                
                // This is just a simplified example - you'd customize this for your specific game matrix
                if (rowStrategy === "1" && colStrategy === "1") {
                    explanation.textContent = "This is a Nash Equilibrium because neither player can improve their payoff by unilaterally changing strategy.";
                } else {
                    explanation.textContent = "This is not a Nash Equilibrium because at least one player can improve their payoff by changing strategy.";
                }
            });
        });
    }
    
    // Supply Chain visualization
    const supplyChainViz = document.getElementById('supply-chain-viz');
    if (supplyChainViz) {
        // Simple animation or interactive elements would be implemented here
        // This would depend on the specific visualization needs
    }
}
