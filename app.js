/* ==========================================================================
   Sultan's Feast - Redesigned Storytelling Interactivity Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Custom Cursor
  initCustomCursor();

  // Initialize Preloader & Delayed Intro Sequence
  initPreloaderAndIntro();

  // Initialize Canvas Gold Dust Particles
  initGoldParticles();

  // Initialize Intersection Observers (Scroll Reveal)
  initScrollReveal();

  // Initialize Header Scroll Effect
  initHeaderScroll();

  // Initialize Menu Modals (Signature Items)
  initSignatureDetails();

  // Initialize Reservations Form
  initReservations();
});

/* ==========================================================================
   Custom Cursor Logic
   ========================================================================== */
function initCustomCursor() {
  const cursor = document.createElement('div');
  const dot = document.createElement('div');
  cursor.classList.add('custom-cursor');
  dot.classList.add('custom-cursor-dot');
  document.body.appendChild(cursor);
  document.body.appendChild(dot);

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let dotX = 0, dotY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    dotX += (mouseX - dotX) * 0.3;
    dotY += (mouseY - dotY) * 0.3;
    dot.style.left = `${dotX}px`;
    dot.style.top = `${dotY}px`;

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Add hover effect to interactive items
  const interactives = document.querySelectorAll('a, button, select, input, textarea, .scroll-indicator');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '38px';
      cursor.style.height = '38px';
      cursor.style.backgroundColor = 'rgba(197, 168, 128, 0.08)';
      cursor.style.borderColor = '#eadab9';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '20px';
      cursor.style.height = '20px';
      cursor.style.backgroundColor = 'transparent';
      cursor.style.borderColor = '#c5a880';
    });
  });
}

/* ==========================================================================
   Preloader & Delayed Scroll-Scrubbing Intro Sequence
   ========================================================================== */
