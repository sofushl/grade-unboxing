import { observeGrades } from '@/core/detect/observe-grades';
import type { GradeSite } from '@/core/site';
import '@/core/animation/styles/overlay.css';
import '@/core/animation/styles/reel.css';
import '@/core/animation/styles/confetti.css';
import '@/sites/studentweb/styles/page.css';
import { studentweb } from '@/sites/studentweb';
import { inspera } from '@/sites/inspera';
import { coverInsperaGradeBox } from '@/sites/inspera/wrap-grade';

function siteForHost(hostname: string): GradeSite {
  return hostname.endsWith('.inspera.no') ? inspera : studentweb;
}

function start(): void {
  const site = siteForHost(location.hostname);
  observeGrades(site);
  if (site === inspera) {
    coverInsperaGradeBox();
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
  matches: ['https://fsweb.no/studentweb/resultater.jsf*', 'https://*.inspera.no/*'],
  runAt: 'document_start',
});

export default contentScript;
