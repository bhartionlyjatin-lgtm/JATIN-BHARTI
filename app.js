/* ==========================================================================
   CineVerse 3D — Interactive Logic, 3D Physics & Booking Engine
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CINEVERSE_DATA;
  const MAX_SEATS = 8;
  const STORAGE_PASSES_KEY = "cineverse_3d_passes_v1";
  const STORAGE_NOTIFY_KEY = "cineverse_3d_notify_v1";
  const STORAGE_WALLET_KEY = "cineverse_3d_wallet_v1";

  const state = {
    city: "Mumbai",
    language: "All",
    format: "All",
    search: "",
    carouselIndex: 0,
    carouselAutoTimer: null,
    carouselPaused: false,
    activeMovie: null,
    selectedFormat: "IMAX 3D",
    selectedLang: "Hindi",
    selectedDateId: DATA.dates[0].id,
    selectedTheaterIdx: 0,
    selectedTime: "",
    selectedSeats: [], // [{ id, tier, price }]
    is3DSeatView: true,
    notifiedIds: loadJson(STORAGE_NOTIFY_KEY, []),
    savedPasses: loadJson(STORAGE_PASSES_KEY, []),
    walletBalance: Number(loadJson(STORAGE_WALLET_KEY, 5000)),
    paymentMethod: "UPI",
    promoCode: "",
    currentPass: null
  };

  // DOM shortcuts
  const $ = (id) => document.getElementById(id);

  const els = {
    citySelect: $("citySelect"),
    activeCityLabel: $("activeCityLabel"),
    searchInput: $("searchInput"),
    languageFilters: $("languageFilters"),
    formatFilters: $("formatFilters"),
    nowShowingGrid: $("nowShowingGrid"),
    nowShowingCount: $("nowShowingCount"),
    comingSoonGrid: $("comingSoonGrid"),
    emptyFilterState: $("emptyFilterState"),
    resetFiltersBtn: $("resetFiltersBtn"),

    // Hero
    heroStageWrap: $("heroStageWrap"),
    heroStage: $("heroStage"),
    heroBacklight: $("heroBacklight"),
    heroEyebrowText: $("heroEyebrowText"),
    heroTitle: $("heroTitle"),
    heroTagline: $("heroTagline"),
    heroRating: $("heroRating"),
    heroDuration: $("heroDuration"),
    heroLang: $("heroLang"),
    heroFormat: $("heroFormat"),
    heroSynopsis: $("heroSynopsis"),
    heroCastLine: $("heroCastLine"),
    heroBookBtn: $("heroBookBtn"),
    heroTrailerBtn: $("heroTrailerBtn"),
    heroDetailsBtn: $("heroDetailsBtn"),
    heroPrevBtn: $("heroPrevBtn"),
    heroNextBtn: $("heroNextBtn"),
    heroDots: $("heroDots"),

    // Movie Modal
    movieModal: $("movieModal"),
    closeMovieModal: $("closeMovieModal"),
    modalPosterTilt: $("modalPosterTilt"),
    modalPosterImg: $("modalPosterImg"),
    modalBadges: $("modalBadges"),
    modalTitle: $("modalTitle"),
    modalTagline: $("modalTagline"),
    modalRating: $("modalRating"),
    modalDuration: $("modalDuration"),
    modalCert: $("modalCert"),
    modalRelease: $("modalRelease"),
    modalSynopsis: $("modalSynopsis"),
    modalDirector: $("modalDirector"),
    modalCast: $("modalCast"),
    modalFormatPickerWrap: $("modalFormatPickerWrap"),
    modalFormatPills: $("modalFormatPills"),
    modalSelectSeatsBtn: $("modalSelectSeatsBtn"),
    modalWatchTrailerBtn: $("modalWatchTrailerBtn"),

    // Seat Selection
    seatOverlay: $("seatOverlay"),
    backFromSeatsBtn: $("backFromSeatsBtn"),
    seatMovieTitle: $("seatMovieTitle"),
    seatMovieMeta: $("seatMovieMeta"),
    tilt3DBtn: $("tilt3DBtn"),
    topViewBtn: $("topViewBtn"),
    datePills: $("datePills"),
    bookingLangSelect: $("bookingLangSelect"),
    theaterShowtimes: $("theaterShowtimes"),
    theaterStage: $("theaterStage"),
    seatMap: $("seatMap"),
    selectedCountLabel: $("selectedCountLabel"),
    selectedSeatsList: $("selectedSeatsList"),
    totalPriceDisplay: $("totalPriceDisplay"),
    confirmBookingBtn: $("confirmBookingBtn"),

    // Ticket Pass Modal
    ticketModal: $("ticketModal"),
    closeTicketModal: $("closeTicketModal"),
    ticket3DTilt: $("ticket3DTilt"),
    ticketCardInner: $("ticketCardInner"),
    passPoster: $("passPoster"),
    passFormat: $("passFormat"),
    passTitle: $("passTitle"),
    passLang: $("passLang"),
    passTheater: $("passTheater"),
    passAudi: $("passAudi"),
    passDate: $("passDate"),
    passTime: $("passTime"),
    passSeats: $("passSeats"),
    passTotal: $("passTotal"),
    passBookingId: $("passBookingId"),
    passPayMode: $("passPayMode"),
    passBookingIdBack: $("passBookingIdBack"),
    passQrContainer: $("passQrContainer"),
    passAudiBack: $("passAudiBack"),
    passSeatsBack: $("passSeatsBack"),
    passTimeBack: $("passTimeBack"),
    flipPassBtn: $("flipPassBtn"),
    orbitPassBtn: $("orbitPassBtn"),
    downloadPassBtn: $("downloadPassBtn"),
    bookAnotherBtn: $("bookAnotherBtn"),

    // Wallet & Payment Checkout
    openWalletBtn: $("openWalletBtn"),
    walletBalanceDisplay: $("walletBalanceDisplay"),
    walletModal: $("walletModal"),
    closeWalletModal: $("closeWalletModal"),
    modalWalletBalance: $("modalWalletBalance"),
    quickMoneyPills: $("quickMoneyPills"),
    customMoneyInput: $("customMoneyInput"),
    depositModeSelect: $("depositModeSelect"),
    confirmAddMoneyBtn: $("confirmAddMoneyBtn"),

    paymentModal: $("paymentModal"),
    closePaymentModal: $("closePaymentModal"),
    payMovieSummary: $("payMovieSummary"),
    paySeatsCount: $("paySeatsCount"),
    payBaseFare: $("payBaseFare"),
    payConvFee: $("payConvFee"),
    payGst: $("payGst"),
    payDiscountRow: $("payDiscountRow"),
    payDiscountAmt: $("payDiscountAmt"),
    payFinalTotal: $("payFinalTotal"),
    promoCodeInput: $("promoCodeInput"),
    applyPromoBtn: $("applyPromoBtn"),
    promoFeedback: $("promoFeedback"),
    paymentMethodTabs: $("paymentMethodTabs"),
    panelUPI: $("panelUPI"),
    panelCard: $("panelCard"),
    panelDD: $("panelDD"),
    panelWallet: $("panelWallet"),
    upiIdInput: $("upiIdInput"),
    ddNumberInput: $("ddNumberInput"),
    ddBankInput: $("ddBankInput"),
    checkoutWalletBalance: $("checkoutWalletBalance"),
    quickAddFromCheckoutBtn: $("quickAddFromCheckoutBtn"),
    walletStatusNote: $("walletStatusNote"),
    completePaymentBtn: $("completePaymentBtn"),

    // Video Studio & Saved Passes Drawer
    openShowreelBtn: $("openShowreelBtn"),
    openMyPassesBtn: $("openMyPassesBtn"),
    passesCount: $("passesCount"),
    passesDrawerModal: $("passesDrawerModal"),
    closePassesDrawer: $("closePassesDrawer"),
    savedPassesList: $("savedPassesList"),

    toast: $("toast")
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2800);
  }
  window.CINEVERSE_TOAST = showToast;

  // ========================================================================
  // 1. HERO 3D CAROUSEL + MOUSE PARALLAX PHYSICS
  // ========================================================================
  function buildHeroCarousel() {
    const movies = DATA.nowShowing;
    els.heroStage.innerHTML = "";
    els.heroDots.innerHTML = "";

    movies.forEach((movie, idx) => {
      const card = document.createElement("div");
      card.className = "carousel-poster";
      card.dataset.index = String(idx);
      card.innerHTML = `
        <img src="${movie.poster}" alt="${movie.title}" />
        <div class="carousel-poster-overlay">
          <span class="cp-format">${movie.formats[0]}</span>
          <span class="cp-rating">★ ${movie.rating}</span>
        </div>
      `;
      card.addEventListener("click", () => {
        if (idx === state.carouselIndex) {
          openMovieModal(movie);
        } else {
          state.carouselIndex = idx;
          updateHeroCarousel();
        }
      });
      els.heroStage.appendChild(card);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Show ${movie.title}`);
      dot.addEventListener("click", () => {
        state.carouselIndex = idx;
        updateHeroCarousel();
      });
      els.heroDots.appendChild(dot);
    });

    updateHeroCarousel();
    initHeroParallax();
    startCarouselAutoplay();
  }

  function updateHeroCarousel() {
    const movies = DATA.nowShowing;
    const total = movies.length;
    const active = movies[state.carouselIndex];

    const posterEls = els.heroStage.querySelectorAll(".carousel-poster");
    posterEls.forEach((el, idx) => {
      let diff = idx - state.carouselIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      let pos = "hidden";
      if (diff === 0) pos = "0";
      else if (diff === -1) pos = "-1";
      else if (diff === 1) pos = "1";
      else if (diff === -2) pos = "-2";
      else if (diff === 2) pos = "2";
      el.dataset.pos = pos;
    });

    const dots = els.heroDots.querySelectorAll(".carousel-dot");
    dots.forEach((d, idx) => d.classList.toggle("active", idx === state.carouselIndex));

    els.heroEyebrowText.textContent = `NOW SHOWING IN ${active.formats[0]} • DECEMBER 2026`;
    els.heroTitle.textContent = active.title;
    els.heroTagline.textContent = active.tagline;
    els.heroRating.textContent = active.rating;
    els.heroDuration.textContent = active.duration;
    els.heroLang.textContent = active.languages.join(" / ");
    els.heroFormat.textContent = active.formats.join(" • ");
    els.heroSynopsis.textContent = active.synopsis;
    if (els.heroCastLine) {
      els.heroCastLine.innerHTML = `<span>Starring:</span> ${active.cast.slice(0, 4).join(" • ")}`;
    }

    els.heroBacklight.style.background = `
      radial-gradient(circle at 70% 45%, rgba(229, 9, 20, 0.34), transparent 54%),
      radial-gradient(circle at 26% 58%, rgba(255, 255, 255, 0.14), transparent 48%)
    `;
  }

  function initHeroParallax() {
    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;

    function tick() {
      currentRx += (targetRx - currentRx) * 0.08;
      currentRy += (targetRy - currentRy) * 0.08;
      els.heroStage.style.setProperty("--rx", `${currentRx.toFixed(2)}deg`);
      els.heroStage.style.setProperty("--ry", `${currentRy.toFixed(2)}deg`);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    els.heroStageWrap.addEventListener("mousemove", (e) => {
      const rect = els.heroStageWrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetRx = -y * 12;
      targetRy = x * 16;
      state.carouselPaused = true;
    });

    els.heroStageWrap.addEventListener("mouseleave", () => {
      targetRx = 0;
      targetRy = 0;
      state.carouselPaused = false;
    });
  }

  function startCarouselAutoplay() {
    clearInterval(state.carouselAutoTimer);
    state.carouselAutoTimer = setInterval(() => {
      if (!state.carouselPaused && els.movieModal.classList.contains("hidden") && els.seatOverlay.classList.contains("hidden")) {
        state.carouselIndex = (state.carouselIndex + 1) % DATA.nowShowing.length;
        updateHeroCarousel();
      }
    }, 5200);
  }

  // ========================================================================
  // 2. 3D PERSPECTIVE TILT EFFECT FOR CARDS & MODALS
  // ========================================================================
  function attach3DTilt(el, maxDeg = 11) {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * (maxDeg * 2);
      const ry = (px - 0.5) * (maxDeg * 2);
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });

    el.addEventListener("mouseleave", () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--gx", "50%");
      el.style.setProperty("--gy", "50%");
    });
  }

  // ========================================================================
  // 3. MOVIE CATALOG & FILTERS
  // ========================================================================
  function matchesFilters(movie) {
    const langMatch =
      state.language === "All" ||
      movie.filterLanguages.includes(state.language) ||
      movie.languages.includes(state.language);

    const formatMatch = state.format === "All" || movie.formats.includes(state.format);

    const q = state.search.trim().toLowerCase();
    const searchMatch =
      !q ||
      movie.title.toLowerCase().includes(q) ||
      movie.genres.some((g) => g.toLowerCase().includes(q)) ||
      movie.cast.some((c) => c.toLowerCase().includes(q)) ||
      movie.languages.some((l) => l.toLowerCase().includes(q));

    return langMatch && formatMatch && searchMatch;
  }

  function createMovieCard(movie, isComingSoon) {
    const wrap = document.createElement("div");
    wrap.className = "movie-card-wrap";

    const card = document.createElement("article");
    card.className = "movie-card";

    const isNotified = state.notifiedIds.includes(movie.id);
    const formatsHtml = movie.formats
      .map((f) => {
        const isPremium = f.includes("IMAX") || f === "4DX";
        return `<span class="format-chip ${isPremium ? "premium" : ""}">${f}</span>`;
      })
      .join("");

    const basePrices = DATA.pricingByFormat[movie.formats[0]] || DATA.pricingByFormat["2D"];
    const startingPrice = basePrices.classic;

    card.innerHTML = `
      <div class="card-glare"></div>
      <div class="card-poster-box">
        <img src="${movie.poster}" alt="${movie.title} poster" loading="lazy" />
        <div class="card-top-badges">
          <span class="card-rating-badge">★ ${movie.rating}</span>
          ${isComingSoon ? `<span class="card-release-badge">${movie.releaseDate}</span>` : ""}
        </div>
        <div class="card-formats-strip">${formatsHtml}</div>
      </div>
      <div class="card-body">
        <h3 class="card-title">${movie.title}</h3>
        <div class="card-meta-line">${movie.genres.join(", ")} • ${movie.duration}</div>
        <div class="card-cast-line"><strong>Cast:</strong> ${movie.cast.slice(0, 3).join(", ")}</div>
        <div class="card-price-row">
          <span class="card-lang-line">${movie.languages.join(" / ")}</span>
          ${!isComingSoon ? `<span class="card-price-tag">From ${formatINR(startingPrice)}</span>` : ""}
        </div>
        <div class="card-actions">
          ${
            isComingSoon
              ? `<button type="button" class="btn ${isNotified ? "btn-secondary" : "btn-primary btn-glow"} notify-btn">
                   ${isNotified ? "✓ Notified" : "Notify Me"}
                 </button>
                 <button type="button" class="btn btn-secondary details-btn">Details</button>`
              : `<button type="button" class="btn btn-primary btn-glow book-btn">Book Tickets</button>
                 <button type="button" class="btn btn-secondary details-btn">Details</button>`
          }
        </div>
      </div>
    `;

    attach3DTilt(card, 9);

    card.addEventListener("click", (e) => {
      if (e.target.closest(".book-btn")) {
        e.stopPropagation();
        startBookingFlow(movie, movie.formats[0]);
        return;
      }
      if (e.target.closest(".notify-btn")) {
        e.stopPropagation();
        toggleNotify(movie);
        return;
      }
      openMovieModal(movie, isComingSoon);
    });

    wrap.appendChild(card);
    return wrap;
  }

  function toggleNotify(movie) {
    const idx = state.notifiedIds.indexOf(movie.id);
    if (idx === -1) {
      state.notifiedIds.push(movie.id);
      showToast(`We'll alert you when ${movie.title} bookings open!`);
    } else {
      state.notifiedIds.splice(idx, 1);
      showToast(`Removed release reminder for ${movie.title}.`);
    }
    saveJson(STORAGE_NOTIFY_KEY, state.notifiedIds);
    renderCatalogs();
  }

  function renderCatalogs() {
    const filteredNow = DATA.nowShowing.filter(matchesFilters);
    els.nowShowingGrid.innerHTML = "";
    filteredNow.forEach((m) => els.nowShowingGrid.appendChild(createMovieCard(m, false)));
    els.nowShowingCount.textContent = `${filteredNow.length} ${filteredNow.length === 1 ? "Film" : "Films"}`;
    els.emptyFilterState.classList.toggle("hidden", filteredNow.length > 0);

    const filteredSoon = DATA.comingSoon.filter(matchesFilters);
    els.comingSoonGrid.innerHTML = "";
    (filteredSoon.length > 0 ? filteredSoon : DATA.comingSoon).forEach((m) => {
      els.comingSoonGrid.appendChild(createMovieCard(m, true));
    });
  }

  // ========================================================================
  // 4. MOVIE DETAILS MODAL
  // ========================================================================
  function openMovieModal(movie, isComingSoon = false) {
    state.activeMovie = movie;
    state.selectedFormat = movie.formats[0];

    els.modalPosterImg.src = movie.poster;
    els.modalPosterImg.alt = movie.title;
    els.modalTitle.textContent = movie.title;
    els.modalTagline.textContent = movie.tagline;
    els.modalRating.textContent = `★ ${movie.rating} (${movie.votes})`;
    els.modalDuration.textContent = movie.duration;
    els.modalCert.textContent = movie.certificate;
    els.modalRelease.textContent = movie.releaseDate;
    els.modalSynopsis.textContent = movie.synopsis;
    els.modalDirector.textContent = movie.director;
    els.modalCast.textContent = movie.cast.join(", ");

    els.modalBadges.innerHTML = `
      <span class="meta-pill">${movie.languages.join(" / ")}</span>
      <span class="meta-pill">${movie.genres.join(" • ")}</span>
    `;

    els.modalFormatPills.innerHTML = "";
    movie.formats.forEach((fmt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill ${fmt === state.selectedFormat ? "active" : ""}`;
      btn.textContent = fmt;
      btn.addEventListener("click", () => {
        state.selectedFormat = fmt;
        els.modalFormatPills.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
      });
      els.modalFormatPills.appendChild(btn);
    });

    if (isComingSoon) {
      els.modalSelectSeatsBtn.textContent = state.notifiedIds.includes(movie.id)
        ? "✓ Release Alert Enabled"
        : "Notify Me on Release";
      els.modalSelectSeatsBtn.onclick = () => {
        toggleNotify(movie);
        closeMovieModal();
      };
    } else {
      els.modalSelectSeatsBtn.textContent = "Select Seats";
      els.modalSelectSeatsBtn.onclick = () => {
        closeMovieModal();
        startBookingFlow(movie, state.selectedFormat);
      };
    }

    els.movieModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeMovieModal() {
    els.movieModal.classList.add("hidden");
    if (els.seatOverlay.classList.contains("hidden") && els.ticketModal.classList.contains("hidden")) {
      document.body.style.overflow = "";
    }
  }

  // ========================================================================
  // 5. INTERACTIVE 3D THEATER SEAT SELECTION
  // ========================================================================
  function startBookingFlow(movie, preferredFormat) {
    state.activeMovie = movie;
    state.selectedFormat = movie.formats.includes(preferredFormat) ? preferredFormat : movie.formats[0];
    state.selectedLang = movie.languages[0];
    state.selectedDateId = DATA.dates[0].id;
    state.selectedTheaterIdx = 0;
    const times = DATA.showtimesByFormat[state.selectedFormat] || DATA.showtimesByFormat["2D"];
    state.selectedTime = times[1] || times[0];
    state.selectedSeats = [];

    renderBookingHeaderAndSchedule();
    renderSeatMap();
    updateStickyBar();

    els.seatOverlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function renderBookingHeaderAndSchedule() {
    const movie = state.activeMovie;
    els.seatMovieTitle.textContent = movie.title;
    els.seatMovieMeta.textContent = `${state.selectedFormat} • ${state.selectedLang} • ${state.city}`;

    // Audio languages
    els.bookingLangSelect.innerHTML = "";
    movie.languages.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang;
      opt.textContent = lang;
      opt.selected = lang === state.selectedLang;
      els.bookingLangSelect.appendChild(opt);
    });

    // Dates
    els.datePills.innerHTML = "";
    DATA.dates.forEach((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `date-pill ${d.id === state.selectedDateId ? "active" : ""}`;
      btn.innerHTML = `<span>${d.day}</span><strong>${d.date}</strong><span>${d.month}</span>`;
      btn.addEventListener("click", () => {
        state.selectedDateId = d.id;
        state.selectedSeats = [];
        renderBookingHeaderAndSchedule();
        renderSeatMap();
        updateStickyBar();
      });
      els.datePills.appendChild(btn);
    });

    // City theaters & showtimes
    const cityObj = DATA.cities.find((c) => c.name === state.city) || DATA.cities[0];
    const times = DATA.showtimesByFormat[state.selectedFormat] || DATA.showtimesByFormat["2D"];

    els.theaterShowtimes.innerHTML = "";
    cityObj.theaters.forEach((theater, tIdx) => {
      const card = document.createElement("div");
      card.className = `theater-card ${tIdx === state.selectedTheaterIdx ? "active-theater" : ""}`;

      const timeButtons = times
        .map((t) => {
          const isActive = tIdx === state.selectedTheaterIdx && t === state.selectedTime;
          return `<button type="button" class="time-pill ${isActive ? "active" : ""}" data-tidx="${tIdx}" data-time="${t}">${t}</button>`;
        })
        .join("");

      card.innerHTML = `
        <h4 class="theater-name">${theater.name}</h4>
        <span class="theater-audi">${theater.area} • ${theater.audi}</span>
        <div class="showtime-pills">${timeButtons}</div>
      `;

      card.querySelectorAll(".time-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          state.selectedTheaterIdx = Number(pill.dataset.tidx);
          state.selectedTime = pill.dataset.time;
          state.selectedSeats = [];
          renderBookingHeaderAndSchedule();
          renderSeatMap();
          updateStickyBar();
        });
      });

      els.theaterShowtimes.appendChild(card);
    });
  }

  // Deterministic pseudo-random booked seats per showtime
  function getBookedSeatsSet() {
    const seedStr = `${state.activeMovie.id}-${state.city}-${state.selectedDateId}-${state.selectedTheaterIdx}-${state.selectedTime}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }

    const booked = new Set();
    const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
    rows.forEach((r, rIdx) => {
      for (let col = 1; col <= 12; col++) {
        const val = (hash + rIdx * 37 + col * 19 + rIdx * col * 7) % 13;
        if (val === 2 || val === 7) {
          booked.add(`${r}${col}`);
        }
      }
    });
    return booked;
  }

  function renderSeatMap() {
    const prices = DATA.pricingByFormat[state.selectedFormat] || DATA.pricingByFormat["2D"];
    const bookedSet = getBookedSeatsSet();

    const tiers = [
      { label: `VIP GOLD RECLINER — ${formatINR(prices.vip)}`, rows: ["A", "B"], tier: "vip", price: prices.vip },
      { label: `PRIME EXECUTIVE — ${formatINR(prices.prime)}`, rows: ["C", "D", "E", "F"], tier: "prime", price: prices.prime },
      { label: `CLASSIC — ${formatINR(prices.classic)}`, rows: ["G", "H"], tier: "classic", price: prices.classic }
    ];

    els.seatMap.innerHTML = "";

    tiers.forEach((group) => {
      const divider = document.createElement("div");
      divider.className = `tier-divider ${group.tier === "vip" ? "vip-tier" : ""}`;
      divider.innerHTML = `<span>${group.label}</span><span>${group.tier.toUpperCase()}</span>`;
      els.seatMap.appendChild(divider);

      group.rows.forEach((rowLetter) => {
        const rowEl = document.createElement("div");
        rowEl.className = "seat-row";

        const labelLeft = document.createElement("span");
        labelLeft.className = "row-label";
        labelLeft.textContent = rowLetter;

        const seatsWrap = document.createElement("div");
        seatsWrap.className = "row-seats";

        for (let col = 1; col <= 12; col++) {
          if (col === 4 || col === 10) {
            const aisle = document.createElement("span");
            aisle.className = "aisle-gap";
            seatsWrap.appendChild(aisle);
          }

          const seatId = `${rowLetter}${col}`;
          const isBooked = bookedSet.has(seatId);
          const isSelected = state.selectedSeats.some((s) => s.id === seatId);

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `seat-btn ${group.tier === "vip" ? "vip" : ""} ${isBooked ? "booked" : ""} ${isSelected ? "selected" : ""}`;
          btn.textContent = col;
          btn.disabled = isBooked;
          btn.setAttribute("aria-label", `Seat ${seatId}, ${group.tier} ${formatINR(group.price)}, ${isBooked ? "booked" : isSelected ? "selected" : "available"}`);

          btn.addEventListener("click", () => toggleSeat(seatId, group.tier, group.price, btn));
          seatsWrap.appendChild(btn);
        }

        const labelRight = document.createElement("span");
        labelRight.className = "row-label";
        labelRight.textContent = rowLetter;

        rowEl.appendChild(labelLeft);
        rowEl.appendChild(seatsWrap);
        rowEl.appendChild(labelRight);
        els.seatMap.appendChild(rowEl);
      });
    });
  }

  function toggleSeat(seatId, tier, price, btn) {
    const existingIdx = state.selectedSeats.findIndex((s) => s.id === seatId);
    if (existingIdx !== -1) {
      state.selectedSeats.splice(existingIdx, 1);
      btn.classList.remove("selected");
    } else {
      if (state.selectedSeats.length >= MAX_SEATS) {
        showToast(`Maximum ${MAX_SEATS} seats allowed per booking.`);
        return;
      }
      state.selectedSeats.push({ id: seatId, tier, price });
      btn.classList.add("selected");
    }
    updateStickyBar();
  }

  function updateStickyBar() {
    const count = state.selectedSeats.length;
    els.selectedCountLabel.textContent = String(count);

    if (count === 0) {
      els.selectedSeatsList.innerHTML = `<span class="placeholder-text">Tap available seats on the 3D map</span>`;
      els.totalPriceDisplay.textContent = "₹0";
      els.confirmBookingBtn.disabled = true;
      return;
    }

    const sorted = [...state.selectedSeats].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    els.selectedSeatsList.innerHTML = sorted
      .map((s) => `<span class="seat-tag ${s.tier === "vip" ? "vip-tag" : ""}">${s.id}</span>`)
      .join("");

    const total = sorted.reduce((sum, s) => sum + s.price, 0);
    els.totalPriceDisplay.textContent = formatINR(total);
    els.confirmBookingBtn.disabled = false;
  }

  // ========================================================================
  // 6. MONEY / WALLET & PAYMENT CHECKOUT (INCLUDING DEMAND DRAFT DD)
  // ========================================================================
  function updateWalletDisplays() {
    const formatted = formatINR(state.walletBalance);
    if (els.walletBalanceDisplay) els.walletBalanceDisplay.textContent = formatted;
    if (els.modalWalletBalance) els.modalWalletBalance.textContent = formatted;
    if (els.checkoutWalletBalance) els.checkoutWalletBalance.textContent = formatted;
  }

  function calculateFareBreakdown() {
    const count = state.selectedSeats.length;
    const baseFare = state.selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const convFee = count * 45;
    const gst = Math.round(convFee * 0.18);
    let discount = 0;

    if (state.promoCode === "CINE2026") {
      discount = Math.round(baseFare * 0.1);
    } else if (state.promoCode === "VIP100") {
      discount = Math.min(100, baseFare);
    }

    const finalTotal = Math.max(0, baseFare + convFee + gst - discount);
    return { count, baseFare, convFee, gst, discount, finalTotal };
  }

  function refreshPaymentModalUI() {
    const { count, baseFare, convFee, gst, discount, finalTotal } = calculateFareBreakdown();
    const cityObj = DATA.cities.find((c) => c.name === state.city) || DATA.cities[0];
    const theater = cityObj.theaters[state.selectedTheaterIdx] || cityObj.theaters[0];

    els.payMovieSummary.textContent = `${state.activeMovie.title} (${state.selectedFormat}) • ${theater.name}`;
    els.paySeatsCount.textContent = String(count);
    els.payBaseFare.textContent = formatINR(baseFare);
    els.payConvFee.textContent = formatINR(convFee);
    els.payGst.textContent = formatINR(gst);

    if (discount > 0) {
      els.payDiscountRow.classList.remove("hidden");
      els.payDiscountAmt.textContent = `-${formatINR(discount)}`;
    } else {
      els.payDiscountRow.classList.add("hidden");
    }

    els.payFinalTotal.textContent = formatINR(finalTotal);
    els.completePaymentBtn.textContent = `Pay ${formatINR(finalTotal)} & Generate Pass`;
    updateWalletDisplays();

    if (state.paymentMethod === "CineWallet") {
      if (state.walletBalance < finalTotal) {
        els.walletStatusNote.textContent = `Insufficient balance (need ${formatINR(finalTotal - state.walletBalance)} more). Click + Add Money.`;
        els.walletStatusNote.style.color = "#FCA5A5";
      } else {
        els.walletStatusNote.textContent = `Remaining balance after booking: ${formatINR(state.walletBalance - finalTotal)}`;
        els.walletStatusNote.style.color = "#4ADE80";
      }
    }
  }

  function openPaymentModal() {
    if (state.selectedSeats.length === 0) return;
    state.promoCode = "";
    els.promoCodeInput.value = "";
    els.promoFeedback.innerHTML = 'Try <strong>CINE2026</strong> (10% off) or <strong>VIP100</strong> (₹100 off)';
    switchPaymentTab(state.paymentMethod);
    refreshPaymentModalUI();
    els.paymentModal.classList.remove("hidden");
  }

  function switchPaymentTab(method) {
    state.paymentMethod = method;
    els.paymentMethodTabs.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.method === method);
    });
    els.panelUPI.classList.toggle("hidden", method !== "UPI");
    els.panelCard.classList.toggle("hidden", method !== "Card");
    els.panelDD.classList.toggle("hidden", method !== "Demand Draft (DD)");
    els.panelWallet.classList.toggle("hidden", method !== "CineWallet");
    refreshPaymentModalUI();
  }

  function confirmBooking() {
    openPaymentModal();
  }

  function completePaymentAndIssuePass() {
    if (state.selectedSeats.length === 0) return;
    const { finalTotal } = calculateFareBreakdown();

    let paymentLabel = state.paymentMethod;
    if (state.paymentMethod === "Demand Draft (DD)") {
      const ddNo = els.ddNumberInput.value.trim();
      const ddBank = els.ddBankInput.value.trim();
      if (!ddNo || !ddBank) {
        showToast("Please enter Demand Draft (DD) number and Bank name.");
        return;
      }
      paymentLabel = `DD (${ddNo})`;
    } else if (state.paymentMethod === "UPI") {
      const upi = els.upiIdInput.value.trim();
      if (!upi || !upi.includes("@")) {
        showToast("Please enter a valid UPI ID (e.g. name@okicici).");
        return;
      }
      paymentLabel = `UPI`;
    } else if (state.paymentMethod === "CineWallet") {
      if (state.walletBalance < finalTotal) {
        showToast("Insufficient CinePay Money balance. Please add money first.");
        return;
      }
      state.walletBalance -= finalTotal;
      saveJson(STORAGE_WALLET_KEY, state.walletBalance);
      updateWalletDisplays();
      paymentLabel = "CineWallet";
    }

    const cityObj = DATA.cities.find((c) => c.name === state.city) || DATA.cities[0];
    const theater = cityObj.theaters[state.selectedTheaterIdx] || cityObj.theaters[0];
    const dateObj = DATA.dates.find((d) => d.id === state.selectedDateId) || DATA.dates[0];
    const sortedSeats = [...state.selectedSeats].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

    const pass = {
      bookingId: generateBookingId(),
      movieId: state.activeMovie.id,
      title: state.activeMovie.title,
      poster: state.activeMovie.poster,
      certificate: state.activeMovie.certificate,
      format: state.selectedFormat,
      language: state.selectedLang,
      city: state.city,
      theater: theater.name,
      audi: theater.audi,
      dateText: `${dateObj.day}, ${dateObj.date} ${dateObj.month}`,
      time: state.selectedTime,
      seats: sortedSeats.map((s) => s.id).join(", "),
      totalFormatted: formatINR(finalTotal),
      paymentMode: paymentLabel
    };

    state.savedPasses.unshift(pass);
    saveJson(STORAGE_PASSES_KEY, state.savedPasses);
    updatePassesBadge();

    els.paymentModal.classList.add("hidden");
    els.seatOverlay.classList.add("hidden");
    openTicketPassModal(pass);
    showToast(`Paid ${formatINR(finalTotal)} via ${paymentLabel}! 3D Pass ready.`);
  }

  // ========================================================================
  // 7. CONFIRMATION TICKET PASS (3D FLIPPABLE + HOLOGRAPHIC + QR SVG)
  // ========================================================================
  function generateBookingId() {
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `CV-2026-${rand}`;
  }

  function createQrSvg(seedText) {
    const size = 21;
    const cells = [];
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const finderCell = (r, c) => {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let dark = false;
        if (isFinder(r, c)) {
          dark = finderCell(r, c);
        } else if (r === 6 || c === 6) {
          dark = (r + c) % 2 === 0;
        } else {
          hash ^= (r * 31 + c * 17);
          hash = Math.imul(hash, 16777619);
          dark = ((hash >>> 0) % 10) < 5;
        }
        if (dark) {
          cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0B0D17" />`);
        }
      }
    }

    return `<svg viewBox="0 0 ${size} ${size}" width="148" height="148" shape-rendering="crispEdges" role="img" aria-label="Booking QR code">${cells.join("")}</svg>`;
  }

  function openTicketPassModal(pass) {
    state.currentPass = pass;
    els.ticketCardInner.classList.remove("flipped");
    els.flipPassBtn.textContent = "Flip Pass (QR)";

    els.passPoster.src = pass.poster;
    els.passPoster.alt = pass.title;
    els.passFormat.textContent = pass.format;
    els.passTitle.textContent = pass.title;
    els.passLang.textContent = `${pass.language} • ${pass.certificate}`;
    els.passTheater.textContent = pass.theater;
    els.passAudi.textContent = `${pass.city} • ${pass.audi}`;
    els.passDate.textContent = pass.dateText;
    els.passTime.textContent = pass.time;
    els.passSeats.textContent = pass.seats;
    els.passTotal.textContent = pass.totalFormatted;
    els.passBookingId.textContent = pass.bookingId;
    if (els.passPayMode) els.passPayMode.textContent = pass.paymentMode || "Paid";
    els.passBookingIdBack.textContent = pass.bookingId;
    els.passAudiBack.textContent = pass.audi.split("•")[0].trim();
    els.passSeatsBack.textContent = pass.seats;
    els.passTimeBack.textContent = pass.time;
    els.passQrContainer.innerHTML = createQrSvg(`${pass.bookingId}|${pass.title}|${pass.seats}`);

    els.ticketModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeTicketModal() {
    els.ticketModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function initTicketTiltAndFlip() {
    const tiltEl = els.ticket3DTilt;
    tiltEl.addEventListener("mousemove", (e) => {
      const rect = tiltEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 18;
      const ry = (px - 0.5) * 20;
      tiltEl.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      tiltEl.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      tiltEl.style.setProperty("--hx", `${(px * 100).toFixed(1)}%`);
      tiltEl.style.setProperty("--hy", `${(py * 100).toFixed(1)}%`);
    });

    tiltEl.addEventListener("mouseleave", () => {
      tiltEl.style.setProperty("--rx", "0deg");
      tiltEl.style.setProperty("--ry", "0deg");
      tiltEl.style.setProperty("--hx", "50%");
      tiltEl.style.setProperty("--hy", "50%");
    });

    const toggleFlip = () => {
      const flipped = els.ticketCardInner.classList.toggle("flipped");
      els.flipPassBtn.textContent = flipped ? "Show Front Details" : "Flip Pass (QR)";
    };

    els.ticketCardInner.addEventListener("click", toggleFlip);
    els.flipPassBtn.addEventListener("click", toggleFlip);
  }

  function downloadCurrentReceipt() {
    const p = state.currentPass;
    if (!p) return;
    const text = [
      "===========================================",
      "          CINEVERSE 3D DIGITAL PASS        ",
      "===========================================",
      `Booking ID : ${p.bookingId}`,
      `Movie      : ${p.title}`,
      `Format     : ${p.format} (${p.language})`,
      `Cinema     : ${p.theater} (${p.city})`,
      `Screen     : ${p.audi}`,
      `Date       : ${p.dateText}`,
      `Showtime   : ${p.time}`,
      `Seats      : ${p.seats}`,
      `Total Paid : ${p.totalFormatted}`,
      "===========================================",
      "Present this pass or QR code at entry gate."
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.bookingId}-CineVerse-Pass.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Digital ticket receipt downloaded!");
  }

  // ========================================================================
  // 7. SAVED PASSES DRAWER
  // ========================================================================
  function updatePassesBadge() {
    els.passesCount.textContent = String(state.savedPasses.length);
  }

  function openPassesDrawer() {
    els.savedPassesList.innerHTML = "";
    if (state.savedPasses.length === 0) {
      els.savedPassesList.innerHTML = `<p class="placeholder-text">No booked passes yet. Select any Now Showing movie to book seats in 3D!</p>`;
    } else {
      state.savedPasses.forEach((p) => {
        const row = document.createElement("div");
        row.className = "saved-pass-item";
        row.innerHTML = `
          <div>
            <h4>${p.title}</h4>
            <p>${p.format} • ${p.dateText} • ${p.time} • Seats: <strong>${p.seats}</strong></p>
            <p>${p.theater} (${p.bookingId}) • ${p.totalFormatted}</p>
          </div>
          <button type="button" class="btn btn-primary">View 3D Pass</button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          els.passesDrawerModal.classList.add("hidden");
          openTicketPassModal(p);
        });
        els.savedPassesList.appendChild(row);
      });
    }
    els.passesDrawerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  // ========================================================================
  // 8. EVENT WIRING & INITIALIZATION
  // ========================================================================
  function bindEvents() {
    // City selector
    els.citySelect.addEventListener("change", () => {
      state.city = els.citySelect.value;
      els.activeCityLabel.textContent = state.city.toUpperCase();
      showToast(`Location updated to ${state.city}`);
      if (!els.seatOverlay.classList.contains("hidden")) {
        state.selectedTheaterIdx = 0;
        state.selectedSeats = [];
        renderBookingHeaderAndSchedule();
        renderSeatMap();
        updateStickyBar();
      }
    });

    // Search
    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatalogs();
    });

    // Language filter pills
    els.languageFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lang]");
      if (!btn) return;
      state.language = btn.dataset.lang;
      els.languageFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      renderCatalogs();
    });

    // Format filter pills
    els.formatFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-format]");
      if (!btn) return;
      state.format = btn.dataset.format;
      els.formatFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      renderCatalogs();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.language = "All";
      state.format = "All";
      state.search = "";
      els.searchInput.value = "";
      els.languageFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p.dataset.lang === "All"));
      els.formatFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p.dataset.format === "All"));
      renderCatalogs();
    });

    // Hero controls
    els.heroPrevBtn.addEventListener("click", () => {
      const total = DATA.nowShowing.length;
      state.carouselIndex = (state.carouselIndex - 1 + total) % total;
      updateHeroCarousel();
    });

    els.heroNextBtn.addEventListener("click", () => {
      state.carouselIndex = (state.carouselIndex + 1) % DATA.nowShowing.length;
      updateHeroCarousel();
    });

    els.heroBookBtn.addEventListener("click", () => {
      const movie = DATA.nowShowing[state.carouselIndex];
      startBookingFlow(movie, movie.formats[0]);
    });

    els.heroTrailerBtn?.addEventListener("click", () => {
      const movie = DATA.nowShowing[state.carouselIndex];
      window.CINEVERSE_VIDEO?.openMovieTrailer(movie);
    });

    els.heroDetailsBtn.addEventListener("click", () => {
      const movie = DATA.nowShowing[state.carouselIndex];
      openMovieModal(movie, false);
    });

    els.openShowreelBtn?.addEventListener("click", () => {
      window.CINEVERSE_VIDEO?.openMegaShowreel();
    });

    els.modalWatchTrailerBtn?.addEventListener("click", () => {
      const m = state.activeMovie;
      closeMovieModal();
      if (m) window.CINEVERSE_VIDEO?.openMovieTrailer(m);
    });

    // Movie modal
    attach3DTilt(els.modalPosterTilt, 10);
    els.closeMovieModal.addEventListener("click", closeMovieModal);
    els.movieModal.addEventListener("click", (e) => {
      if (e.target === els.movieModal) closeMovieModal();
    });

    // Seat selection overlay
    els.backFromSeatsBtn.addEventListener("click", () => {
      els.seatOverlay.classList.add("hidden");
      document.body.style.overflow = "";
    });

    els.bookingLangSelect.addEventListener("change", (e) => {
      state.selectedLang = e.target.value;
      els.seatMovieMeta.textContent = `${state.selectedFormat} • ${state.selectedLang} • ${state.city}`;
    });

    els.tilt3DBtn.addEventListener("click", () => {
      state.is3DSeatView = true;
      els.theaterStage.classList.remove("flat-mode");
      els.tilt3DBtn.classList.add("active");
      els.topViewBtn.classList.remove("active");
    });

    els.topViewBtn.addEventListener("click", () => {
      state.is3DSeatView = false;
      els.theaterStage.classList.add("flat-mode");
      els.topViewBtn.classList.add("active");
      els.tilt3DBtn.classList.remove("active");
    });

    els.confirmBookingBtn.addEventListener("click", confirmBooking);

    // Payment & Money Checkout modal
    els.closePaymentModal?.addEventListener("click", () => els.paymentModal.classList.add("hidden"));
    els.paymentModal?.addEventListener("click", (e) => {
      if (e.target === els.paymentModal) els.paymentModal.classList.add("hidden");
    });

    els.paymentMethodTabs?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-method]");
      if (!btn) return;
      switchPaymentTab(btn.dataset.method);
    });

    els.applyPromoBtn?.addEventListener("click", () => {
      const code = els.promoCodeInput.value.trim().toUpperCase();
      if (code === "CINE2026" || code === "VIP100") {
        state.promoCode = code;
        els.promoFeedback.innerHTML = `Promo <strong>${code}</strong> applied!`;
        showToast(`Promo code ${code} applied!`);
      } else {
        state.promoCode = "";
        els.promoFeedback.textContent = "Invalid promo code. Try CINE2026 or VIP100.";
      }
      refreshPaymentModalUI();
    });

    els.completePaymentBtn?.addEventListener("click", completePaymentAndIssuePass);

    // Wallet / Add Money modal
    const openWallet = () => {
      updateWalletDisplays();
      els.walletModal.classList.remove("hidden");
    };
    els.openWalletBtn?.addEventListener("click", openWallet);
    els.quickAddFromCheckoutBtn?.addEventListener("click", openWallet);
    els.closeWalletModal?.addEventListener("click", () => els.walletModal.classList.add("hidden"));
    els.walletModal?.addEventListener("click", (e) => {
      if (e.target === els.walletModal) els.walletModal.classList.add("hidden");
    });

    els.quickMoneyPills?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-amt]");
      if (!btn) return;
      els.quickMoneyPills.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      els.customMoneyInput.value = btn.dataset.amt;
    });

    els.confirmAddMoneyBtn?.addEventListener("click", () => {
      const amt = Number(els.customMoneyInput.value);
      if (!amt || amt < 100) {
        showToast("Please enter at least ₹100 to add.");
        return;
      }
      state.walletBalance += amt;
      saveJson(STORAGE_WALLET_KEY, state.walletBalance);
      updateWalletDisplays();
      els.walletModal.classList.add("hidden");
      if (!els.paymentModal.classList.contains("hidden")) {
        refreshPaymentModalUI();
      }
      showToast(`Added ${formatINR(amt)} via ${els.depositModeSelect.value} to CinePay Money!`);
    });

    // Ticket modal
    initTicketTiltAndFlip();
    els.closeTicketModal.addEventListener("click", closeTicketModal);
    els.ticketModal.addEventListener("click", (e) => {
      if (e.target === els.ticketModal) closeTicketModal();
    });
    els.downloadPassBtn.addEventListener("click", downloadCurrentReceipt);
    els.bookAnotherBtn.addEventListener("click", closeTicketModal);
    els.orbitPassBtn?.addEventListener("click", () => {
      const on = els.ticket3DTilt.classList.toggle("auto-orbit");
      els.orbitPassBtn.textContent = on ? "3D Orbit: On" : "3D Orbit: Off";
    });

    // Saved passes drawer
    els.openMyPassesBtn.addEventListener("click", openPassesDrawer);
    els.closePassesDrawer.addEventListener("click", () => {
      els.passesDrawerModal.classList.add("hidden");
      document.body.style.overflow = "";
    });
    els.passesDrawerModal.addEventListener("click", (e) => {
      if (e.target === els.passesDrawerModal) {
        els.passesDrawerModal.classList.add("hidden");
        document.body.style.overflow = "";
      }
    });

    // Escape key closes open modals
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (window.CINEVERSE_VIDEO?.isOpen()) window.CINEVERSE_VIDEO.close();
      else if (els.walletModal && !els.walletModal.classList.contains("hidden")) els.walletModal.classList.add("hidden");
      else if (els.paymentModal && !els.paymentModal.classList.contains("hidden")) els.paymentModal.classList.add("hidden");
      else if (!els.ticketModal.classList.contains("hidden")) closeTicketModal();
      else if (!els.passesDrawerModal.classList.contains("hidden")) {
        els.passesDrawerModal.classList.add("hidden");
        document.body.style.overflow = "";
      } else if (!els.movieModal.classList.contains("hidden")) closeMovieModal();
      else if (!els.seatOverlay.classList.contains("hidden")) {
        els.seatOverlay.classList.add("hidden");
        document.body.style.overflow = "";
      }
    });
  }

  function init() {
    updateWalletDisplays();
    updatePassesBadge();
    buildHeroCarousel();
    renderCatalogs();
    bindEvents();
  }

  init();
})();
