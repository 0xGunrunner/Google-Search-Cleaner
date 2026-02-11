// Google Search Cleaner - Content Script
// Removes "Dive deeper in AI Mode" buttons and "AI Mode" navigation tab
// Preserves AI Overview content and "Show more" buttons
// Uses only stable semantic selectors — no dynamic class names

(function() {
  'use strict';

  const BLOCKED_PHRASES = [
    'dive deeper in ai mode',
    'dive deeper',
  ];

  function shouldRemove(element) {
    const text = element.textContent.toLowerCase().trim();
    return BLOCKED_PHRASES.some(phrase => text.includes(phrase));
  }

  // Get direct text content of an element (ignoring children)
  function getDirectText(element) {
    return Array.from(element.childNodes)
      .filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent.trim().toLowerCase())
      .join('');
  }

  // Get shallow text (element + 1 level deep only)
  function getShallowText(element) {
    let text = '';
    element.childNodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) {
        text += n.textContent;
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        n.childNodes.forEach(c => {
          if (c.nodeType === Node.TEXT_NODE) {
            text += c.textContent;
          }
        });
      }
    });
    return text.trim().toLowerCase();
  }

  function cleanPage() {
    let removedCount = 0;

    // === 1. Remove "Dive deeper in AI Mode" buttons ===
    ['button', 'a[role="button"]', 'div[role="button"]'].forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        if (shouldRemove(el) && !el.textContent.toLowerCase().includes('show more')) {
          const parent = el.closest('div[jsname], div[data-async-context]');
          if (parent && shouldRemove(parent)) {
            parent.remove();
          } else {
            el.remove();
          }
          removedCount++;
        }
      });
    });

    // === 2. Remove "AI Mode" nav tab via role="listitem" ===
    document.querySelectorAll('div[role="listitem"]').forEach(el => {
      const text = getShallowText(el);
      if (text === 'ai mode') {
        el.remove();
        removedCount++;
      }
    });

    // === 3. Remove via href pattern (AI Mode links to udm=50 or /search?udm=) ===
    document.querySelectorAll('a[href*="udm="], a[href*="ai_mode"], a[href*="aimode"]').forEach(el => {
      const text = el.textContent.toLowerCase().trim();
      if (text === 'ai mode') {
        const listItem = el.closest('div[role="listitem"]');
        if (listItem) {
          listItem.remove();
        } else {
          el.remove();
        }
        removedCount++;
      }
    });

    // === 4. Fallback: scan nav area for any link/div with exact "AI Mode" text ===
    document.querySelectorAll('div[role="navigation"] a, div[role="navigation"] div[role="tab"]').forEach(el => {
      const text = el.textContent.toLowerCase().trim();
      if (text === 'ai mode') {
        const listItem = el.closest('div[role="listitem"]');
        if (listItem) {
          listItem.remove();
        } else {
          el.remove();
        }
        removedCount++;
      }
    });

    // === 5. Last resort: position-based scan ===
    // Only runs if nothing was caught above
    if (removedCount === 0) {
      const allLinks = document.querySelectorAll('a');
      allLinks.forEach(el => {
        const text = el.textContent.toLowerCase().trim();
        if (text === 'ai mode') {
          const rect = el.getBoundingClientRect();
          // Only target elements in the top nav area
          if (rect.top < 200 && rect.top > 0) {
            const wrapper = el.closest('div[role="listitem"]') || el.parentElement;
            wrapper.remove();
            removedCount++;
          }
        }
      });
    }

    if (removedCount > 0) {
      console.log(`[Google Search Cleaner] Removed ${removedCount} AI Mode element(s)`);
    }
  }

  // Staggered initial runs for async-loaded nav
  setTimeout(cleanPage, 0);
  setTimeout(cleanPage, 150);
  setTimeout(cleanPage, 500);
  setTimeout(cleanPage, 1500);

  // MutationObserver for dynamic content
  const observer = new MutationObserver(() => {
    clearTimeout(observer.timeoutId);
    observer.timeoutId = setTimeout(cleanPage, 100);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Scroll handler for lazy-loaded content
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(cleanPage, 200);
  }, { passive: true });

  console.log('[Google Search Cleaner] Extension loaded and monitoring');
})();
