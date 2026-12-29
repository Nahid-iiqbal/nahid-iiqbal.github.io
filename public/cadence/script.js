// ============================================================================
// LINKS CONFIG — edit these two lines with your GitHub repo & APK release URL
// ============================================================================
const CONFIG = {
  githubUrl: 'https://github.com/Nahid-iiqbal/Cadence',
  apkDownloadUrl: 'https://github.com/Nahid-iiqbal/Cadence/releases/download/v1.0.0/Cadence-v1.0.0.apk',
};

(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = root.classList.toggle('dark');
      try {
        localStorage.setItem('cadence_site_theme', isDark ? 'dark' : 'light');
      } catch (e) {}
    });
  }

  // Wire GitHub + direct APK release links
  function parseGitHubRepo(url) {
    try {
      const parsed = new URL(url);
      if (!/github\.com$/i.test(parsed.hostname)) return null;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length < 2) return null;
      return `${parts[0]}/${parts[1].replace(/\.git$/i, '')}`;
    } catch (e) {
      return null;
    }
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  }

  function applyDownloadUrl(url, fileName) {
    if (!url) return;
    document.querySelectorAll('[data-download-link]').forEach((el) => {
      el.setAttribute('href', url);
      if (fileName) {
        el.setAttribute('download', fileName);
      }
      el.setAttribute('rel', 'noopener');
    });
  }

  const repoUrl = CONFIG.githubUrl.trim().replace(/\/+$/, '');
  const repoSlug = parseGitHubRepo(repoUrl);

  if (repoUrl) {
    document.querySelectorAll('[data-github-link]').forEach((el) => {
      el.setAttribute('href', repoUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
      el.setAttribute('title', 'Open GitHub repository');
    });

    const releasesUrl = `${repoUrl}/releases`;
    document.querySelectorAll('[data-releases-link]').forEach((el) => {
      el.setAttribute('href', releasesUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });
  }

  if (CONFIG.apkDownloadUrl.trim()) {
    const directUrl = CONFIG.apkDownloadUrl.trim();
    const urlName = directUrl.split('?')[0].split('/').pop() || 'cadence.apk';
    applyDownloadUrl(directUrl, urlName);
    const nameEl = document.querySelector('[data-apk-name]');
    if (nameEl && urlName.toLowerCase().endsWith('.apk')) {
      nameEl.textContent = urlName;
    }
  }

  if (repoSlug) {
    fetch(`https://api.github.com/repos/${repoSlug}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((release) => {
        if (!release) return;
        const assets = Array.isArray(release.assets) ? release.assets : [];
        const apk = assets.find((a) => /\.apk$/i.test(a.name || ''));

        if (release.tag_name) {
          const badge = document.querySelector('[data-apk-version-badge]');
          const spec = document.querySelector('[data-apk-version]');
          if (badge) badge.textContent = release.tag_name;
          if (spec) spec.textContent = release.tag_name.replace(/^v/i, '');
        }

        if (apk) {
          if (!CONFIG.apkDownloadUrl.trim() && apk.browser_download_url) {
            applyDownloadUrl(apk.browser_download_url, apk.name);
          }
          const nameEl = document.querySelector('[data-apk-name]');
          if (nameEl && apk.name) nameEl.textContent = apk.name;

          const sizeLabel = formatBytes(apk.size);
          if (sizeLabel) {
            document.querySelectorAll('[data-apk-size]').forEach((el) => {
              el.textContent = sizeLabel;
            });
          }

          if (typeof apk.digest === 'string' && apk.digest.startsWith('sha256:')) {
            const hashEl = document.getElementById('checksum-text');
            if (hashEl) hashEl.textContent = apk.digest.slice(7);
          }
        }
      })
      .catch(() => {
        // Keep configured/fallback URL and static metadata when offline or rate-limited
      });
  }

  // Interactive screenshot showcase
  const tabs = Array.from(document.querySelectorAll('.preview-tab'));
  const previewImg = document.getElementById('preview-img');
  const previewTitle = document.getElementById('preview-title');
  const previewDesc = document.getElementById('preview-desc');
  const slideCounter = document.getElementById('slide-counter');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const previewZoomBtn = document.getElementById('preview-zoom-btn');

  let activeIndex = 0;

  function setSlide(index) {
    if (!tabs.length || !previewImg) return;
    activeIndex = (index + tabs.length) % tabs.length;
    const tab = tabs[activeIndex];

    tabs.forEach((btn, i) => {
      const selected = i === activeIndex;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
    });

    const src = tab.dataset.src || '';
    const title = tab.dataset.title || '';
    const desc = tab.dataset.desc || '';
    const alt = tab.dataset.alt || title;

    previewImg.classList.add('is-swapping');
    const nextSrc = src;
    window.setTimeout(() => {
      previewImg.src = nextSrc;
      previewImg.alt = alt;
      previewImg.classList.remove('is-swapping');
    }, 90);

    if (previewTitle) previewTitle.textContent = title;
    if (previewDesc) previewDesc.textContent = desc;
    if (slideCounter) slideCounter.textContent = `${activeIndex + 1} / ${tabs.length}`;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => setSlide(index));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => setSlide(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setSlide(activeIndex + 1));

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-zoom]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.zoom, el.dataset.caption);
    });
  });

  if (previewZoomBtn && previewImg) {
    previewZoomBtn.addEventListener('click', () => {
      const tab = tabs[activeIndex];
      const title = tab?.dataset.title || '';
      const desc = tab?.dataset.desc || '';
      openLightbox(previewImg.src, `${title} — ${desc}`);
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // Copy SHA-256 checksum
  const copyBtn = document.getElementById('copy-checksum');
  const checksumText = document.getElementById('checksum-text');

  if (copyBtn && checksumText) {
    copyBtn.addEventListener('click', async () => {
      const value = checksumText.textContent?.trim() || '';
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = 'Copied!';
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(checksumText);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        copyBtn.textContent = 'Selected';
      }
      window.setTimeout(() => {
        copyBtn.textContent = orig;
      }, 1600);
    });
  }
})();
