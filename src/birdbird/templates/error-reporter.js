/**
 * birdbird frontend error reporter.
 *
 * Posts genuine frontend failures to BIRDBIRD_CONFIG.errorReportUrl (e.g. a
 * ferrtrap-style endpoint). Off unless that is set, and never active on
 * localhost. Deliberately quiet, because each report may page someone:
 * extension/cross-origin noise, aborted media and navigation-teardown errors are
 * ignored, and at most MAX_REPORTS distinct reports are sent per page load.
 *
 * Exposes window.birdbirdReportError(errorType, errorText, level) for code that
 * catches its own errors (e.g. the viewer's data-loading try/catch blocks).
 *
 * @author Claude Opus 5.5 Anthropic
 */

(function() {
  'use strict';

  const MAX_REPORTS = 3;
  const config = window.BIRDBIRD_CONFIG || {};
  const endpoint = config.errorReportUrl;
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  let sent = 0;
  let leaving = false;
  const seen = new Set();

  // Fetches torn down by navigation surface as "Failed to fetch"; stop reporting once the page is going away.
  window.addEventListener('pagehide', function() { leaving = true; });

  /**
   * Send one report (fire-and-forget; the reporter never reports its own failures).
   *
   * @author Claude Opus 5.5 Anthropic
   */
  function report(errorType, errorText, level) {
    if (!endpoint || isLocal || leaving || sent >= MAX_REPORTS) return;
    // A visitor who is plainly offline is not a site fault (cannot detect "wifi but no internet")
    if (navigator.onLine === false) return;
    const key = errorType + '|' + errorText;
    if (seen.has(key)) return;
    seen.add(key);
    sent++;
    try {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          level: level === 'warn' ? 'warn' : 'error',
          errortype: String(errorType).slice(0, 50),
          url: location.href.slice(0, 100),
          errortext: String(errorText).slice(0, 1024)
        })
      }).catch(function() {});
    } catch (e) {
      // ignore
    }
  }

  window.birdbirdReportError = report;

  if (!endpoint || isLocal) return;

  // Uncaught script errors from this origin only ("Script error." = cross-origin/extension, no detail).
  window.addEventListener('error', function(event) {
    const target = event.target;
    if (target && (target.tagName === 'VIDEO' || target.tagName === 'AUDIO' || target.tagName === 'SOURCE')) {
      reportMediaError(target);
      return;
    }
    if (!event.message || event.message === 'Script error.') return;
    if (event.filename && !event.filename.startsWith(location.origin)) return;
    report('js_error', event.message + ' @ ' + (event.filename || '').replace(location.origin, '') + ':' + event.lineno);
  }, true); // capture: media/source error events do not bubble

  window.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason;
    const message = reason && reason.message ? reason.message : String(reason);
    // play() rejected by autoplay policy or interrupted by a new load: not a fault
    if (reason && (reason.name === 'NotAllowedError' || reason.name === 'AbortError')) return;
    report('unhandled_rejection', message);
  });

  /**
   * Report a <video>/<audio> failure, ignoring user/navigation aborts (MediaError code 1).
   *
   * @author Claude Opus 5.5 Anthropic
   */
  function reportMediaError(target) {
    // An empty src="" placeholder (set before JS assigns the real URL) resolves to the page itself and "fails"
    if (target.hasAttribute('src') && !target.getAttribute('src').trim()) return;
    const media = target.tagName === 'SOURCE' ? target.parentElement : target;
    // Browsers without the codec skip a <source> whose type they cannot play, firing error at it
    const type = target.tagName === 'SOURCE' ? target.getAttribute('type') : null;
    if (type && media && media.canPlayType && media.canPlayType(type) === '') return;
    const mediaError = media && media.error;
    if (mediaError && mediaError.code === 1) return;
    const src = (target.currentSrc || target.src || '').replace(location.origin, '');
    const detail = mediaError ? 'code ' + mediaError.code + (mediaError.message ? ' ' + mediaError.message : '') : 'source failed to load';
    report('media_error', detail + ': ' + src);
  }
})();
