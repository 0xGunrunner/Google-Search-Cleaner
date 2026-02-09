// Google Search Cleaner - Content Script
// Removes "Dive deeper in AI Mode" while preserving "Show more"

(function() {
  'use strict';

  // Phrases to remove (case-insensitive matching)
  const BLOCKED_PHRASES = [
    'dive deeper in ai mode',
    'dive deeper',
    'ai mode'
  ];

  // Function to check if element contains blocked text
  function shouldRemove(element) {
    const text = element.textContent.toLowerCase().trim();
    return BLOCKED_PHRASES.some(phrase => text.includes(phrase));
  }

  // Function to remove AI Mode elements
  function cleanPage() {
    let removedCount = 0;

    // Target buttons and links
    const selectors = [
      'button',
      'a[role="button"]',
      'div[role="button"]',
      '[class*="button"]'
    ];

    selectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        if (shouldRemove(el) && !el.textContent.toLowerCase().includes('show more')) {
          // Remove the element and potentially its container
          const parent = el.closest('div[class*="container"], div[jsname], div[data-async-context]');
          if (parent && shouldRemove(parent)) {
            parent.remove();
            removedCount++;
          } else {
            el.remove();
            removedCount++;
          }
        }
      });
    });

    if (removedCount > 0) {
      console.log(`[Google Search Cleaner] Removed ${removedCount} AI Mode element(s)`);
    }
  }

  // Initial cleanup
  cleanPage();

  // Watch for dynamic content changes (Google loads content async)
  const observer = new MutationObserver((mutations) => {
    // Debounce - only run every 100ms max
    clearTimeout(observer.timeoutId);
    observer.timeoutId = setTimeout(cleanPage, 100);
  });

  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Also run on scroll (some content loads on scroll)
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(cleanPage, 200);
  }, { passive: true });

  console.log('[Google Search Cleaner] Extension loaded and monitoring');
})();