function initPreloaderAndIntro() {
  const preloader = document.getElementById('preloader');
  const preloaderProgress = document.querySelector('.preloader-progress');
  const canvas = document.getElementById('hero-canvas');
  const heroScroll = document.getElementById('home');
  const heroOverlay = document.getElementById('hero-overlay');
  const header = document.querySelector('header');

  if (!canvas || !heroScroll || !heroOverlay || !header) {
    console.error("Missing required elements for scroll-scrubbing hero sequence.");
    return;
  }

  const ctx = canvas.getContext('2d');
  const isMobileViewport = () => window.innerWidth <= 768;
  const activeIsMobile = isMobileViewport();
  
  const totalFrames = activeIsMobile ? 237 : 278;
  const imageFolder = activeIsMobile ? 'hero section/logo/hero section mobile' : 'hero section';
  const imageExtension = activeIsMobile ? 'jpg' : 'png';
  const images = [];
  let loadedCount = 0;
  let targetFrameIndex = 0;
  let currentFrameIndex = 0;
  let renderedFrameIndex = -1;
  let isLooping = false;

  // Resize canvas covering viewport width/height
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    
    // Immediately redraw current frame on resize
    drawFrame(renderedFrameIndex >= 0 ? renderedFrameIndex : 0);
  }

  window.addEventListener('resize', () => {
    if (isMobileViewport() !== activeIsMobile) {
      window.location.reload();
    } else {
      resizeCanvas();
    }
  });

  // Math cover function for Canvas images
  function drawImageProp(ctx, img, x, y, w, h, offsetX, offsetY) {
    if (arguments.length < 2) { return; }
    if (typeof x === 'undefined') { x = 0; }
    if (typeof y === 'undefined') { y = 0; }
    if (typeof w === 'undefined') { w = ctx.canvas.width; }
    if (typeof h === 'undefined') { h = ctx.canvas.height; }
    if (typeof offsetX === 'undefined') { offsetX = 0.5; }
    if (typeof offsetY === 'undefined') { offsetY = 0.5; }

    var iw = img.width,
        ih = img.height,
        r = Math.min(w / iw, h / ih),
        nw = iw * r,
        nh = ih * r,
        cx, cy, cw, ch, ar = 1;

    if (nw < w) { ar = w / nw; }                             
    if (Math.abs(nh - h) < 0.000000000000000000001 && nh < h) { ar = h / nh; }
    nw *= ar;
    nh *= ar;

    cw = iw / (nw / w);
    ch = ih / (nh / h);

    cx = (iw - cw) * offsetX;
    cy = (ih - ch) * offsetY;

    if (cx < 0) { cx = 0; }
    if (cy < 0) { cy = 0; }
    if (cw > iw) { cw = iw; }
    if (ch > ih) { ch = ih; }

    ctx.drawImage(img, cx, cy, cw, ch,  x, y, w, h);
  }

  function drawFrame(index) {
    const img = images[index];
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const offsetY = activeIsMobile ? 0.85 : 0.5;
      drawImageProp(ctx, img, 0, 0, canvas.width, canvas.height, 0.5, offsetY);
    }
  }

  let preloadCompleted = false;

  // Global safety fallback: force loading completion after 12 seconds
  const loadSafetyTimeout = setTimeout(() => {
    console.warn("Preloader safety timeout triggered. Forcing court entry.");
    onPreloadComplete();
  }, 12000);

  // Preload all frames in sequence based on viewport type
  function startPreloading() {
    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(3, '0');
      
      // 1. Push to array to guarantee chronological order and synchronous index placement
      images.push(img);
      
      // 2. Set handlers before triggering loading
      img.onload = () => {
        loadedCount++;
        const progressPercent = Math.floor((loadedCount / totalFrames) * 100);
        if (preloaderProgress) {
          preloaderProgress.style.left = `${progressPercent - 100}%`;
        }
        if (loadedCount === totalFrames) {
          onPreloadComplete();
        }
      };
      
      img.onerror = () => {
        loadedCount++;
        console.error(`Failed to load ${imageFolder}/ezgif-frame-${frameNum}.${imageExtension}`);
        if (loadedCount === totalFrames) {
          onPreloadComplete();
        }
      };
      
      // 3. Set src to start downloading
      img.src = `${imageFolder}/ezgif-frame-${frameNum}.${imageExtension}`;
    }
  }

  function onPreloadComplete() {
    if (preloadCompleted) return;
    preloadCompleted = true;
    clearTimeout(loadSafetyTimeout);

    // Force GPU decoding by drawing all loaded frames onto a 1x1 offscreen canvas
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 1;
    tempCanvas.height = 1;
    const tempCtx = tempCanvas.getContext('2d');
    
    for (let i = 0; i < totalFrames; i++) {
      const img = images[i];
      // Only draw if the image exists and is successfully loaded (naturalWidth > 0)
      if (img && img.naturalWidth > 0) {
        try {
          tempCtx.drawImage(img, 0, 0, 1, 1);
        } catch (e) {
          console.warn(`GPU pre-decode failed for frame index ${i}:`, e);
        }
      }
    }

    // Fade out preloader
    setTimeout(() => {
      if (preloader) preloader.classList.add('fade-out');
      
      // Setup canvas resolution and sizes
      resizeCanvas();
      
      // Bind scroll scrubbing listener and start the frame loop
      window.addEventListener('scroll', handleScroll);
      handleScroll();
      requestAnimationFrame(renderLoop);
    }, 600);
  }

  function handleScroll() {
    const rect = heroScroll.getBoundingClientRect();
    const scrollRange = rect.height - window.innerHeight;
    const scrolled = -rect.top;
    
    let progress = scrolled / scrollRange;
    progress = Math.max(0, Math.min(1, progress));

    // Set target scrubbing frame index (from 0 to 104)
    targetFrameIndex = Math.floor(progress * (totalFrames - 1));

    // Reveal fixed navigation and hero content when the final frame is reached (progress > 97%)
    if (progress >= 0.97) {
      header.classList.add('visible');
      heroOverlay.classList.add('visible');
    } else {
      header.classList.remove('visible');
      heroOverlay.classList.remove('visible');
    }

    // Scroll sticky header blur adjustments
    if (window.scrollY > rect.height - 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  function renderLoop() {
    const loopStart = activeIsMobile ? 210 : 250;
    const loopEnd = totalFrames - 1;
    const isAtEnd = (targetFrameIndex >= totalFrames - 5);

    if (isAtEnd) {
      if (!isLooping) {
        isLooping = true;
        currentFrameIndex = loopStart;
      }
      
      // Advance slowly (approx. 0.22 frames per loop tick) to loop rising steam
      currentFrameIndex += 0.22;
      if (currentFrameIndex > loopEnd) {
        currentFrameIndex = loopStart;
      }
    } else {
      isLooping = false;
      
      // Smoothly interpolate currentFrameIndex towards targetFrameIndex for cinematic inertia
      const diff = targetFrameIndex - currentFrameIndex;
      if (Math.abs(diff) < 0.01) {
        currentFrameIndex = targetFrameIndex;
      } else {
        currentFrameIndex += diff * 0.08;
      }
    }

    const roundedIndex = Math.round(currentFrameIndex);

    if (renderedFrameIndex !== roundedIndex) {
      renderedFrameIndex = roundedIndex;
      drawFrame(renderedFrameIndex);
    }
    requestAnimationFrame(renderLoop);
  }

  startPreloading();
}

/* ==========================================================================
   Gold Dust Particle Canvas
   ========================================================================== */
function initGoldParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = 35; // Fewer particles for a cleaner luxury feel

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 0.3;
      this.speedX = Math.random() * 0.2 - 0.1;
      this.speedY = Math.random() * -0.3 - 0.1; // slow drift
      this.opacity = Math.random() * 0.4 + 0.15;
      this.wobble = Math.random() * 10;
      this.wobbleSpeed = Math.random() * 0.01 + 0.002;
    }

    update() {
      this.x += this.speedX + Math.sin(this.wobble) * 0.1;
      this.y += this.speedY;
      this.wobble += this.wobbleSpeed;

      if (this.y < 0) {
        this.y = height;
        this.x = Math.random() * width;
      }
      if (this.x < 0 || this.x > width) {
        this.x = Math.random() * width;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(197, 168, 128, ${this.opacity})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = 'rgba(197, 168, 128, 0.6)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

/* ==========================================================================
   Scroll Animations & Parallax
   ========================================================================== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const observerOptions = {
    root: null,
    threshold: 0.08,
    rootMargin: '0px 0px -60px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  reveals.forEach(el => observer.observe(el));

  // Cinematic scroll parallax + scale zoom on image frames
  const parallaxImages = document.querySelectorAll('.story-image, .signature-img');
  
  function applyParallax() {
    const windowHeight = window.innerHeight;
    parallaxImages.forEach(img => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.top < windowHeight && rect.bottom > 0) {
        // Percentage of section crossing the screen
        const elementMiddle = rect.top + rect.height / 2;
        const screenMiddle = windowHeight / 2;
        const relativeScroll = (elementMiddle - screenMiddle) / (windowHeight + rect.height);
        
        // Translate parallax
        const translateY = relativeScroll * 40; // Subtle 40px scroll offset
        
        // Scale values
        const scale = 1.05 - Math.abs(relativeScroll) * 0.05; // Scales between 1.00 and 1.05
        
        img.style.transform = `translateY(${translateY}px) scale(${scale})`;
      }
    });
  }
  
  window.addEventListener('scroll', applyParallax);
  applyParallax();
}

/* ==========================================================================
   Header scroll effects and mobile menu toggling
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('header');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('nav');
  
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('active');
      const active = nav.classList.contains('active');
      menuToggle.innerHTML = active ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    const navLinks = nav.querySelectorAll('ul li a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }

  // Active Navigation Highlighting on Scroll
  const scrollSections = document.querySelectorAll('#home, #story, #menu, #experience, #gallery, #reserve');
  const navItems = document.querySelectorAll('nav ul li a');
  
  const navObserverOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: '-15% 0px -40% 0px'
  };
  
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('nav-link-active');
          } else {
            link.classList.remove('nav-link-active');
          }
        });
      }
    });
  }, navObserverOptions);
  
  scrollSections.forEach(sec => navObserver.observe(sec));
}

/* ==========================================================================
   Signature Dish Details Modal Logic
   ========================================================================== */
const dishDatabase = {
  lamb_mandi: {
    title: "Royal Lamb Mandi",
    tag: "Signature Selection",
    price: "$34",
    image: "dish_lamb.png",
    desc: "Our slow-cooked Australian lamb shoulder is dry-rubbed in a secret Yemeni spice blend, then slow-roasted suspended over glowing hickory oak coals for six hours. The resulting meat is incredibly succulent, falling off the bone at a touch. Served over saffron-smoked basmati rice, finished with a crown of toasted almonds, raisins, and pine nuts.",
    prep: "6 Hours Pit Roasted",
    spice: "Mild & Warm Aromatic",
    portion: "Serves 1-2 Persons"
  },
  chicken_mandi: {
    title: "Smoky Charcoal Chicken Mandi",
    tag: "Traditional Classic",
    price: "$24",
    image: "dish_chicken.png",
    desc: "A classic dish executed with royal precision. A tender young spring chicken is marinated in dried lime, fresh garlic, and cardamom, then roasted inside a clay oven over local embers. The chicken is served over long-grain golden basmati rice smoked in a charcoal steam dome, and paired with house garlic toum and Sahawek tomato salsa.",
    prep: "Charcoal Clay Oven Grilled",
    spice: "Medium Spice",
    portion: "Serves 1-2 Persons"
  }
};

function initSignatureDetails() {
  const modalOverlay = document.getElementById('dish-detail-modal');
  const closeModalBtn = document.getElementById('modal-close-btn');

  if (modalOverlay && closeModalBtn) {
    const detailsButtons = document.querySelectorAll('.btn-details');

    detailsButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const dishId = btn.getAttribute('data-dish-id');
        const dish = dishDatabase[dishId];

        if (dish) {
          // Populate modal details
          modalOverlay.querySelector('.modal-img').src = dish.image;
          modalOverlay.querySelector('.modal-img').alt = dish.title;
          modalOverlay.querySelector('.modal-tag').textContent = dish.tag;
          modalOverlay.querySelector('.modal-title').textContent = dish.title;
          modalOverlay.querySelector('.modal-price').textContent = dish.price;
          modalOverlay.querySelector('.modal-desc').textContent = dish.desc;
          
          const detailsRows = modalOverlay.querySelectorAll('.modal-detail-row');
          detailsRows[0].querySelector('span:last-child').textContent = dish.prep;
          detailsRows[1].querySelector('span:last-child').textContent = dish.spice;
          detailsRows[2].querySelector('span:last-child').textContent = dish.portion;

          // Display
          modalOverlay.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    closeModalBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeModal();
      }
    });
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}



/* ==========================================================================
   Reservations Form Submit Logic
   ========================================================================== */
function initReservations() {
  const form = document.getElementById('reservations-form');
  const messageEl = document.getElementById('reservation-message');

  if (form && messageEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const date = form.querySelector('#date').value;
      const guests = form.querySelector('#guests').value;
      const time = form.querySelector('#time').value;

      if (!name || !email || !date || !guests || !time) {
        messageEl.className = 'form-message error';
        messageEl.textContent = 'Please select all reservation details.';
        return;
      }

      const submitBtn = form.querySelector('button');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Reserving table...';

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        
        messageEl.className = 'form-message success';
        messageEl.innerHTML = `<strong>Table Reserved Successfully.</strong><br>A confirmation has been sent to <em>${email}</em> for ${date} at ${time}. We look forward to hosting your feast.`;
        
        form.reset();
        
        setTimeout(() => {
          messageEl.style.display = 'none';
        }, 8000);

      }, 1500);
    });
  }
}
