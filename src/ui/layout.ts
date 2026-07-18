export function pageHeader(title: string, backHref?: string, action?: string): string {
  return `
    <header class="page-header">
      ${backHref ? `<a href="${backHref}" class="back-btn" aria-label="Back">&larr;</a>` : '<span class="back-spacer"></span>'}
      <h1>${escapeHtml(title)}</h1>
      ${action ?? '<span class="back-spacer"></span>'}
    </header>
  `;
}

export function escapeHtml(s: string): string {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}
