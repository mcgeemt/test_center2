  /**
     * REAL-TIME MULTI-USER SYNC ENGINE
     * 1. Syncs instantaneously across multiple tabs/windows on the same machine via BroadcastChannel + localStorage.
     * 2. Ready for multi-PC cloud sync inside Microsoft Teams: paste your Firebase config below to enable cross-device sync.
     */
   
    import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
    import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js"; 
    import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

   const firebaseConfig = {
        apiKey: "AIzaSyB4xInXqjodYXWbaB5Zsa6k4PulYaotWBo",
        authDomain: "osatc-seating-and-timers.firebaseapp.com",
        databaseURL: "https://osatc-seating-and-timers-default-rtdb.firebaseio.com",
        projectId: "osatc-seating-and-timers",
        storageBucket: "osatc-seating-and-timers.firebasestorage.app",
        messagingSenderId: "483229950028",
        appId: "1:483229950028:web:46b96398be4545a60194e9",
        measurementId: "G-KMNQJT7QXE"
    };

    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);
    const analytics = getAnalytics(app);

    const STORAGE_KEY = "testing_center_seating_state_v1";
    const seatsRef = ref(db, "testingCenter_8xK5mP2qR7vL/seats");
    const channel = new BroadcastChannel("testing_center_sync_channel");
    let examState = {};

    function broadcastState() {
      set(seatsRef, examState).catch((err) => console.error("Sync failed:", err));
    }

    onValue(seatsRef, (snapshot) => {
      examState = snapshot.val() || {};
      renderAll();
    });

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) examState = JSON.parse(saved);
    } catch (e) {
      console.warn("Could not read saved state", e);
    }


    channel.onmessage = (event) => {
      if (event.data && event.data.type === "SYNC_STATE") {
        examState = event.data.payload || {};
        renderAll();
      }
    };

    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        examState = JSON.parse(e.newValue);
        renderAll();
      }
    });

    /**
     * SEAT COORDINATES & DESK GEOMETRY
     * Matches "Numbered Testing Center Floor Plan v3.jpg"
     */
    const SEATS = [
      // Left vertical column (3, 2, 1)
      { id: "3", label: "3", desk: { x: 336, y: 242, w: 32, h: 42 }, chair: { x: 380, y: 263, rot: -90 }, text: { x: 344, y: 268 }, box: { x: 356, y: 256 } },
      { id: "2", label: "2", desk: { x: 336, y: 284, w: 32, h: 42 }, chair: { x: 380, y: 305, rot: -90 }, text: { x: 344, y: 310 }, box: { x: 356, y: 298 } },
      { id: "1", label: "1", desk: { x: 336, y: 326, w: 32, h: 42 }, chair: { x: 380, y: 347, rot: -90 }, text: { x: 344, y: 352 }, box: { x: 356, y: 340 } },

      // Top horizontal row (4 to 14)
      ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((num, idx) => {
        const x = 236 + idx * 37;
        return {
          id: String(num),
          label: String(num),
          desk: { x, y: 74, w: 37, h: 30 },
          chair: { x: x + 18.5, y: 117, rot: 0 },
          text: { x: x + 4, y: 94 },
          box: { x: x + 21, y: 82 }
        };
      }),

      // Top-right angled arc (15 to 20)
      ...[15, 16, 17, 18, 19, 20].map((num, idx) => {
        const angleDeg = 18;
        const rad = (angleDeg * Math.PI) / 180;
        const baseX = 656 + idx * 33 * Math.cos(rad);
        const baseY = 76 + idx * 33 * Math.sin(rad);
        return {
          id: String(num),
          label: String(num),
          angle: angleDeg,
          desk: { x: baseX, y: baseY, w: 33, h: 28 },
          chair: { x: baseX + 12, y: baseY + 40, rot: angleDeg },
          text: { x: baseX + 3, y: baseY + 19 },
          box: { x: baseX + 18, y: baseY + 8 }
        };
      }),

      // Upper-right vertical pair (21, 22)
      { id: "21", label: "21", desk: { x: 830, y: 168, w: 36, h: 36 }, chair: { x: 817, y: 186, rot: 90 }, text: { x: 834, y: 191 }, box: { x: 851, y: 179 } },
      { id: "22", label: "22", desk: { x: 830, y: 204, w: 36, h: 36 }, chair: { x: 817, y: 222, rot: 90 }, text: { x: 834, y: 227 }, box: { x: 851, y: 215 } },

      // Room 150 Upper Islands (23-24, 25-26, 27-28)
      { id: "23", label: "23", desk: { x: 422, y: 174, w: 44, h: 32 }, chair: { x: 436, y: 218, rot: 0 }, text: { x: 426, y: 195 }, box: { x: 446, y: 183 } },
      { id: "24", label: "24", desk: { x: 466, y: 174, w: 44, h: 32 }, chair: { x: 494, y: 218, rot: 0 }, text: { x: 470, y: 195 }, box: { x: 490, y: 183 } },

      { id: "25", label: "25", desk: { x: 552, y: 174, w: 44, h: 32 }, chair: { x: 566, y: 218, rot: 0 }, text: { x: 556, y: 195 }, box: { x: 576, y: 183 } },
      { id: "26", label: "26", desk: { x: 596, y: 174, w: 44, h: 32 }, chair: { x: 624, y: 218, rot: 0 }, text: { x: 600, y: 195 }, box: { x: 620, y: 183 } },

      { id: "27", label: "27", desk: { x: 682, y: 174, w: 44, h: 32 }, chair: { x: 696, y: 218, rot: 0 }, text: { x: 686, y: 195 }, box: { x: 706, y: 183 } },
      { id: "28", label: "28", desk: { x: 726, y: 174, w: 44, h: 32 }, chair: { x: 754, y: 218, rot: 0 }, text: { x: 730, y: 195 }, box: { x: 750, y: 183 } },

      // Room 150 Lower Islands (29-30, 31-32)
      { id: "29", label: "29", desk: { x: 506, y: 312, w: 44, h: 32 }, chair: { x: 520, y: 356, rot: 0 }, text: { x: 510, y: 333 }, box: { x: 530, y: 321 } },
      { id: "30", label: "30", desk: { x: 550, y: 312, w: 44, h: 32 }, chair: { x: 578, y: 356, rot: 0 }, text: { x: 554, y: 333 }, box: { x: 574, y: 321 } },

      { id: "31", label: "31", desk: { x: 648, y: 312, w: 44, h: 32 }, chair: { x: 662, y: 356, rot: 0 }, text: { x: 652, y: 333 }, box: { x: 672, y: 321 } },
      { id: "32", label: "32", desk: { x: 692, y: 312, w: 44, h: 32 }, chair: { x: 720, y: 356, rot: 0 }, text: { x: 696, y: 333 }, box: { x: 716, y: 321 } },

      // Room 150 Right Wall Pair (33, 34)
      { id: "33", label: "33", desk: { x: 826, y: 288, w: 38, h: 42 }, chair: { x: 812, y: 309, rot: 90 }, text: { x: 830, y: 314 }, box: { x: 848, y: 302 } },
      { id: "34", label: "34", desk: { x: 826, y: 330, w: 38, h: 42 }, chair: { x: 812, y: 351, rot: 90 }, text: { x: 830, y: 356 }, box: { x: 848, y: 344 } },

      // Room 144 Right Wall Pair (35, 36)
      { id: "35", label: "35", desk: { x: 826, y: 472, w: 38, h: 42 }, chair: { x: 812, y: 493, rot: 90 }, text: { x: 830, y: 498 }, box: { x: 848, y: 486 } },
      { id: "36", label: "36", desk: { x: 826, y: 514, w: 38, h: 42 }, chair: { x: 812, y: 535, rot: 90 }, text: { x: 830, y: 540 }, box: { x: 848, y: 528 } },

      // Room 144 Vertical Double-Desks (37-38, 39-40, 41-42)
      { id: "37", label: "37", desk: { x: 742, y: 424, w: 38, h: 44 }, chair: { x: 728, y: 446, rot: 90 }, text: { x: 746, y: 451 }, box: { x: 764, y: 439 } },
      { id: "38", label: "38", desk: { x: 742, y: 468, w: 38, h: 44 }, chair: { x: 728, y: 490, rot: 90 }, text: { x: 746, y: 495 }, box: { x: 764, y: 483 } },

      { id: "39", label: "39", desk: { x: 642, y: 424, w: 38, h: 44 }, chair: { x: 628, y: 446, rot: 90 }, text: { x: 646, y: 451 }, box: { x: 664, y: 439 } },
      { id: "40", label: "40", desk: { x: 642, y: 468, w: 38, h: 44 }, chair: { x: 628, y: 490, rot: 90 }, text: { x: 646, y: 495 }, box: { x: 664, y: 483 } },

      { id: "41", label: "41", desk: { x: 542, y: 424, w: 38, h: 44 }, chair: { x: 528, y: 446, rot: 90 }, text: { x: 546, y: 451 }, box: { x: 564, y: 439 } },
      { id: "42", label: "42", desk: { x: 542, y: 468, w: 38, h: 44 }, chair: { x: 528, y: 490, rot: 90 }, text: { x: 546, y: 495 }, box: { x: 564, y: 483 } },

      // Room 144 Left Wall Pair (43, 44)
      { id: "43", label: "43", desk: { x: 356, y: 416, w: 38, h: 42 }, chair: { x: 406, y: 437, rot: -90 }, text: { x: 360, y: 442 }, box: { x: 378, y: 430 } },
      { id: "44", label: "44", desk: { x: 356, y: 458, w: 38, h: 42 }, chair: { x: 406, y: 479, rot: -90 }, text: { x: 360, y: 484 }, box: { x: 378, y: 472 } },

      // Room 144 Bottom Wall Pair (46, 45)
      { id: "46", label: "46", desk: { x: 716, y: 542, w: 46, h: 32 }, chair: { x: 734, y: 528, rot: 180 }, text: { x: 721, y: 563 }, box: { x: 742, y: 551 } },
      { id: "45", label: "45", desk: { x: 762, y: 542, w: 46, h: 32 }, chair: { x: 790, y: 528, rot: 180 }, text: { x: 767, y: 563 }, box: { x: 788, y: 551 } },

      // Private Testing Rooms 144 B and 144 A
      { id: "144B", label: "144 B", isRoom: true, text: { x: 912, y: 266 }, box: { x: 954, y: 254 } },
      { id: "144A", label: "144 A", isRoom: true, text: { x: 912, y: 414 }, box: { x: 954, y: 402 } }
    ];

    const SVG_NS = "http://www.w3.org/2000/svg";
    const desksLayer = document.getElementById("desks-layer");
    const seatsLayer = document.getElementById("seats-layer");

    // Draw Desks, Chairs, and Interactive Checkboxes
    SEATS.forEach((seat) => {
      if (!seat.isRoom) {
        const gDesk = document.createElementNS(SVG_NS, "g");
        if (seat.angle) {
          gDesk.setAttribute("transform", `rotate(${seat.angle} ${seat.desk.x} ${seat.desk.y})`);
        }
        const rect = document.createElementNS(SVG_NS, "rect");
        rect.setAttribute("x", seat.desk.x);
        rect.setAttribute("y", seat.desk.y);
        rect.setAttribute("width", seat.desk.w);
        rect.setAttribute("height", seat.desk.h);
        rect.setAttribute("fill", "#ffffff");
        rect.setAttribute("stroke", "#000000");
        rect.setAttribute("stroke-width", "1.8");
        gDesk.appendChild(rect);
        desksLayer.appendChild(gDesk);

        const chair = document.createElementNS(SVG_NS, "use");
        chair.setAttribute("href", "#cad-chair");
        chair.setAttribute("transform", `translate(${seat.chair.x}, ${seat.chair.y}) rotate(${seat.chair.rot})`);
        desksLayer.appendChild(chair);
      }

      // Interactive Seat Node (Accessible Role + Keyboard Focusable)
      const gSeat = document.createElementNS(SVG_NS, "g");
      gSeat.setAttribute("class", "seat-node");
      gSeat.setAttribute("id", `seat-node-${seat.id}`);
      gSeat.setAttribute("role", "button");
      gSeat.setAttribute("tabindex", "0");
      gSeat.setAttribute("aria-label", `Seat ${seat.label}: Available`);
      if (seat.angle) {
        gSeat.setAttribute("transform", `rotate(${seat.angle} ${seat.desk.x} ${seat.desk.y})`);
      }

      // Seat Number or Room Label
      const text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("x", seat.text.x);
      text.setAttribute("y", seat.text.y);
      text.setAttribute("class", seat.isRoom ? "room-label-text" : "seat-label-text");
      text.textContent = seat.label;
      gSeat.appendChild(text);

      // 13px x 13px Checkbox matching text height
      const cbRect = document.createElementNS(SVG_NS, "rect");
      cbRect.setAttribute("x", seat.box.x);
      cbRect.setAttribute("y", seat.box.y);
      cbRect.setAttribute("width", "13");
      cbRect.setAttribute("height", "13");
      cbRect.setAttribute("rx", "2");
      cbRect.setAttribute("fill", "#ffffff");
      cbRect.setAttribute("stroke", "#1e293b");
      cbRect.setAttribute("stroke-width", "1.5");
      cbRect.setAttribute("class", "seat-checkbox-bg");
      cbRect.setAttribute("id", `cb-bg-${seat.id}`);
      gSeat.appendChild(cbRect);

      // Icon container inside the 13x13 box (Checkmark, Clock, or X)
      const iconGroup = document.createElementNS(SVG_NS, "g");
      iconGroup.setAttribute("id", `cb-icon-${seat.id}`);
      iconGroup.setAttribute("transform", `translate(${seat.box.x}, ${seat.box.y})`);
      gSeat.appendChild(iconGroup);

      // Click & Keyboard Handlers
      gSeat.addEventListener("click", () => handleSeatClick(seat.id));
      gSeat.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSeatClick(seat.id);
        }
      });

      // Hover & Focus Tooltip
      gSeat.addEventListener("mouseenter", (e) => showTooltip(e, seat));
      gSeat.addEventListener("mousemove", (e) => moveTooltip(e));
      gSeat.addEventListener("mouseleave", hideTooltip);
      gSeat.addEventListener("focus", (e) => {
        const rect = gSeat.getBoundingClientRect();
        showTooltip({ clientX: rect.left + 10, clientY: rect.top }, seat);
      });
      gSeat.addEventListener("blur", hideTooltip);

      seatsLayer.appendChild(gSeat);
    });

    /**
     * AUDIO CHIME FOR EXPIRED TIMERS (Web Audio API - zero external files)
     */
    function playExpiredChime() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.16);
          gain.gain.setValueAtTime(0.18, now + i * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.16);
          osc.stop(now + i * 0.16 + 0.45);
        });
      } catch (e) {
        console.warn("Audio alert blocked until user interaction", e);
      }
    }

    /**
     * NOTIFICATIONS & SCREEN READER ANNOUNCEMENTS
     */
    const toastContainer = document.getElementById("toast-container");
    const srAnnouncer = document.getElementById("sr-announcer");

    function announceSR(msg) {
      srAnnouncer.textContent = "";
      setTimeout(() => {
        srAnnouncer.textContent = msg;
      }, 50);
    }

    function showToast(type, title, message, autoDismissMs = 0) {
      const toast = document.createElement("div");
      toast.className = `toast ${type === "warning" ? "toast-warning" : "toast-expired"}`;
      toast.setAttribute("role", "alert");

      const body = document.createElement("div");
      body.className = "toast-body";
      body.innerHTML = `<strong>${title}</strong><span>${message}</span>`;

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "toast-close";
      closeBtn.textContent = "Dismiss";
      closeBtn.setAttribute("aria-label", `Dismiss notification: ${title}`);
      closeBtn.onclick = () => toast.remove();

      toast.appendChild(body);
      toast.appendChild(closeBtn);
      toastContainer.appendChild(toast);

      announceSR(`${title}. ${message}`);

      if (autoDismissMs > 0) {
        setTimeout(() => {
          if (toast.parentNode) toast.remove();
        }, autoDismissMs);
      }
    }

    /**
     * FORMAT TIME HELPERS
     */
    function getRemainingMs(entry) {
      if (!entry) return 0;
      if (entry.isPaused) return Math.max(0, entry.remainingMsWhenPaused);
      return Math.max(0, entry.endTimeMs - Date.now());
    }

    function formatDuration(ms) {
      const totalSec = Math.ceil(ms / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const pad = (n) => String(n).padStart(2, "0");
      return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
    }

    /**
     * TOOLTIP LOGIC
     */
    const tooltipEl = document.getElementById("seat-tooltip");
    let hoveredSeatId = null;

    function showTooltip(e, seat) {
      hoveredSeatId = seat.id;
      updateTooltipContent(seat);
      tooltipEl.style.display = "block";
      moveTooltip(e);
    }

    function moveTooltip(e) {
      if (tooltipEl.style.display !== "block") return;
      tooltipEl.style.left = `${Math.min(window.innerWidth - 180, e.clientX + 14)}px`;
      tooltipEl.style.top = `${Math.min(window.innerHeight - 90, e.clientY + 14)}px`;
    }

    function hideTooltip() {
      hoveredSeatId = null;
      tooltipEl.style.display = "none";
    }

    function updateTooltipContent(seat) {
      const entry = examState[seat.id];
      if (!entry) {
        tooltipEl.innerHTML = `<div class="tt-seat">Seat ${seat.label}</div><div>Status: Available</div>`;
        return;
      }
      const rem = getRemainingMs(entry);
      const statusText = rem === 0 ? "TIME EXPIRED" : entry.isPaused ? "PAUSED" : formatDuration(rem);
      tooltipEl.innerHTML = `
        <div class="tt-seat">Seat ${seat.label}</div>
        <div><strong>Student:</strong> ${entry.initials}</div>
        <div><strong>Time Left:</strong> ${statusText}</div>
      `;
    }

    /**
     * RENDER CHECKBOX ICONS & SUMMARY SIDEBAR
     */
    const summaryList = document.getElementById("summary-list");
    const activeCountEl = document.getElementById("active-count");

    function renderAll() {
      const activeEntries = [];

      SEATS.forEach((seat) => {
        const entry = examState[seat.id];
        const bg = document.getElementById(`cb-bg-${seat.id}`);
        const iconG = document.getElementById(`cb-icon-${seat.id}`);
        const node = document.getElementById(`seat-node-${seat.id}`);
        iconG.innerHTML = "";

        if (!entry) {
          bg.setAttribute("fill", "#ffffff");
          bg.setAttribute("stroke", "#1e293b");
          node.setAttribute("aria-label", `Seat ${seat.label}: Available. Click to assign student and timer.`);
          return;
        }

        const remMs = getRemainingMs(entry);
        const fiveMinMs = 5 * 60 * 1000;

        // Trigger 5-minute warning once
        if (remMs > 0 && remMs <= fiveMinMs && !entry.warned5Min && !entry.isPaused) {
          entry.warned5Min = true;
          broadcastState();
          showToast(
            "warning",
            `5 Minutes Remaining — Seat ${seat.label} (${entry.initials})`,
            "Exam timer has 5 minutes or less left.",
            15000
          );
        }

        // Trigger Time Expired alert once
        if (remMs === 0 && !entry.alertedExpired) {
          entry.alertedExpired = true;
          broadcastState();
          playExpiredChime();
          showToast(
            "expired",
            `TIME UP — Seat ${seat.label} (${entry.initials})`,
            "Exam time has expired. Click Dismiss to acknowledge.",
            0
          );
        }

        let statusClass = "status-active";
        let statusLabel = "Active";

        if (remMs === 0) {
          // Red box with X
          bg.setAttribute("fill", "#dc2626");
          bg.setAttribute("stroke", "#991b1b");
          iconG.innerHTML = `<path d="M 3,3 L 10,10 M 10,3 L 3,10" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`;
          statusClass = "status-expired";
          statusLabel = "Time Up";
        } else if (remMs <= fiveMinMs) {
          // Yellow box with clock icon
          bg.setAttribute("fill", "#eab308");
          bg.setAttribute("stroke", "#854d0e");
          iconG.innerHTML = `
            <circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="#0f172a" stroke-width="1.3"/>
            <path d="M 6.5,4 L 6.5,6.5 L 8.5,7.5" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/>
          `;
          statusClass = "status-warning";
          statusLabel = "5 Min Warning";
        } else {
          // Green box with checkmark
          bg.setAttribute("fill", "#16a34a");
          bg.setAttribute("stroke", "#14532d");
          iconG.innerHTML = `<path d="M 2.8,6.8 L 5.4,9.4 L 10.4,3.6" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
          statusClass = entry.isPaused ? "status-paused" : "status-active";
          statusLabel = entry.isPaused ? "Paused" : "Active";
        }

        node.setAttribute(
          "aria-label",
          `Seat ${seat.label}, Student ${entry.initials}, ${statusLabel}, ${formatDuration(remMs)} remaining. Click to manage timer.`
        );

        activeEntries.push({
          seat,
          entry,
          remMs,
          statusClass,
          statusLabel
        });

        if (hoveredSeatId === seat.id) {
          updateTooltipContent(seat);
        }
      });

      // Update Right Sidebar Summary
      activeCountEl.textContent = activeEntries.length;
      if (activeEntries.length === 0) {
        summaryList.innerHTML = `<div class="summary-empty">No active exams. Click any seat checkbox on the map to start a timer.</div>`;
      } else {
        // Sort by least time remaining first
        activeEntries.sort((a, b) => a.remMs - b.remMs);
        summaryList.innerHTML = "";
        activeEntries.forEach(({ seat, entry, remMs, statusClass, statusLabel }) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `summary-card ${statusClass}`;
          btn.setAttribute("aria-label", `Manage Seat ${seat.label}, ${entry.initials}, ${formatDuration(remMs)}`);
          btn.innerHTML = `
            <div class="sc-left">
              <span class="sc-seat">Seat ${seat.label}</span>
              <span class="sc-initials">${entry.initials}</span>
            </div>
            <div class="sc-right">
              <div class="sc-time">${formatDuration(remMs)}</div>
              <div class="sc-status-tag">${statusLabel}</div>
            </div>
          `;
          btn.addEventListener("click", () => handleSeatClick(seat.id));
          summaryList.appendChild(btn);
        });
      }

      // If Manage Modal is open, keep live clock updated
      if (activeManageSeatId && examState[activeManageSeatId]) {
        const mEntry = examState[activeManageSeatId];
        document.getElementById("manage-remaining-display").textContent = formatDuration(getRemainingMs(mEntry));
      }
    }

    /**
     * MODAL 1: START TIMER WORKFLOW
     */
    const modalStart = document.getElementById("modal-start");
    const inputInitials = document.getElementById("input-initials");
    const inputMinutes = document.getElementById("input-minutes");
    const totalPreview = document.getElementById("total-time-preview");
    let pendingStartSeatId = null;
    let selectedExtraPct = 0;

    function updateCalculatedPreview() {
      const base = Math.max(1, parseInt(inputMinutes.value, 10) || 0);
      const totalMins = Math.round(base * (1 + selectedExtraPct / 100));
      totalPreview.textContent = `${totalMins} min (${formatDuration(totalMins * 60000)})`;
    }

    document.querySelectorAll(".time-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".time-preset").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        inputMinutes.value = btn.dataset.mins;
        updateCalculatedPreview();
      });
    });

    inputMinutes.addEventListener("input", () => {
      document.querySelectorAll(".time-preset").forEach((b) => {
        b.classList.toggle("selected", b.dataset.mins === inputMinutes.value);
      });
      updateCalculatedPreview();
    });

    document.querySelectorAll(".extra-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".extra-preset").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedExtraPct = parseInt(btn.dataset.extra, 10);
        updateCalculatedPreview();
      });
    });

    function openStartModal(seatId) {
      pendingStartSeatId = seatId;
      const seat = SEATS.find((s) => s.id === seatId);
      document.getElementById("modal-start-seat-label").textContent = `Assigning Seat ${seat.label}`;
      inputInitials.value = "";
      inputMinutes.value = "60";
      selectedExtraPct = 0;
      document.querySelectorAll(".time-preset").forEach((b) => b.classList.toggle("selected", b.dataset.mins === "60"));
      document.querySelectorAll(".extra-preset").forEach((b) => b.classList.toggle("selected", b.dataset.extra === "0"));
      updateCalculatedPreview();
      modalStart.classList.add("open");
      setTimeout(() => inputInitials.focus(), 40);
    }

    document.getElementById("btn-cancel-start").addEventListener("click", () => {
      modalStart.classList.remove("open");
      pendingStartSeatId = null;
    });

    document.getElementById("form-start-timer").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!pendingStartSeatId) return;
      const initials = inputInitials.value.trim().toUpperCase();
      const base = Math.max(1, parseInt(inputMinutes.value, 10) || 60);
      const totalMins = Math.round(base * (1 + selectedExtraPct / 100));
      const durationMs = totalMins * 60 * 1000;

      examState[pendingStartSeatId] = {
        initials,
        totalMinutes: totalMins,
        endTimeMs: Date.now() + durationMs,
        remainingMsWhenPaused: durationMs,
        isPaused: false,
        warned5Min: totalMins <= 5,
        alertedExpired: false
      };

      broadcastState();
      renderAll();
      modalStart.classList.remove("open");
      announceSR(`Started ${totalMins} minute timer for ${initials} at Seat ${pendingStartSeatId}.`);
      pendingStartSeatId = null;
    });

    /**
     * MODAL 2: MANAGE ACTIVE TIMER WORKFLOW
     */
    const modalManage = document.getElementById("modal-manage");
    const confirmBox = document.getElementById("turnoff-confirm-box");
    const btnTogglePause = document.getElementById("btn-toggle-pause");
    let activeManageSeatId = null;

    function handleSeatClick(seatId) {
      if (!examState[seatId]) {
        openStartModal(seatId);
      } else {
        openManageModal(seatId);
      }
    }

    function openManageModal(seatId) {
      activeManageSeatId = seatId;
      const seat = SEATS.find((s) => s.id === seatId);
      const entry = examState[seatId];
      document.getElementById("modal-manage-info").textContent = `Seat ${seat.label} — Student: ${entry.initials}`;
      document.getElementById("manage-remaining-display").textContent = formatDuration(getRemainingMs(entry));
      btnTogglePause.textContent = entry.isPaused ? "Resume Timer" : "Pause Timer";
      confirmBox.classList.remove("visible");
      modalManage.classList.add("open");
      setTimeout(() => document.getElementById("input-add-mins").focus(), 40);
    }

    document.getElementById("btn-add-time").addEventListener("click", () => {
      if (!activeManageSeatId || !examState[activeManageSeatId]) return;
      const addMins = parseInt(document.getElementById("input-add-mins").value, 10) || 0;
      if (addMins <= 0) return;

      const addMs = addMins * 60 * 1000;
      const entry = examState[activeManageSeatId];

      if (entry.isPaused) {
        entry.remainingMsWhenPaused += addMs;
      } else {
        const currentRem = getRemainingMs(entry);
        entry.endTimeMs = Date.now() + currentRem + addMs;
      }

      if (getRemainingMs(entry) > 5 * 60 * 1000) entry.warned5Min = false;
      if (getRemainingMs(entry) > 0) entry.alertedExpired = false;

      broadcastState();
      renderAll();
      announceSR(`Added ${addMins} minutes to Seat ${activeManageSeatId}.`);
    });

    btnTogglePause.addEventListener("click", () => {
      if (!activeManageSeatId || !examState[activeManageSeatId]) return;
      const entry = examState[activeManageSeatId];

      if (!entry.isPaused) {
        entry.remainingMsWhenPaused = getRemainingMs(entry);
        entry.isPaused = true;
        btnTogglePause.textContent = "Resume Timer";
      } else {
        entry.endTimeMs = Date.now() + entry.remainingMsWhenPaused;
        entry.isPaused = false;
        btnTogglePause.textContent = "Pause Timer";
      }

      broadcastState();
      renderAll();
    });

    document.getElementById("btn-prompt-turnoff").addEventListener("click", () => {
      confirmBox.classList.add("visible");
    });

    document.getElementById("btn-cancel-turnoff").addEventListener("click", () => {
      confirmBox.classList.remove("visible");
    });

    document.getElementById("btn-confirm-turnoff").addEventListener("click", () => {
      if (!activeManageSeatId) return;
      delete examState[activeManageSeatId];
      broadcastState();
      renderAll();
      modalManage.classList.remove("open");
      announceSR(`Cleared timer for Seat ${activeManageSeatId}.`);
      activeManageSeatId = null;
    });

    document.getElementById("btn-close-manage").addEventListener("click", () => {
      modalManage.classList.remove("open");
      activeManageSeatId = null;
    });

    /**
     * COLLAPSIBLE RIGHT SIDEBAR
     */
    const sidebar = document.getElementById("summary-sidebar");
    const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
    btnToggleSidebar.addEventListener("click", () => {
      const collapsed = sidebar.classList.toggle("collapsed");
      btnToggleSidebar.setAttribute("aria-expanded", String(!collapsed));
      btnToggleSidebar.innerHTML = collapsed ? "&laquo;" : "&raquo;";
    });

    /**
     * END OF DAY RESET (HIDDEN AFTER 9:00 AM AND BEFORE 4:00 PM) + PIN 8193
     */
    const btnEodReset = document.getElementById("btn-eod-reset");
    const modalPin = document.getElementById("modal-pin");
    const inputPin = document.getElementById("input-pin");
    const pinError = document.getElementById("pin-error");

    function updateEodButtonVisibility() {
      const hour = new Date().getHours();
      // Hidden between 9:00 AM (9) and 3:59 PM (15); visible before 9 AM or 4:00 PM (16) onward
      const isRestrictedWindow = hour >= 9 && hour < 16;
      btnEodReset.style.display = isRestrictedWindow ? "none" : "inline-flex";
    }

    btnEodReset.addEventListener("click", () => {
      inputPin.value = "";
      pinError.style.display = "none";
      modalPin.classList.add("open");
      setTimeout(() => inputPin.focus(), 40);
    });

    document.getElementById("btn-cancel-pin").addEventListener("click", () => {
      modalPin.classList.remove("open");
    });

    document.getElementById("form-pin-reset").addEventListener("submit", (e) => {
      e.preventDefault();
      if (inputPin.value.trim() === "8193") {
        examState = {};
        broadcastState();
        renderAll();
        modalPin.classList.remove("open");
        announceSR("All seats and exam timers have been cleared.");
      } else {
        pinError.style.display = "block";
        inputPin.select();
      }
    });

    // Close open modals on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        modalStart.classList.remove("open");
        modalManage.classList.remove("open");
        modalPin.classList.remove("open");
      }
    });

    // Main 1-second heartbeat loop
    updateEodButtonVisibility();
    renderAll();
    setInterval(() => {
      renderAll();
      updateEodButtonVisibility();
    }, 1000);