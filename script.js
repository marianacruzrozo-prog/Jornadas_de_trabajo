/* =========================================================
   JORNADAS DE TRABAJO EN COLOMBIA — INTERACTIVIDAD
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 0. Barra de progreso de lectura ---------- */
  const progressBar = document.getElementById('progressBar');
  function updateProgress() {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressBar.style.width = scrolled + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- 1. Nav: fondo al scroll + menú móvil ---------- */
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav__links');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- 2. Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- 3. Hero: contador de estadísticas ---------- */
  const statNums = document.querySelectorAll('.hero__stat-num');
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  statNums.forEach(el => animateCount(el));

  /* ---------- 4. Hero: reloj/dial 48→42 ---------- */
  const heroDialProgress = document.getElementById('heroDialProgress');
  const dialTicks = document.getElementById('dialTicks');
  const CIRC = 2 * Math.PI * 132; // ~829.4

  // 42 de 48 horas máximas históricas -> proporción de "reducción completada"
  const HOURS_MAX = 48, HOURS_MIN = 42;
  const progressFraction = (HOURS_MAX - HOURS_MIN) / HOURS_MAX; // fracción recorrida del "camino"
  // Usamos el dial para representar la meta 2026 ya alcanzada visualmente al 100% de su propio recorrido
  const targetOffset = CIRC * (1 - 0.875); // deja ~87.5% del anillo pintado (42/48)

  // Marcas del dial para cada etapa (48,47,46,44,42) distribuidas en el círculo
  const stages = [
    { hours: 48, angle: -90 },
    { hours: 47, angle: -18 },
    { hours: 46, angle: 54 },
    { hours: 44, angle: 126 },
    { hours: 42, angle: 198 }
  ];
  stages.forEach(s => {
    const rad = (s.angle * Math.PI) / 180;
    const r1 = 118, r2 = 132 + 14;
    const x1 = 160 + r1 * Math.cos(rad), y1 = 160 + r1 * Math.sin(rad);
    const x2 = 160 + r2 * Math.cos(rad), y2 = 160 + r2 * Math.sin(rad);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('class', s.hours === 42 ? 'dial-tick dial-tick--active' : 'dial-tick');
    dialTicks.appendChild(line);
  });

  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        heroDialProgress.style.strokeDashoffset = targetOffset;
        heroObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });
  heroObserver.observe(document.getElementById('heroDial'));

  /* ---------- 5. Línea de tiempo: relleno progresivo ---------- */
  const timelineTrack = document.getElementById('timelineTrack');
  const timelineFill = document.getElementById('timelineFill');
  if (timelineTrack) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          timelineFill.style.height = '100%';
          timelineObserver.disconnect();
        }
      });
    }, { threshold: 0.1 });
    timelineObserver.observe(timelineTrack);
  }

  /* ---------- 5b. Video explicativo (click-to-play) ---------- */
  const videoEmbed = document.getElementById('videoEmbed');
  if (videoEmbed) {
    function playVideo() {
      const id = videoEmbed.dataset.videoId;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = 'Explicación rápida de la jornada laboral';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      videoEmbed.appendChild(iframe);
      videoEmbed.classList.add('is-playing');
    }
    videoEmbed.addEventListener('click', playVideo);
    videoEmbed.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playVideo();
      }
    });
  }

  /* ---------- 6. Calculadora dinámica ---------- */
  const salaryInput = document.getElementById('salaryInput');
  const valueSem1 = document.getElementById('valueSem1');
  const valueSem2 = document.getElementById('valueSem2');
  const valueDiff = document.getElementById('valueDiff');
  const chips = document.querySelectorAll('.chip');

  const SMLMV_2026 = 1750905;
  const HORAS_MES_SEM1 = 220; // 44h/semana -> 44/6*30
  const HORAS_MES_SEM2 = 210; // 42h/semana -> 42/6*30

  function formatCOP(value) {
    return '$ ' + Math.round(value).toLocaleString('es-CO');
  }

  function parseSalary(raw) {
    const digits = raw.replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function updateCalculator(rawValue) {
    const salary = parseSalary(rawValue);
    if (!salary) {
      valueSem1.textContent = '$ 0';
      valueSem2.textContent = '$ 0';
      valueDiff.textContent = '$ 0';
      return;
    }
    const v1 = salary / HORAS_MES_SEM1;
    const v2 = salary / HORAS_MES_SEM2;
    valueSem1.textContent = formatCOP(v1);
    valueSem2.textContent = formatCOP(v2);
    valueDiff.textContent = formatCOP(v2 - v1);
  }

  salaryInput.addEventListener('input', (e) => {
    const digits = parseSalary(e.target.value);
    e.target.value = digits ? digits.toLocaleString('es-CO') : '';
    chips.forEach(c => c.classList.remove('is-active'));
    updateCalculator(e.target.value);
  });

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const val = chip.dataset.salary;
      salaryInput.value = parseInt(val, 10).toLocaleString('es-CO');
      updateCalculator(salaryInput.value);
    });
  });

  // Valor inicial de ejemplo: 1 SMLMV 2026
  salaryInput.value = SMLMV_2026.toLocaleString('es-CO');
  chips[0] && chips[0].classList.add('is-active');
  updateCalculator(salaryInput.value);

  /* ---------- 7. Flip cards (tipos de jornada) ---------- */
  const flipCards = document.querySelectorAll('.flip-card');
  flipCards.forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('is-flipped');
      }
    });
  });

  /* ---------- 8. Quiz gamificado ---------- */
  const QUESTIONS = [
    {
      q: '¿En qué consiste una jornada laboral en Colombia?',
      options: [
        'El tiempo durante el cual el trabajador está a disposición del empleador',
        'El tiempo que el trabajador pasa dentro de la empresa, incluidos los descansos',
        'El número de días que trabaja al mes una persona'
      ],
      correct: 0
    },
    {
      q: '¿Cuál es la ley que redujo la jornada laboral en Colombia?',
      options: ['Ley 789 de 2002', 'Ley 2101 de 2021', 'Ley 1098 de 2006'],
      correct: 1
    },
    {
      q: '¿Qué artículo del Código Sustantivo del Trabajo fue modificado para reducir la jornada?',
      options: ['Artículo 179', 'Artículo 166', 'Artículo 161'],
      correct: 2
    },
    {
      q: '¿Desde cuándo aplica la reducción gradual de la jornada?',
      options: ['Desde el 15 de julio de 2023', 'Desde el 1 de enero de 2021', 'Desde el 15 de julio de 2026'],
      correct: 0
    },
    {
      q: '¿Cuántas horas al mes se trabajan con una jornada de 42 horas semanales?',
      options: ['240 horas', '220 horas', '210 horas'],
      correct: 2
    },
    {
      q: '¿Cuál es la jornada máxima legal vigente desde el 15 de julio de 2026?',
      options: ['44 horas semanales', '42 horas semanales', '46 horas semanales'],
      correct: 1
    },
    {
      q: '¿Cómo se calcula el valor de la hora ordinaria de trabajo?',
      options: [
        'Salario mensual dividido entre las horas trabajadas al mes',
        'Salario mensual multiplicado por las horas semanales',
        'Salario mensual dividido entre 30 días'
      ],
      correct: 0
    },
    {
      q: '¿Qué son los turnos sucesivos?',
      options: [
        'Turnos de máximo 6 horas diarias y 36 semanales, sin generar horas extra ni recargos',
        'Turnos que pueden llegar hasta 56 horas semanales',
        'Turnos exclusivos para menores de edad'
      ],
      correct: 0
    },
    {
      q: '¿Qué caracteriza a los turnos no sucesivos (Art. 165 CST)?',
      options: [
        'Prohíben cualquier ampliación de la jornada diaria',
        'Permiten ampliar la jornada si el promedio en 3 semanas no supera el máximo legal',
        'Aplican solo a los cargos de dirección y confianza'
      ],
      correct: 1
    },
    {
      q: '¿Qué es la jornada sin solución de continuidad (Art. 166 CST)?',
      options: [
        'Una jornada para labores que deben funcionar los 7 días de la semana, máximo 56 horas',
        'Una jornada exclusiva para aprendices SENA',
        'Una jornada que solo puede usarse los fines de semana'
      ],
      correct: 0
    },
    {
      q: '¿En qué consiste la jornada flexible?',
      options: [
        'Distribuir las horas semanales en 4, 5 o 6 días, con jornadas diarias de 4 a 9 horas',
        'Trabajar el mismo número de horas todos los días sin excepción',
        'Una jornada que solo aplica a trabajo nocturno'
      ],
      correct: 0
    },
    {
      q: '¿Cuál es la jornada máxima para un adolescente de 15 a 17 años en Colombia?',
      options: ['8 horas diarias / 40 horas semanales', '6 horas diarias / 30 horas semanales', 'Sin límite, según el empleador'],
      correct: 1
    },
    {
      q: '¿Cómo se rige la jornada de un aprendiz SENA en etapa práctica?',
      options: [
        'Se sujeta a la jornada de la empresa, sin exceder 8 horas diarias',
        'Siempre debe ser de 48 horas semanales',
        'No tiene ningún límite legal'
      ],
      correct: 0
    }
  ];

  const quizIntro = document.getElementById('quizIntro');
  const quizPlayer = document.getElementById('quizPlayer');
  const quizResult = document.getElementById('quizResult');
  const quizStart = document.getElementById('quizStart');
  const quizRetry = document.getElementById('quizRetry');
  const qText = document.getElementById('qText');
  const qOptions = document.getElementById('qOptions');
  const qFeedback = document.getElementById('qFeedback');
  const quizNext = document.getElementById('quizNext');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizProgressLabel = document.getElementById('quizProgressLabel');
  const quizScoreLive = document.getElementById('quizScoreLive');
  const resultDialProgress = document.getElementById('resultDialProgress');
  const resultScoreText = document.getElementById('resultScoreText');
  const resultTitle = document.getElementById('resultTitle');
  const resultMsg = document.getElementById('resultMsg');

  let currentQ = 0;
  let score = 0;
  let answered = false;

  function startQuiz() {
    currentQ = 0; score = 0; answered = false;
    quizIntro.hidden = true;
    quizResult.hidden = true;
    quizPlayer.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    answered = false;
    const item = QUESTIONS[currentQ];
    qText.textContent = item.q;
    qOptions.innerHTML = '';
    qFeedback.textContent = '';
    qFeedback.className = 'quiz__feedback';
    quizNext.hidden = true;

    const letters = ['A', 'B', 'C'];
    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz__option';
      btn.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${opt}</span>`;
      btn.addEventListener('click', () => selectAnswer(i, btn));
      qOptions.appendChild(btn);
    });

    quizProgressFill.style.width = ((currentQ) / QUESTIONS.length * 100) + '%';
    quizProgressLabel.textContent = `Pregunta ${currentQ + 1} de ${QUESTIONS.length}`;
    quizScoreLive.textContent = `Puntos: ${score}`;
  }

  function selectAnswer(i, btn) {
    if (answered) return;
    answered = true;
    const item = QUESTIONS[currentQ];
    const allBtns = qOptions.querySelectorAll('.quiz__option');
    allBtns.forEach(b => b.setAttribute('disabled', 'true'));

    if (i === item.correct) {
      btn.classList.add('correct');
      score++;
      qFeedback.textContent = '¡Correcto! ' + '+1 punto.';
      qFeedback.classList.add('ok');
    } else {
      btn.classList.add('wrong');
      allBtns[item.correct].classList.add('correct');
      qFeedback.textContent = 'No es correcto. La respuesta correcta está resaltada arriba.';
      qFeedback.classList.add('bad');
    }
    quizScoreLive.textContent = `Puntos: ${score}`;
    quizNext.hidden = false;
    quizNext.textContent = currentQ === QUESTIONS.length - 1 ? 'Ver resultados' : 'Siguiente pregunta';
  }

  quizNext.addEventListener('click', () => {
    currentQ++;
    if (currentQ >= QUESTIONS.length) {
      showResults();
    } else {
      renderQuestion();
    }
  });

  function showResults() {
    quizPlayer.hidden = true;
    quizResult.hidden = false;
    quizProgressFill.style.width = '100%';

    const total = QUESTIONS.length;
    resultScoreText.textContent = `${score}/${total}`;
    const fraction = score / total;
    const circ = 427; // 2*PI*68
    resultDialProgress.style.strokeDashoffset = circ * (1 - fraction);

    if (fraction >= 0.85) {
      resultTitle.textContent = '¡Dominas el tema!';
      resultMsg.textContent = 'Excelente resultado. Conoces con solidez la normativa sobre jornadas laborales en Colombia.';
    } else if (fraction >= 0.6) {
      resultTitle.textContent = '¡Buen trabajo!';
      resultMsg.textContent = 'Vas por buen camino. Repasa la línea de tiempo y las tarjetas de modalidades para afianzar los detalles que fallaron.';
    } else {
      resultTitle.textContent = 'Sigue repasando';
      resultMsg.textContent = 'Vuelve a recorrer la sección informativa, la línea de tiempo y las modalidades de jornada, y vuelve a intentarlo.';
    }
  }

  quizStart.addEventListener('click', startQuiz);
  quizRetry.addEventListener('click', startQuiz);

});
