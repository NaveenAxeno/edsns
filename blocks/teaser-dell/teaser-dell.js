// teaser-dell.js
export default function decorate(block) {
  const picture = block.querySelector('picture');

  // ── Rebuild two-column layout ──
  const contentDiv = document.createElement('div');
  contentDiv.className = 'teaser-dell__content';

  const imageDiv = document.createElement('div');
  imageDiv.className = 'teaser-dell__image';

  if (picture) {
    imageDiv.appendChild(picture);
  }

  // Gather all content from every cell that doesn't hold the picture
  block.querySelectorAll(':scope > div > div').forEach(cell => {
    if (cell.contains(picture)) return;
    [...cell.childNodes].forEach(node => {
      contentDiv.appendChild(node.cloneNode(true));
    });
  });

  // ── Fix CTAs ──
  // EDS doc authoring emits each CTA as:
  //   <p>Learn More</p>  <p><a href="...">https://...</a></p>
  // We need to find those pairs and collapse them into one <div class="teaser-dell__ctas">

  const allNodes = [...contentDiv.childNodes];
  const ctasDiv = document.createElement('div');
  ctasDiv.className = 'teaser-dell__ctas';

  // Collect all <p> tags that are purely a link (the URL paragraphs)
  // and their preceding label <p> tags
  const paragraphs = [...contentDiv.querySelectorAll('p')];
  const ctaLabels = {}; // text → anchor element

  // Pass 1: find all anchor-only paragraphs and their preceding sibling label
  const toRemove = new Set();

  paragraphs.forEach((p, i) => {
    const a = p.querySelector('a');
    const onlyLink = a && p.textContent.trim() === a.textContent.trim();
    if (!onlyLink) return;

    // Look for a preceding label paragraph (no anchor, just text)
    let labelText = '';
    const prev = paragraphs[i - 1];
    if (prev && !prev.querySelector('a')) {
      labelText = prev.textContent.trim();
      toRemove.add(prev);
    }

    toRemove.add(p);

    if (!labelText) labelText = a.textContent.trim();

    // Build the styled link
    const link = document.createElement('a');
    link.href = a.href;

    if (ctasDiv.children.length === 0) {
      // First CTA → primary button
      link.textContent = labelText || 'Learn More';
      link.className = 'teaser-dell__btn-primary';
    } else {
      // Second CTA → ghost text link
      link.textContent = labelText || 'Sign In';
      link.className = 'teaser-dell__btn-text';
    }

    ctasDiv.appendChild(link);
  });

  // Remove the raw CTA paragraphs
  toRemove.forEach(el => el.remove());

  // Append the rebuilt CTAs div
  if (ctasDiv.children.length > 0) {
    contentDiv.appendChild(ctasDiv);
  }

  // ── Rebuild block ──
  block.innerHTML = '';
  const inner = document.createElement('div');
  inner.className = 'teaser-dell__inner';
  inner.appendChild(contentDiv);
  inner.appendChild(imageDiv);
  block.appendChild(inner);
}