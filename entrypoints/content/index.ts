import { observeGrades } from '@/core/detect/observe-grades';
import type { GradeSite } from '@/core/site';
import '@/core/animation/styles/overlay.css';
import '@/core/animation/styles/reel.css';
import '@/core/animation/styles/confetti.css';
import '@/sites/studentweb/styles/page.css';
import { studentweb } from '@/sites/studentweb';

function siteForHost(hostname: string): GradeSite | null {
  return hostname === 'fsweb.no' ? studentweb : null;
}

function start(): void {
  const site = siteForHost(location.hostname);
  if (site !== null) {
    observeGrades(site);
  }
}

const contentScript: ReturnType<typeof defineContentScript> = defineContentScript({
  main() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
      return;
    }
    start();
  },
  matches: ['https://fsweb.no/studentweb/resultater.jsf*'],
  runAt: 'document_start',
});

export default contentScript;
