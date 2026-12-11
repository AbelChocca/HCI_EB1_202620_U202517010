document.addEventListener("DOMContentLoaded", () => {
  // --- DATOS INICIALES ---
  const specialties = [
    "Mecánica Automotriz",
    "Electricidad Industrial",
    "Carpintería y Corte",
    "Costura Pesada",
    "Soldadura TIG/MIG",
    "Electrónica y Bancos"
  ];

  // Generar 24 espacios (TA-001 a TA-024)
  const spaces = Array.from({ length: 24 }, (_, idx) => {
    const num = String(idx + 1).padStart(3, "0");
    return {
      code: `TA-${num}`,
      specialty: specialties[idx % specialties.length]
    };
  });

  // Base de datos simulada de actividades
  const allActivities = [
    {
      id: 1,
      category: "Mecánica",
      title: "Rectificado y ajuste de engranajes dañados",
      description: "Taller práctico para diagnosticar desgaste dental en piñones y reconstrucción mecánica.",
      schedule: "Lunes y Miércoles • 09:00",
      tag: "pieza"
    },
    {
      id: 2,
      category: "Electricidad",
      title: "Diagnóstico de cortocircuitos en tableros trifásicos",
      description: "Uso de pinza amperimétrica y termografía básica para detectar fallas de aislamiento.",
      schedule: "Martes • 14:00",
      tag: "electrico"
    },
    {
      id: 3,
      category: "Carpintería",
      title: "Ensambles estructurales en madera dura sin tornillería",
      description: "Técnicas de caja y espiga con fresadora de banco y calibración de escuadras.",
      schedule: "Miércoles • 16:00",
      tag: "madera"
    },
    {
      id: 4,
      category: "Costura",
      title: "Calibración de tensión en máquinas recta y remalladora",
      description: "Solución a rotura de hilo, salto de puntada y ajuste de arrastre en telas gruesas.",
      schedule: "Jueves • 10:00",
      tag: "costura"
    },
    {
      id: 5,
      category: "Metalmecánica",
      title: "Soldadura de reparación en carcasas de aluminio fracturadas",
      description: "Preparación de bisel, limpieza química y aporte TIG para piezas rotas.",
      schedule: "Viernes • 11:00",
      tag: "pieza"
    },
    {
      id: 6,
      category: "Mecánica",
      title: "Extracción de pernos barridos y reconstrucción de roscas",
      description: "Aplicación de insertos helicoidales y machuelos en bloques metálicos dañados.",
      schedule: "Sábado • 09:30",
      tag: "pieza"
    },
    {
      id: 7,
      category: "Electrónica",
      title: "Reemplazo de componentes SMD y pistas quemadas",
      description: "Microsoldadura con estación de aire caliente para tarjetas de control industrial.",
      schedule: "Lunes • 17:00",
      tag: "electrico"
    },
    {
      id: 8,
      category: "Carpintería",
      title: "Mantenimiento y afilado de discos de sierra y formones",
      description: "Recuperación de filo y balanceo de herramientas de corte manual y estacionario.",
      schedule: "Jueves • 15:00",
      tag: "madera"
    },
    {
      id: 9,
      category: "Costura",
      title: "Patronaje y refuerzo de indumentaria técnica de trabajo",
      description: "Diseño de costuras de seguridad y selección de hilos de alta resistencia.",
      schedule: "Viernes • 15:30",
      tag: "costura"
    }
  ];

  // Estado de la aplicación
  let reservationsHistory = [];
  let selectedSpaceCode = "TA-007";
  let filteredActivities = [...allActivities];
  let currentPage = 1;
  const itemsPerPage = 4;
  let aiAnalysisUsed = false;

  // --- REFERENCIAS DOM ---
  const navButtons = document.querySelectorAll(".nav-btn, .brand-title");
  const views = document.querySelectorAll(".view-section");
  const btnGoEspacios = document.getElementById("btn-go-espacios");

  // Espacios & Modal Registro
  const spacesGrid = document.getElementById("spaces-grid");
  const modalSpace = document.getElementById("modal-space-register");
  const modalSpaceCode = document.getElementById("modal-space-code");
  const btnCloseSpaceModal = document.getElementById("btn-close-space-modal");
  const spaceRegisterForm = document.getElementById("space-register-form");
  const regDateSelect = document.getElementById("reg-date");

  // Actividades & Modal Imagen
  const activitySearchInput = document.getElementById("activity-search-input");
  const btnSearchText = document.getElementById("btn-search-text");
  const btnOpenImageModal = document.getElementById("btn-open-image-modal");
  const activitiesResults = document.getElementById("activities-results");
  const activitiesPagination = document.getElementById("activities-pagination");
  const aiFilterBadge = document.getElementById("ai-filter-badge");
  const btnClearAiFilter = document.getElementById("btn-clear-ai-filter");

  const modalImage = document.getElementById("modal-image-analysis");
  const btnCloseImageModal = document.getElementById("btn-close-image-modal");
  const damageImageInput = document.getElementById("damage-image-input");
  const uploadFilename = document.getElementById("upload-filename");
  const analysisStatusBox = document.getElementById("analysis-status-box");
  const analysisLoader = document.getElementById("analysis-loader");
  const analysisResult = document.getElementById("analysis-result");
  const analysisDiagnosisText = document.getElementById("analysis-diagnosis-text");
  const btnSearchByAnalysis = document.getElementById("btn-search-by-analysis");

  // Historial & Toast
  const historyContainer = document.getElementById("history-container");
  const toastFeedback = document.getElementById("toast-feedback");
  const toastTitle = document.getElementById("toast-title");
  const toastMessage = document.getElementById("toast-message");

  // --- NAVEGACIÓN ENTRE PESTAÑAS ---
  function switchTab(tabName) {
    views.forEach((view) => {
      view.classList.toggle("active", view.id === `view-${tabName}`);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    if (tabName === "espacios") renderSpacesGrid();
    if (tabName === "actividades") renderActivities();
    if (tabName === "historial") renderHistory();
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab(btn.dataset.tab);
    });
  });

  btnGoEspacios.addEventListener("click", () => switchTab("espacios"));

  // --- GENERAR FECHAS DE LA SEMANA EMPEZANDO EN LUNES ---
  function populateWeekDatesFromMonday() {
    const daysNames = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Domingo, 1 = Lunes...
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;

    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    regDateSelect.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      const dateObj = new Date(monday);
      dateObj.setDate(monday.getDate() + i);
      const dayNum = String(dateObj.getDate()).padStart(2, "0");
      const monthNum = String(dateObj.getMonth() + 1).padStart(2, "0");
      const label = `${daysNames[i]} ${dayNum}/${monthNum}`;

      const option = document.createElement("option");
      option.value = label;
      option.textContent = label;
      regDateSelect.appendChild(option);
    }
  }

  // --- RENDERIZAR LOS 24 ESPACIOS ---
  function renderSpacesGrid() {
    spacesGrid.innerHTML = "";
    spaces.forEach((space) => {
      const count = reservationsHistory.filter((r) => r.spaceCode === space.code).length;
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `space-tile ${count > 0 ? "has-bookings" : ""}`;
      tile.innerHTML = `
        <div>
          <div class="space-code">${space.code}</div>
          <div class="space-specialty">${space.specialty}</div>
        </div>
        <div class="space-status">
          ${count > 0 ? `${count} reserva(s) activa(s)` : "Disponible"}
        </div>
      `;
      tile.addEventListener("click", () => openSpaceModal(space.code));
      spacesGrid.appendChild(tile);
    });
  }

  // --- MODAL DE REGISTRO DE ESPACIO ---
  function openSpaceModal(code) {
    selectedSpaceCode = code;
    modalSpaceCode.textContent = code;
    populateWeekDatesFromMonday();
    modalSpace.classList.remove("hidden");
  }

  function closeSpaceModal() {
    modalSpace.classList.add("hidden");
    spaceRegisterForm.reset();
  }

  btnCloseSpaceModal.addEventListener("click", closeSpaceModal);
  modalSpace.addEventListener("click", (e) => {
    if (e.target === modalSpace) closeSpaceModal();
  });

  spaceRegisterForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const record = {
      id: Date.now(),
      spaceCode: selectedSpaceCode,
      time: document.getElementById("reg-time").value,
      date: document.getElementById("reg-date").value,
      tools: document.getElementById("reg-tools").value.trim(),
      fullName: document.getElementById("reg-fullname").value.trim(),
      age: document.getElementById("reg-age").value,
      role: document.getElementById("reg-role").value
    };

    reservationsHistory.unshift(record);
    closeSpaceModal();
    renderSpacesGrid();

    showToast(
      `Espacio ${record.spaceCode} registrado`,
      `${record.date} (${record.time}) • ${record.fullName}`
    );
  });

  // --- FEEDBACK TOAST ABAJO A LA DERECHA ---
  let toastTimeout;
  function showToast(title, message) {
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    toastFeedback.classList.remove("hidden");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastFeedback.classList.add("hidden");
    }, 4200);
  }

  // --- ACTIVIDADES Y PAGINACIÓN ---
  function renderActivities() {
    const start = (currentPage - 1) * itemsPerPage;
    const paginated = filteredActivities.slice(start, start + itemsPerPage);

    aiFilterBadge.classList.toggle("hidden", !aiAnalysisUsed);

    if (paginated.length === 0) {
      activitiesResults.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          No se encontraron actividades para tu búsqueda. Intenta con otros términos.
        </div>
      `;
      activitiesPagination.innerHTML = "";
      return;
    }

    activitiesResults.innerHTML = paginated
      .map(
        (act) => `
        <article class="activity-card">
          <div>
            <div class="activity-category">${act.category}</div>
            <h3>${act.title}</h3>
            <p>${act.description}</p>
          </div>
          <div class="activity-meta">
            <span>${act.schedule}</span>
            <strong>Cupos abiertos</strong>
          </div>
        </article>
      `
      )
      .join("");

    renderPagination();
  }

  function renderPagination() {
    const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
    if (totalPages <= 1) {
      activitiesPagination.innerHTML = "";
      return;
    }

    let buttonsHtml = `
      <button class="page-btn" ${currentPage === 1 ? "disabled" : ""} data-page="${currentPage - 1}">
        Anterior
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      buttonsHtml += `
        <button class="page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">
          ${i}
        </button>
      `;
    }

    buttonsHtml += `
      <button class="page-btn" ${currentPage === totalPages ? "disabled" : ""} data-page="${currentPage + 1}">
        Siguiente
      </button>
    `;

    activitiesPagination.innerHTML = buttonsHtml;

    activitiesPagination.querySelectorAll(".page-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetPage = Number(btn.dataset.page);
        if (targetPage >= 1 && targetPage <= totalPages) {
          currentPage = targetPage;
          renderActivities();
        }
      });
    });
  }

  function filterByText() {
    const query = activitySearchInput.value.toLowerCase().trim();
    aiAnalysisUsed = false;
    currentPage = 1;

    if (!query) {
      filteredActivities = [...allActivities];
    } else {
      filteredActivities = allActivities.filter(
        (act) =>
          act.title.toLowerCase().includes(query) ||
          act.description.toLowerCase().includes(query) ||
          act.category.toLowerCase().includes(query)
      );
    }
    renderActivities();
  }

  btnSearchText.addEventListener("click", filterByText);
  activitySearchInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") filterByText();
  });

  btnClearAiFilter.addEventListener("click", () => {
    aiAnalysisUsed = false;
    activitySearchInput.value = "";
    filteredActivities = [...allActivities];
    currentPage = 1;
    renderActivities();
  });

  // --- MODAL ANÁLISIS SIMULADO DE PIEZA DAÑADA ---
  btnOpenImageModal.addEventListener("click", () => {
    modalImage.classList.remove("hidden");
  });

  function closeImageModal() {
    modalImage.classList.add("hidden");
    damageImageInput.value = "";
    uploadFilename.textContent = "Seleccionar fotografía de pieza dañada";
    analysisStatusBox.classList.add("hidden");
    analysisLoader.classList.remove("hidden");
    analysisResult.classList.add("hidden");
    btnSearchByAnalysis.disabled = true;
  }

  btnCloseImageModal.addEventListener("click", closeImageModal);
  modalImage.addEventListener("click", (e) => {
    if (e.target === modalImage) closeImageModal();
  });

  damageImageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    uploadFilename.textContent = `Archivo adjunto: ${file.name}`;
    analysisStatusBox.classList.remove("hidden");
    analysisLoader.classList.remove("hidden");
    analysisResult.classList.add("hidden");
    btnSearchByAnalysis.disabled = true;

    // Simulación de análisis técnico de pieza dañada
    setTimeout(() => {
      analysisLoader.classList.add("hidden");
      analysisResult.classList.remove("hidden");
      analysisDiagnosisText.textContent =
        "Se detecta desgaste mecánico y fisura superficial en componente metálico/roscado. Se recomiendan talleres de rectificado, soldadura TIG y recuperación de roscas.";
      btnSearchByAnalysis.disabled = false;
    }, 1200);
  });

  btnSearchByAnalysis.addEventListener("click", () => {
    filteredActivities = allActivities.filter((act) => act.tag === "pieza");
    aiAnalysisUsed = true;
    currentPage = 1;
    closeImageModal();
    renderActivities();
  });

  // --- HISTORIAL ---
  function renderHistory() {
    if (reservationsHistory.length === 0) {
      historyContainer.innerHTML = `
        <div class="empty-state">
          Aún no tienes espacios registrados. Ve a la pestaña <strong>Espacios</strong> y selecciona una estación de trabajo.
        </div>
      `;
      return;
    }

    historyContainer.innerHTML = reservationsHistory
      .map(
        (item) => `
        <div class="history-card">
          <div class="history-main">
            <h4>Estación ${item.spaceCode} — ${item.fullName} (${item.age} años)</h4>
            <p><strong>Cargo:</strong> ${item.role} • <strong>Herramientas:</strong> ${item.tools}</p>
          </div>
          <div class="history-badge">
            ${item.date} | ${item.time}
          </div>
        </div>
      `
      )
      .join("");
  }

  // Inicialización
  renderSpacesGrid();
  renderActivities();
});