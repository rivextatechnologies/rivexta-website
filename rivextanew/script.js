(() => {
  const FORMSUBMIT_EMAIL = "rivextatechnologies@gmail.com";
  const PUBLIC_CONTACT_EMAIL = "contact@rivexta.com";
  const PUBLIC_CAREERS_EMAIL = "careers@rivexta.com";
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${FORMSUBMIT_EMAIL}`;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal elements on scroll
  const revealGroups = document.querySelectorAll(".reveal-group");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealGroups.forEach((group) => observer.observe(group));
  } else {
    revealGroups.forEach((group) => group.classList.add("revealed"));
  }

  // Safely pre-fill service dropdown on contact.html via allowlisted ?package= key
  const serviceSelect = document.getElementById("serviceType");
  const PACKAGE_ALLOWLIST = {
    website: "Website Development (Starting ₹9,999)",
    webapp: "Web Application Development (Starting ₹9,999)",
    mobile: "Mobile Application (Starting ₹14,999)",
    ai: "AI Solutions & Automation",
  };

  if (serviceSelect && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    const pkgKey = params.get("package");
    if (pkgKey && Object.prototype.hasOwnProperty.call(PACKAGE_ALLOWLIST, pkgKey)) {
      serviceSelect.value = PACKAGE_ALLOWLIST[pkgKey];
    }
  }

  function setFeedback(el, text, isError = false) {
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("error", isError);
  }

  function setupStaticForm({ formId, copyBtnId, feedbackId, displayEmail = PUBLIC_CONTACT_EMAIL, getPayload }) {
    const form = document.getElementById(formId);
    const copyBtn = document.getElementById(copyBtnId);
    const feedbackEl = document.getElementById(feedbackId);
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"]');

    function validate(payload) {
      if (payload.missingRequired) {
        setFeedback(feedbackEl, "Please fill in all required (*) fields.", true);
        return false;
      }
      if (!EMAIL_PATTERN.test(payload.email)) {
        setFeedback(feedbackEl, "Please enter a valid email address.", true);
        return false;
      }
      return true;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const payload = getPayload();
      if (!validate(payload)) return;

      const isHostedHttp =
        window.location.protocol === "http:" || window.location.protocol === "https:";

      if (isHostedHttp) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.dataset.originalText = submitBtn.textContent;
          submitBtn.textContent = "Sending...";
        }

        try {
          const response = await fetch(FORMSUBMIT_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload.fields),
          });

          const data = await response.json().catch(() => null);
          if (!response.ok || (data && (data.success === false || data.success === "false"))) {
            const msg = (data && data.message) ? data.message : `HTTP ${response.status}`;
            throw new Error(msg);
          }

          setFeedback(
            feedbackEl,
            `Submitted! Your message has been sent to ${displayEmail}.`
          );
          form.reset();
          return;
        } catch (err) {
          // Fall back to mailto below if offline, blocked, or not yet activated
          console.warn("FormSubmit fallback:", err);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || "Submit";
          }
        }
      }

      const mailtoUrl =
        `mailto:${displayEmail}?subject=${encodeURIComponent(payload.subject)}` +
        `&body=${encodeURIComponent(payload.plainBody)}`;

      setFeedback(
        feedbackEl,
        `Opening your email app to send to ${displayEmail}...`
      );
      window.location.href = mailtoUrl;
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const payload = getPayload();
        if (!validate(payload)) return;

        const clipboardText = `To: ${displayEmail}\nSubject: ${payload.subject}\n\n${payload.plainBody}`;
        try {
          await navigator.clipboard.writeText(clipboardText);
          setFeedback(
            feedbackEl,
            `Copied! Paste and email it to ${displayEmail}.`
          );
        } catch {
          setFeedback(
            feedbackEl,
            `Please email your details directly to ${displayEmail}.`,
            true
          );
        }
      });
    }
  }

  // Client Inquiry Form (index.html)
  setupStaticForm({
    formId: "contactForm",
    copyBtnId: "copyDetailsBtn",
    feedbackId: "formFeedback",
    getPayload: () => {
      const name = document.getElementById("clientName")?.value.trim() || "";
      const phone = document.getElementById("clientPhone")?.value.trim() || "";
      const email = document.getElementById("clientEmail")?.value.trim() || "";
      const service = serviceSelect?.value || "General Inquiry";
      const message = document.getElementById("clientMessage")?.value.trim() || "";
      const subject = `Rivexta Client Inquiry: ${service} — ${name || "New Client"}`;

      return {
        email,
        missingRequired: !name || !email || !message,
        subject,
        plainBody: [
          `Name: ${name}`,
          `Phone: ${phone || "Not provided"}`,
          `Email: ${email}`,
          `Service Needed: ${service}`,
          "",
          "Project Details:",
          message,
        ].join("\n"),
        fields: {
          _subject: subject,
          _template: "table",
          _captcha: "false",
          Form_Type: "Client Project Inquiry",
          Name: name,
          Phone: phone || "Not provided",
          Email: email,
          Service_Needed: service,
          Message: message,
        },
      };
    },
  });

  // Careers Application Form (careers.html)
  const roleSelect = document.getElementById("applicantRole");
  const applySection = document.getElementById("apply");
  const applicantNameInput = document.getElementById("applicantName");

  document.querySelectorAll(".role-apply-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedRole = btn.getAttribute("data-role");
      if (roleSelect && selectedRole) {
        const match = Array.from(roleSelect.options).find(
          (opt) => opt.value === selectedRole
        );
        if (match) {
          roleSelect.value = match.value;
        }
      }
      if (applySection) {
        applySection.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => applicantNameInput?.focus(), 450);
      }
    });
  });

  setupStaticForm({
    formId: "careersForm",
    copyBtnId: "copyCareerBtn",
    feedbackId: "careerFeedback",
    displayEmail: PUBLIC_CAREERS_EMAIL,
    getPayload: () => {
      const role = roleSelect?.value || "Business Development Executive (Work From Home)";
      const name = applicantNameInput?.value.trim() || "";
      const phone = document.getElementById("applicantPhone")?.value.trim() || "";
      const email = document.getElementById("applicantEmail")?.value.trim() || "";
      const city = document.getElementById("applicantCity")?.value.trim() || "";
      const experience = document.getElementById("applicantExperience")?.value || "";
      const resumeLink = document.getElementById("applicantResume")?.value.trim() || "";
      const pitch = document.getElementById("applicantPitch")?.value.trim() || "";
      const subject = `Rivexta Career Application (${role}): ${name || "Applicant"}`;

      return {
        email,
        missingRequired: !name || !phone || !email || !city || !pitch,
        subject,
        plainBody: [
          `Position Applied For: ${role}`,
          `Full Name: ${name}`,
          `Mobile / WhatsApp: ${phone}`,
          `Email: ${email}`,
          `City / Location: ${city}`,
          `Experience: ${experience}`,
          `Resume / LinkedIn: ${resumeLink || "Not provided"}`,
          "",
          "Why they want to join Rivexta:",
          pitch,
        ].join("\n"),
        fields: {
          _subject: subject,
          _template: "table",
          _captcha: "false",
          Form_Type: "Career Application",
          Position_Applied_For: role,
          Full_Name: name,
          Mobile_WhatsApp: phone,
          Email: email,
          City: city,
          Experience: experience,
          Resume_Link: resumeLink || "Not provided",
          Message: pitch,
        },
      };
    },
  });
})();
