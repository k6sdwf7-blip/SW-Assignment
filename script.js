// 1. Music Database
const MUSIC_DATABASE = [
  // 신남
  { tag: "신남", title: "I AM", artist: "IVE (아이브)", youtubeId: "-KYXTAszltc" },
  { tag: "신남", title: "Super Shy", artist: "NewJeans", youtubeId: "ArmDp-zijuc" },
  { tag: "신남", title: "퀸카 (Queencard)", artist: "(G)I-DLE ((여자)아이들)", youtubeId: "e2Qq9HpEwAE" },
  { tag: "신남", title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", youtubeId: "OPf0YbXqDm0" },
  
  // 우울
  { tag: "우울", title: "Square (2017)", artist: "백예린 (Yerin Baek)", youtubeId: "4iFP_wd6QU8" },
  { tag: "우울", title: "너였다면 (If It Is You)", artist: "정승환", youtubeId: "D0_9KxhyJns" },
  { tag: "우울", title: "이름에게 (Dear Name)", artist: "아이유 (IU)", youtubeId: "JSOBF_WhqEM" },
  { tag: "우울", title: "한숨 (Breathe)", artist: "이하이 (LEE HI)", youtubeId: "5iSlfF8TQ9k" },

  // 설렘
  { tag: "설렘", title: "첫눈에 (First Sight)", artist: "헤이즈 (Heize)", youtubeId: "hhXDFl6tmVY" },
  { tag: "설렘", title: "선물 (Gift)", artist: "멜로망스 (MeloMance)", youtubeId: "qYYJqWsBb1U" },
  { tag: "설렘", title: "벚꽃엔딩 (Cherry Blossom Ending)", artist: "버스커 버스커 (Busker Busker)", youtubeId: "tXV7dfvSefo" },
  { tag: "설렘", title: "주저하는 연인들을 위해 (For Lovers Who Hesitate)", artist: "잔나비 (JANNABI)", youtubeId: "GdoNGNe5CSg" },

  // 집중
  { tag: "집중", title: "River Flows in You", artist: "이루마 (Yiruma)", youtubeId: "LbQvd99RSiY" },
  { tag: "집중", title: "Kiss the Rain", artist: "이루마 (Yiruma)", youtubeId: "wDl4MSJ_1Kc" },
  { tag: "집중", title: "Nuvole Bianche", artist: "Ludovico Einaudi", youtubeId: "sR2W2scFS4Y" },
  { tag: "집중", title: "On the Nature of Daylight", artist: "Max Richter", youtubeId: "rVN1B-tUpgs" },

  // 편안
  { tag: "편안", title: "밤편지 (Through the Night)", artist: "아이유 (IU)", youtubeId: "BzYnNdJhZQw" },
  { tag: "편안", title: "비 (Rain)", artist: "폴킴 (Paul Kim)", youtubeId: "Q0sGc0WUago" },
  { tag: "편안", title: "오래된 노래", artist: "스탠딩 에그 (Standing Egg)", youtubeId: "bW3XExLBf7A" },
  { tag: "편안", title: "가을 아침", artist: "아이유 (IU)", youtubeId: "Ub6IyAOTwr8" },

  // 새벽감성
  { tag: "새벽감성", title: "instagram", artist: "DEAN", youtubeId: "wKyMIrBClYw" },
  { tag: "새벽감성", title: "Beautiful", artist: "크러쉬 (Crush)", youtubeId: "W0cs6ciCt_k" },
  { tag: "새벽감성", title: "1+1=0 (Feat. DEAN)", artist: "수란 (SURAN)", youtubeId: "YA6G74gk6R8" },
  { tag: "새벽감성", title: "기억을 걷는 시간", artist: "넬 (NELL)", youtubeId: "K72ZxP9ZAP4" }
];

// Helper to find song metadata by YouTube ID
function getSongByYoutubeId(youtubeId) {
  return MUSIC_DATABASE.find(song => song.youtubeId === youtubeId);
}

// 2. Application State
let selectedTags = new Set();
let likedSongIds = new Set(); // Stores YouTube IDs of liked songs
let currentRecommendationResults = {}; // Stores mapping of { "태그": [songs] }

const STORAGE_KEY = "moodtune_liked_songs";

// 3. Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadLikesFromStorage();
  initEventListeners();
});

// Load Likes from LocalStorage
function loadLikesFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        likedSongIds = new Set(parsed);
      }
    }
  } catch (error) {
    console.error("Failed to load liked songs from localStorage:", error);
  }
}

