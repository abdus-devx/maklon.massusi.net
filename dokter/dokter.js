/* =====================================================
   DOKTER LANDING PAGE — INTERACTIONS
   ===================================================== */

(() => {
  "use strict";

  const drRoot = document.documentElement;
  const drProgress = document.getElementById("dr-reading-progress");
  const drTimeline = document.getElementById("dr-timeline");
  const drLeadForm = document.getElementById("dr-lead-form");
  const drFormStatus = document.getElementById("dr-form-status");

  drRoot.classList.add("dr-js");

  // Reading progress
  let drTicking = false;

  function drUpdateProgress() {
    const drHeight = document.documentElement.scrollHeight - window.innerHeight;
    const drPercent =
      drHeight > 0 ? Math.min(100, (window.scrollY / drHeight) * 100) : 0;

    if (drProgress) {
      drProgress.style.width = `${drPercent}%`;
    }

    if (drTimeline) {
      const rect = drTimeline.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(
          0,
          (window.innerHeight * 0.72 - rect.top) / drTimeline.offsetHeight,
        ),
      );

      drTimeline.style.setProperty("--dr-timeline-progress", progress);
    }

    drTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!drTicking) {
        requestAnimationFrame(drUpdateProgress);
        drTicking = true;
      }
    },
    { passive: true },
  );

  window.addEventListener("resize", drUpdateProgress);
  drUpdateProgress();

  // Scroll reveal
  const drRevealElements = document.querySelectorAll(`
    .dr-section-meta,
    .dr-editorial-grid,
    .dr-possibility-heading,
    .dr-possibility-body,
    .dr-process-intro,
    .dr-timeline-item,
    .dr-reality-layout,
    .dr-about-heading,
    .dr-about-body,
    .dr-fact,
    .dr-trust-content,
    .dr-products-heading,
    .dr-product-row,
    .dr-faq-heading,
    .dr-faq-item,
    .dr-guide-layout,
    .dr-final-title
  `);

  const drReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if ("IntersectionObserver" in window && !drReducedMotion) {
    const drObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("dr-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -45px 0px",
      },
    );

    drRevealElements.forEach((element) => {
      element.classList.add("dr-reveal");
      drObserver.observe(element);
    });
  }

  // FAQ accordion
  const drFaqItems = document.querySelectorAll(".dr-faq-item");

  drFaqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;

      drFaqItems.forEach((other) => {
        if (other !== item) {
          other.open = false;
        }
      });
    });
  });

  // Lead magnet form
  // Endpoint dikosongkan sampai backend siap.
  const drLeadEndpoint = "";

  if (drLeadForm) {
    drLeadForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!drLeadForm.reportValidity()) return;

      if (!drLeadEndpoint) {
        if (drFormStatus) {
          drFormStatus.textContent =
            "Formulir belum terhubung. Silakan hubungi tim Massusi melalui WhatsApp untuk mendapatkan panduan.";
        }
        return;
      }

      const button = drLeadForm.querySelector('[type="submit"]');
      const originalText = button.innerHTML;

      const payload = Object.fromEntries(new FormData(drLeadForm).entries());

      button.disabled = true;
      button.textContent = "Mengirim...";

      if (drFormStatus) drFormStatus.textContent = "";

      try {
        const response = await fetch(drLeadEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error("Pengiriman gagal");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("Data belum berhasil dikirim");
        }

        if (drFormStatus) {
          drFormStatus.textContent =
            "Terima kasih. Data Anda berhasil dikirim.";
        }

        if (result.pdfUrl && drFormStatus) {
          const link = document.createElement("a");

          link.href = result.pdfUrl;
          link.target = "_blank";
          link.rel = "noopener";
          link.className = "dr-inline-link";
          link.textContent = "Buka Panduan Memulai Brand Herbal";

          drFormStatus.appendChild(document.createElement("br"));
          drFormStatus.appendChild(link);
        }

        drLeadForm.reset();
      } catch (error) {
        if (drFormStatus) {
          drFormStatus.textContent =
            "Maaf, formulir belum berhasil dikirim. Silakan coba kembali atau hubungi tim Massusi melalui WhatsApp.";
        }
      } finally {
        button.disabled = false;
        button.innerHTML = originalText;
      }
    });
  }
})();
