/**
 * Yoga da Liberdade — Interações leves em JavaScript puro (vanilla JS)
 * 1. Menu móvel acessível (teclado, Escape e fecho ao selecionar ligação)
 * 2. Fallback elegante para slots fotográficos antes do carregamento das fotos reais
 * 3. Preparador Rápido de Marcação por WhatsApp + ligação direta nos serviços
 */

const WHATSAPP_NUMBER = "351916717381";

function initMobileMenu() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("menu-movel");
  if (!toggleBtn || !mobileMenu) return;

  const closeMenu = () => {
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "Abrir menu de navegação");
    mobileMenu.hidden = true;
  };

  const openMenu = () => {
    toggleBtn.setAttribute("aria-expanded", "true");
    toggleBtn.setAttribute("aria-label", "Fechar menu de navegação");
    mobileMenu.hidden = false;
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

function initImageFallbacks() {
  const containers = document.querySelectorAll("[data-fallback-container]");
  containers.forEach((container) => {
    const img = container.querySelector("[data-fallback-img]");
    if (!(img instanceof HTMLImageElement)) return;

    const activateFallback = () => {
      img.hidden = true;
      container.classList.add("is-fallback");
    };

    const showRealImage = () => {
      img.hidden = false;
      container.classList.remove("is-fallback");
    };

    img.addEventListener("error", activateFallback);
    img.addEventListener("load", () => {
      if (img.naturalWidth === 0) {
        activateFallback();
      } else {
        showRealImage();
      }
    });

    if (img.complete) {
      if (img.naturalWidth === 0) {
        activateFallback();
      } else {
        showRealImage();
      }
    }
  });
}

function initWhatsAppPlanner() {
  const form = document.getElementById("form-whatsapp");
  const previewEl = document.getElementById("whatsapp-preview");
  const submitLink = document.getElementById("whatsapp-submit-link");
  const daySelect = document.getElementById("dia-preferido");
  const nameInput = document.getElementById("nome-visitante");
  const nameErrorEl = document.getElementById("erro-nome");

  if (
    !(form instanceof HTMLFormElement) ||
    !previewEl ||
    !(submitLink instanceof HTMLAnchorElement) ||
    !(daySelect instanceof HTMLSelectElement) ||
    !(nameInput instanceof HTMLInputElement) ||
    !nameErrorEl
  ) {
    return;
  }

  const validateName = () => {
    const value = nameInput.value.trim();
    if (value.length > 0 && value.length < 2) {
      nameInput.setAttribute("aria-invalid", "true");
      nameErrorEl.textContent = "Introduza pelo menos 2 caracteres ou deixe o campo em branco.";
      nameErrorEl.hidden = false;
      return false;
    }

    nameInput.removeAttribute("aria-invalid");
    nameErrorEl.textContent = "";
    nameErrorEl.hidden = true;
    return true;
  };

  const updateWhatsAppMessage = () => {
    const serviceChecked = form.querySelector('input[name="servico"]:checked');
    const periodChecked = form.querySelector('input[name="periodo"]:checked');

    const service = serviceChecked instanceof HTMLInputElement ? serviceChecked.value : "Hatha Yoga";
    const period = periodChecked instanceof HTMLInputElement ? periodChecked.value : "Manhã (08h15 às 12h30)";
    const day = daySelect.value || "Sem preferência de dia";
    const visitorName = nameInput.value.trim();

    const greeting = visitorName ? `Olá! Chamo-me ${visitorName}. ` : "Olá! ";
    const dayFragment =
      day === "Sem preferência de dia"
        ? "sem preferência de dia"
        : `para ${day}`;

    const message = `${greeting}Gostaria de saber disponibilidade para ${service} no período da ${period}, ${dayFragment}, no estúdio Yoga da Liberdade.`;

    previewEl.textContent = message;
    submitLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  form.addEventListener("change", () => {
    validateName();
    updateWhatsAppMessage();
  });

  nameInput.addEventListener("input", () => {
    validateName();
    updateWhatsAppMessage();
  });

  submitLink.addEventListener("click", (event) => {
    if (!validateName()) {
      event.preventDefault();
      nameInput.focus();
    }
  });

  // Botões na lista de serviços pre-selecionam a aula/terapia no preparador
  document.querySelectorAll("[data-select-service]").forEach((button) => {
    button.addEventListener("click", () => {
      const targetService = button.getAttribute("data-select-service");
      if (!targetService) return;

      const matchingRadio = Array.from(
        form.querySelectorAll('input[name="servico"]')
      ).find(
        (input) =>
          input instanceof HTMLInputElement && input.value === targetService
      );

      if (matchingRadio instanceof HTMLInputElement) {
        matchingRadio.checked = true;
        updateWhatsAppMessage();
      }

      const plannerSection = document.getElementById("marcar-sessao");
      if (plannerSection) {
        plannerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  updateWhatsAppMessage();
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initImageFallbacks();
  initWhatsAppPlanner();
});
