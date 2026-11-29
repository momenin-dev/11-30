document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // ELEMENTS
  // ==========================================

  const leaves = Array.from(document.querySelectorAll('.leaf'));
  const totalLeaves = leaves.length;

  let currentLeaf = 0;
  let isAnimating = false;
  let isBookOpen = false;
  let isPlaying = false;

  const introScreen = document.getElementById('intro-screen');
  const enterExperience = document.getElementById('enter-experience');

  const openBookBtn = document.getElementById('open-book-btn');
  const closeBookBtn = document.getElementById('close-book-btn');

  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicIcon = document.getElementById('music-icon');

  const progressContainer = document.getElementById('reading-progress');
  const progressFill = document.getElementById('progress-fill');
  const progressLabel = document.getElementById('progress-label');

  const bookEl = document.getElementById('book');

  // ==========================================
  // RENDER PAGES
  // ==========================================

  function renderLeaves(movingIndex = -1) {
    leaves.forEach((leaf, index) => {
      const isVisible =
        Math.abs(index - currentLeaf) <= 2 ||
        index === movingIndex;

      leaf.classList.toggle('dormant', !isVisible);

      if (index < currentLeaf) {
        leaf.classList.add('flipped');

        leaf.style.zIndex =
          index === movingIndex
            ? totalLeaves + 5
            : index + 1;
      } else {
        leaf.classList.remove('flipped');

        leaf.style.zIndex =
          index === movingIndex
            ? totalLeaves + 5
            : totalLeaves - index;
      }
    });

    updateProgress();
  }

  // ==========================================
  // READING PROGRESS
  // ==========================================

  function updateProgress() {
    if (!progressFill || !progressLabel) return;

    const percent =
      totalLeaves > 1
        ? (currentLeaf / (totalLeaves - 1)) * 100
        : 0;

    progressFill.style.width = `${percent}%`;

    const page = Math.max(0, currentLeaf);
    const totalPages = totalLeaves - 1;

    progressLabel.textContent =
      `${String(page).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
  }

  function showProgress() {
    progressContainer?.classList.remove('hidden');
  }

  function hideProgress() {
    progressContainer?.classList.add('hidden');
  }

  // ==========================================
  // RESET SCROLL
  // ==========================================

  function resetScrollPosition(index) {
    const scrollArea =
      leaves[index]?.querySelector('.story-scroll-area');

    if (scrollArea) {
      scrollArea.scrollTop = 0;
    }
  }

  // ==========================================
  // NEXT PAGE
  // ==========================================

  function flipNext() {
    if (isAnimating || currentLeaf >= totalLeaves - 1) return;

    isAnimating = true;

    const movingLeaf = currentLeaf;
    currentLeaf++;

    renderLeaves(movingLeaf);
    resetScrollPosition(currentLeaf);

    window.setTimeout(() => {
      renderLeaves(-1);
      isAnimating = false;
    }, 760);
  }

  // ==========================================
  // PREVIOUS PAGE
  // ==========================================

  function flipPrev() {
    if (isAnimating || currentLeaf <= 0) return;

    isAnimating = true;

    currentLeaf--;
    const movingLeaf = currentLeaf;

    renderLeaves(movingLeaf);
    resetScrollPosition(currentLeaf);

    window.setTimeout(() => {
      renderLeaves(-1);
      isAnimating = false;
    }, 760);
  }

// ==========================================
// INTRO — BUKA CERITA + MUSIK
// ==========================================

enterExperience?.addEventListener('click', async () => {
  introScreen?.classList.add('intro-hidden');

  musicToggle?.classList.remove('hidden');

  await playMusic();
});

  // ==========================================
  // MUSIC
  // ==========================================

  async function playMusic() {
    if (!bgMusic) return;

    bgMusic.volume = 0.35;

    try {
      await bgMusic.play();

      isPlaying = true;

      if (musicIcon) {
        musicIcon.textContent = '❚❚';
      }

      musicToggle?.setAttribute('aria-label', 'Jeda musik');
    } catch (error) {
      isPlaying = false;

      if (musicIcon) {
        musicIcon.textContent = '▶';
      }

      musicToggle?.setAttribute('aria-label', 'Putar musik');
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;

    bgMusic.pause();
    isPlaying = false;

    if (musicIcon) {
      musicIcon.textContent = '▶';
    }

    musicToggle?.setAttribute('aria-label', 'Putar musik');
  }

// ==========================================
// OPEN BOOK
// ==========================================

openBookBtn?.addEventListener('click', () => {
  if (isBookOpen) return;

  isBookOpen = true;

  showProgress();
  musicToggle?.classList.remove('hidden');

  flipNext();
});
  
  // ==========================================
// CLOSE BOOK
// ==========================================

function closeBook() {
  if (isAnimating || !isBookOpen) return;

  isAnimating = true;

  document.body.classList.add('closing-book');

  window.setTimeout(() => {
    currentLeaf = 0;
    isBookOpen = false;

    renderLeaves(-1);
    hideProgress();
    musicToggle?.classList.add('hidden');

    document.body.classList.remove('closing-book');
    isAnimating = false;
  }, 500);
}

closeBookBtn?.addEventListener('click', closeBook);

  // ==========================================
  // BUTTON NAVIGATION
  // ==========================================

  document.querySelectorAll('.nav-btn[data-action]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();

      if (!isBookOpen || isAnimating) return;

      const action = btn.getAttribute('data-action');

      if (action === 'next') flipNext();
      if (action === 'prev') flipPrev();
    });
  });

  // ==========================================
  // SWIPE
  // ==========================================

  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  bookEl?.addEventListener(
    'touchstart',
    (event) => {
      if (!isBookOpen || event.touches.length !== 1) return;

      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      touchStartTime = Date.now();
    },
    { passive: true }
  );

  bookEl?.addEventListener(
    'touchend',
    (event) => {
      if (!isBookOpen || isAnimating || !touchStartTime) return;

      const touchEndX = event.changedTouches[0].clientX;
      const touchEndY = event.changedTouches[0].clientY;
      const elapsed = Date.now() - touchStartTime;

      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      const isHorizontalSwipe =
        elapsed < 600 &&
        Math.abs(diffX) > 45 &&
        Math.abs(diffX) > Math.abs(diffY) * 1.3;

      touchStartTime = 0;

      if (!isHorizontalSwipe) return;

      if (diffX < 0) {
        flipNext();
      } else {
        flipPrev();
      }
    },
    { passive: true }
  );

  // ==========================================
  // KEYBOARD
  // ==========================================

  document.addEventListener('keydown', (event) => {
    if (!isBookOpen || isAnimating) return;

    if (event.key === 'ArrowRight') {
      flipNext();
    }

    if (event.key === 'ArrowLeft') {
      flipPrev();
    }

    if (event.key === 'Escape') {
      closeBook();
    }
  });

  // ==========================================
  // MUSIC BUTTON
  // ==========================================

  musicToggle?.addEventListener('click', () => {
    if (!isBookOpen) return;

    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  // ==========================================
  // INITIALIZATION
  // ==========================================

  renderLeaves(-1);
  hideProgress();
  musicToggle?.classList.add('hidden');
});
