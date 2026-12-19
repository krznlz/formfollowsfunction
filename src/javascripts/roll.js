// Only text links roll. The second line is decorative, so assistive
// technology reads a single label and the link's hit area stays fixed.
for (const link of document.querySelectorAll('.mast-links a, .mast-cta, .rule-link, .roll-text, .fx-stage-copy a, .fz-method-link, .fw-contact-link')) {
  const roll = document.createElement('span');
  const label = document.createElement('span');
  label.textContent = link.textContent.trim();
  const next = label.cloneNode(true);
  next.setAttribute('aria-hidden', 'true');
  roll.className = 'nav-roll';
  roll.append(label, next);
  link.replaceChildren(roll);
}
