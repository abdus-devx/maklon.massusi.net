/* ==========================================================================
   dokter.js — Desktop Motion, Reading Progress, Timeline & Lead Form
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Reading Progress Bar (--dr-progress) */
  function initReadingProgress() {
    const progressEl = document.getElementById("dr-reading-progress");
    if (!progressEl) return;

    let ticking = false;

    function updateProgress() {
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      progressEl.style.setProperty("--dr-progress", ratio.toFixed(4));
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  /* 2. Staggered Scroll Reveal via IntersectionObserver */
  function initScrollReveal() {
    const targets = document.querySelectorAll(
      ".dr-section-meta, " +
        ".dr-editorial-content, " +
        ".dr-pullquote, " +
        ".dr-role-owner, " +
        ".dr-role-partner, " +
        ".dr-timeline-item, " +
        ".dr-reality-copy, " +
        ".dr-about-brand, " +
        ".dr-about-copy, " +
        ".dr-fact, " +
        ".dr-trust-content, " +
        ".dr-product-row, " +
        ".dr-faq-item, " +
        ".dr-guide-cover, " +
        ".dr-guide-copy, " +
        ".dr-lead-form",
    );

    if (!targets.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const groupCounts = new Map();
    targets.forEach((el) => {
      const parent = el.parentElement;
      const idx = groupCounts.get(parent) || 0;
      groupCounts.set(parent, idx + 1);
      el.setAttribute("data-dr-reveal", "");
      el.style.setProperty("--dr-delay", `${Math.min(idx * 65, 260)}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      },
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* 3. Highlight Active Timeline Item on Scroll */
  function initTimelineHighlight() {
    const items = Array.from(document.querySelectorAll(".dr-timeline-item"));
    if (!items.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            items.forEach((item) => item.classList.remove("is-active"));
            entry.target.classList.add("is-active");
          }
        });
      },
      {
        threshold: 0.55,
      },
    );

    items.forEach((item) => observer.observe(item));
  }

  /* 4. Smooth Anchor Navigation & Form Focus */
  function initAnchorLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });

        if (target.id === "dr-guide") {
          const nameInput = document.getElementById("dr-name");
          if (nameInput) {
            window.setTimeout(
              () => nameInput.focus({ preventScroll: true }),
              360,
            );
          }
        }
      });
    });
  }

  /* 5. Lead Magnet Form Validation & Submission */
  function normalizePhone(raw) {
    const digits = String(raw || "").replace(/\D+/g, "");
    if (!digits) return "";
    if (digits.startsWith("62")) return digits;
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    return digits;
  }

  function initLeadForm() {
    const form = document.getElementById("dr-lead-form");
    const statusEl = document.getElementById("dr-form-status");
    if (!form || !statusEl) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const defaultBtnHtml = submitBtn ? submitBtn.innerHTML : "";

    const params = new URLSearchParams(window.location.search);

    const attribution = {
      LandingPage:
        window.location.hostname + window.location.pathname.replace(/\/$/, ""),
      Source:
        params.get("utm_source") ||
        (document.referrer ? new URL(document.referrer).hostname : "direct"),
      Medium: params.get("utm_medium") || "",
      Campaign: params.get("utm_campaign") || "",
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("dr-name");
      const waInput = document.getElementById("dr-whatsapp");
      const profInput = document.getElementById("dr-profession");

      const nama = nameInput?.value.trim() || "";
      const waClean = normalizePhone(waInput?.value.trim() || "");
      const profesi = profInput?.value.trim() || "";

      statusEl.classList.remove("is-error");

      if (!nama) {
        statusEl.classList.add("is-error");
        statusEl.textContent = "Silakan isi nama lengkap Anda terlebih dahulu.";
        nameInput?.focus();
        return;
      }

      if (waClean.length < 10) {
        statusEl.classList.add("is-error");
        statusEl.textContent =
          "Masukkan nomor WhatsApp yang valid (contoh: 081234567890).";
        waInput?.focus();
        return;
      }

      const endpoint = (form.dataset.endpoint || "/api/lead-magnet").trim();
      const pdfUrl = (
        form.dataset.pdfUrl || "/assets/Panduan-Dokter-Herbal.pdf"
      ).trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Memproses...";
      }

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            FormType: "LeadMagnetSubmit",
            Nama: nama,
            WhatsApp: waClean,
            Profesi: profesi,
            Materi: "Panduan Memulai Brand Herbal untuk Dokter",
            ...attribution,
          }),
        });

        const data = await res.json();

        if (!res.ok || data.result !== "success") {
          throw new Error(data.message || "Gagal menyimpan data");
        }

        // Simpan identitas lead untuk pencatatan download.
        const downloadData = {
          WhatsApp: waClean,
          Materi: "Panduan Memulai Brand Herbal untuk Dokter",
          ...attribution,
        };

        const downloadLink = data.pdfUrl || pdfUrl;

        statusEl.innerHTML = `
          <div class="dr-download-success">
            <strong>Terima kasih, ${escapeHtml(nama)}!</strong>
            <p>Data Anda berhasil tercatat. Panduan sudah siap diunduh.</p>
            <a
              href="${escapeAttribute(downloadLink)}"
              target="_blank"
              rel="noopener"
              id="dr-pdf-download"
              class="dr-download-button"
            >
              <span aria-hidden="true">↓</span>
              Buka & Unduh Panduan PDF
            </a>
            <small>PDF akan terbuka dan otomatis diunduh.</small>
          </div>
        `;

        const pdfLink = document.getElementById("dr-pdf-download");

        if (pdfLink) {
          pdfLink.addEventListener("click", () => {
            // Catat aktivitas download.
            fetch(endpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              keepalive: true,
              body: JSON.stringify({
                FormType: "LeadMagnetDownload",
                ...downloadData,
              }),
            }).catch((error) => {
              console.error("Download Log Error:", error);
            });

            // Picu download otomatis melalui endpoint.
            const autoDownloadLink = document.createElement("a");

            autoDownloadLink.href = "/api/download-doctor-guide";
            autoDownloadLink.style.display = "none";

            document.body.appendChild(autoDownloadLink);
            autoDownloadLink.click();
            autoDownloadLink.remove();
          });
        }

        form.reset();
      } catch (error) {
        console.error("Lead Magnet Error:", error);

        statusEl.classList.add("is-error");
        statusEl.textContent =
          "Pengiriman belum berhasil. Silakan coba kembali atau hubungi tim Massusi melalui tombol konsultasi di bawah.";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultBtnHtml;
        }
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttribute(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initReadingProgress();
    initScrollReveal();
    initTimelineHighlight();
    initAnchorLinks();
    initLeadForm();
  });
})();
