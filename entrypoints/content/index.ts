import { observeGrades } from '@/core/detect/observe-grades';
import '@/core/animation/styles/overlay.css';
import '@/core/animation/styles/reel.css';
import '@/core/animation/styles/confetti.css';
import '@/sites/studentweb/styles/page.css';
import { studentweb } from '@/sites/studentweb';

function start(): void {
  observeGrades(studentweb);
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