// Save Likes to LocalStorage
function saveLikesToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(likedSongIds)));
  } catch (error) {
    console.error("Failed to save liked songs to localStorage:", error);
  }
}

// Helper to shuffle array (Fisher-Yates)
function shuffleArray(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Navigation Helper
function switchView(targetViewId) {
  document.querySelectorAll(".view").forEach(view => {
    view.classList.remove("active");
  });
  const targetView = document.getElementById(targetViewId);
  if (targetView) {
    targetView.classList.add("active");
    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

// Toast Helper
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 300);
  }, 2000);
}

// 4. Component Rendering Functions

// Render single music card
function createMusicCardHTML(song) {
  const isLiked = likedSongIds.has(song.youtubeId);
  const thumbnailUrl = `https://img.youtube.com/vi/${song.youtubeId}/hqdefault.jpg`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${song.youtubeId}`;

  return `
    <div class="music-card" data-youtube-id="${song.youtubeId}">
      <div class="card-thumbnail-wrapper">
        <img class="card-thumbnail" src="${thumbnailUrl}" alt="${song.title} 썸네일" loading="lazy">
        <button class="btn-like-toggle" aria-label="좋아요 토글" data-youtube-id="${song.youtubeId}">
          <svg class="heart-icon ${isLiked ? 'liked' : ''}" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </button>
      </div>
      <div class="card-info">
        <h4 class="card-title">${song.title}</h4>
        <p class="card-artist">${song.artist}</p>
        <div class="card-footer">
          <span class="card-tag-badge tag-${song.tag}">${song.tag}</span>
          <a href="${youtubeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-listen">
            <span>유튜브에서 듣기</span>
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
      </div>
    </div>
  `;
}

// Generate recommendation content for results screen
function generateRecommendations() {
  currentRecommendationResults = {};
  selectedTags.forEach(tag => {
    // Get all songs for the tag
    const songsForTag = MUSIC_DATABASE.filter(song => song.tag === tag);
    // Shuffle the songs
    currentRecommendationResults[tag] = shuffleArray(songsForTag);
  });
}

function renderResults() {
  const container = document.getElementById("result-sections-container");
  container.innerHTML = "";

  Object.entries(currentRecommendationResults).forEach(([tag, songs]) => {
    const section = document.createElement("section");
    section.className = "result-tag-section";
    
    // Header for the emotional category
    const header = document.createElement("div");
    header.className = `result-tag-header tag-${tag}-header`;
    
    // Add emoji based on tag
    let emoji = "";
    if (tag === "신남") emoji = "🥳";
    else if (tag === "우울") emoji = "🌧️";
    else if (tag === "설렘") emoji = "💖";
    else if (tag === "집중") emoji = "✍️";
    else if (tag === "편안") emoji = "🍵";
    else if (tag === "새벽감성") emoji = "🌌";

    header.innerHTML = `<h3>${emoji} ${tag} 추천곡</h3>`;
    section.appendChild(header);

    // Cards grid
    const grid = document.createElement("div");
    grid.className = "music-grid";
    
    songs.forEach(song => {
      grid.innerHTML += createMusicCardHTML(song);
    });

    section.appendChild(grid);
    container.appendChild(section);
  });
}

// Render liked songs list screen
function renderLikedSongs() {
  const container = document.getElementById("liked-songs-container");
  const emptyState = document.getElementById("liked-empty-state");
  
  container.innerHTML = "";

  if (likedSongIds.size === 0) {
    emptyState.classList.remove("hidden");
    container.classList.add("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  container.classList.remove("hidden");

  // Reconstruct song metadata for liked IDs and render them
  likedSongIds.forEach(youtubeId => {
    const song = getSongByYoutubeId(youtubeId);
    if (song) {
      container.innerHTML += createMusicCardHTML(song);
    }
  });
}

// 5. Event Listeners Management
function initEventListeners() {
  // --- Start Screen Toggles ---
  const tagButtons = document.querySelectorAll(".tag-btn");
  const getRecBtn = document.getElementById("btn-get-recommendations");
  const resetBtn = document.getElementById("btn-reset-tags");

  tagButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const tag = btn.getAttribute("data-tag");
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
        btn.classList.remove("active");
      } else {
        selectedTags.add(tag);
        btn.classList.add("active");
      }
      
      // Update UI Action Button State reactive
      updateActionButtonsState();
    });
  });

  function updateActionButtonsState() {
    if (selectedTags.size > 0) {
      getRecBtn.removeAttribute("disabled");
    } else {
      getRecBtn.setAttribute("disabled", "true");
    }
  }

  // Reset tag selection
  resetBtn.addEventListener("click", () => {
    selectedTags.clear();
    tagButtons.forEach(btn => btn.classList.remove("active"));
    updateActionButtonsState();
  });

  // Get recommendations button action
  getRecBtn.addEventListener("click", () => {
    if (selectedTags.size === 0) return;
    generateRecommendations();
    renderResults();
    switchView("result-screen");
  });

  // --- Result Screen Buttons ---

  // Reshuffle recommendations within current categories
  document.getElementById("btn-reshuffle").addEventListener("click", () => {
    generateRecommendations();
    renderResults();
    showToast("새로운 음악 추천으로 셔플되었습니다!");
  });

  // Copy result to clipboard
  document.getElementById("btn-share-result").addEventListener("click", () => {
    const tagsStr = Array.from(selectedTags).map(t => `#${t}`).join(", ");
    const currentUrl = window.location.href.split('?')[0]; // strip query parameters
    const shareText = `나는 지금 [${tagsStr}]이야 — 무드튠에서 어울리는 음악을 만나보세요! 🎵 ${currentUrl}`;
    
    // Copy using Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText)
        .then(() => {
          showToast("결과가 클립보드에 복사되었습니다!");
        })
        .catch(err => {
          console.error("Clipboard write error:", err);
          fallbackCopyToClipboard(shareText);
        });
    } else {
      fallbackCopyToClipboard(shareText);
    }
  });

  // Fallback for older browsers or environments blocking Clipboard API
  function fallbackCopyToClipboard(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";  // Avoid scrolling to bottom
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        showToast("결과가 클립보드에 복사되었습니다!");
      } else {
        showToast("복사 실패. 주소를 수동으로 복사해주세요.");
      }
    } catch (err) {
      console.error("Fallback copy failed", err);
      showToast("복사에 실패했습니다.");
    }
    document.body.removeChild(textArea);
  }

  // Go back to select screen from results
  document.getElementById("btn-result-back").addEventListener("click", () => {
    switchView("select-screen");
  });
  document.getElementById("btn-reselect-tags").addEventListener("click", () => {
    switchView("select-screen");
  });

  // --- Liked Screen Navigation ---
  
  // Go to liked songs page
  document.getElementById("btn-go-liked").addEventListener("click", () => {
    renderLikedSongs();
    switchView("liked-screen");
  });

  // Back from liked songs screen
  document.getElementById("btn-liked-back").addEventListener("click", () => {
    switchView("select-screen");
  });
  document.getElementById("btn-liked-to-home").addEventListener("click", () => {
    switchView("select-screen");
  });

  // --- Heart Toggle Click Event Delegation ---
  document.addEventListener("click", (e) => {
    // Check if clicked element or parent is the heart/like toggle button
    const targetBtn = e.target.closest(".btn-like-toggle");
    if (!targetBtn) return;

    const youtubeId = targetBtn.getAttribute("data-youtube-id");
    if (!youtubeId) return;

    // Toggle logic
    const heartSvg = targetBtn.querySelector(".heart-icon");
    
    if (likedSongIds.has(youtubeId)) {
      likedSongIds.delete(youtubeId);
      // Update SVG class visually
      heartSvg.classList.remove("liked");
      showToast("좋아요 취소");
    } else {
      likedSongIds.add(youtubeId);
      heartSvg.classList.add("liked");
      showToast("좋아요 곡에 저장되었습니다 ♥");
    }

    saveLikesToStorage();

    // Sync rendering across multiple active screens
    // If the results screen is active, update cards in result screen
    // If the liked screen is active, re-render liked songs since a song might have been unliked
    const activeView = document.querySelector(".view.active");
    if (activeView.id === "liked-screen") {
      renderLikedSongs();
    } else if (activeView.id === "result-screen") {
      // Synchronize changes back to results screen (in case we want to reflect it instantly)
      const allMatchingCards = document.querySelectorAll(`.music-card[data-youtube-id="${youtubeId}"]`);
      allMatchingCards.forEach(card => {
        const svg = card.querySelector(".heart-icon");
        if (svg) {
          if (likedSongIds.has(youtubeId)) {
            svg.classList.add("liked");
          } else {
            svg.classList.remove("liked");
          }
        }
      });
    }
  });
}
