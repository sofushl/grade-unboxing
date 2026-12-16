import { observeGrades } from '@/core/detect/observe-grades';
import '@/core/animation/overlay.css';
import '@/sites/studentweb/page.css';
import { studentweb } from '@/sites/studentweb';

const contentScript: ReturnType<typeof defineContentScript> = defineContentScript({
  main() {
    if (document.readyState === 'loading') {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          observeGrades(studentweb);
        },
        { once: true },
      );
      return;
    }
    observeGrades(studentweb);
  },
  matches: ['https://fsweb.no/studentweb/resultater.jsf*'],
  runAt: 'document_start',
});

export default contentScript;
