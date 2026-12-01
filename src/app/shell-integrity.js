import viewerMark from '../assets/viewer-mark.svg';

// Only the initial application shell is checked. Never rebuild a running session
// containing uploaded documents, open dialogs or edited filter values.
export function hasExpectedViewerShell() {
  const counts = new Map();
  for (const element of document.querySelectorAll('[id]'))
    counts.set(element.id, (counts.get(element.id) || 0) + 1);
  if (!import.meta.env.VIEWER_SHELL_IDS.every((id) => counts.get(id) === 1)) return false;
  const wrappers = document.querySelectorAll('.wrap');
  if (wrappers.length !== 1 || document.querySelectorAll('main').length !== 1) return false;
  const children = [...wrappers[0].children];
  if (children.length !== 2 || children[0].tagName !== 'ASIDE' || children[1].tagName !== 'MAIN')
    return false;
  const panels = [...children[0].children];
  if (
    panels.length !== 3 ||
    panels.map((panel) => panel.id).join(',') !== 'catalogPanel,componentPanel,mappingPanel'
  )
    return false;
  if (document.querySelectorAll('.sidebar-section').length !== 6) return false;
  for (const panel of panels) {
    const sections = [...panel.children];
    if (
      sections.length !== 2 ||
      sections.map((section) => section.dataset.section).join(',') !== 'upload,filters'
    )
      return false;
  }
  return ['homeTab', 'viewSummary', 'listTab', 'componentTab', 'mappingTab'].every(
    (id) => document.getElementById(id).parentElement === children[1],
  );
}

export function ensureViewerShell() {
  if (hasExpectedViewerShell()) return;
  // This is the build's own index.html body, never downloaded/user-provided HTML.
  // An inert template keeps scripts and assets inactive until the clean shell is ready.
  const template = document.createElement('template');
  template.innerHTML = import.meta.env.VIEWER_SHELL_HTML;
  template.content.querySelectorAll('script').forEach((script) => script.remove());
  template.content.querySelector('.viewer-brand-mark').setAttribute('src', viewerMark);
  document.body.replaceChildren(template.content);
  document.body.classList.remove('home-mode', 'print-mode');
  document.documentElement.dataset.viewerShellRecovered = 'true';
  if (!hasExpectedViewerShell()) throw new Error('Invalid bundled Viewer shell');
}
