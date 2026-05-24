/**
 * Page Transition & Loader Handler
 * Provides smooth page transitions across the website
 */

document.addEventListener('DOMContentLoaded', () => {
    const pageLoader = document.getElementById('pageLoader');

    // Hide loader when page is fully loaded
    if (pageLoader) {
        // Short delay to ensure smooth animation
        setTimeout(() => {
            pageLoader.classList.add('hidden');
        }, 200);
    }

    // Handle all internal links for smooth transitions
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');

        // Only handle internal links (not external, anchors, or javascript)
        if (href &&
            !href.startsWith('http') &&
            !href.startsWith('#') &&
            !href.startsWith('javascript:') &&
            !href.startsWith('tel:') &&
            !href.startsWith('mailto:') &&
            !link.hasAttribute('target')) {

            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Show loader
                if (pageLoader) {
                    pageLoader.classList.remove('hidden');
                }

                // Navigate after short delay
                setTimeout(() => {
                    window.location.href = href;
                }, 250);
            });
        }
    });
});

// Also hide loader when window finishes loading all resources
window.addEventListener('load', () => {
    const pageLoader = document.getElementById('pageLoader');
    if (pageLoader) {
        pageLoader.classList.add('hidden');
    }
});
