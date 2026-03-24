document.addEventListener('DOMContentLoaded', () => {
    // --- Slide System Logic ---
    const slides = document.querySelectorAll('.slide');
    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');
    const slideIndicator = document.getElementById('slide-indicator');
    const progressFill = document.getElementById('progress-fill');
    let currentSlide = 0;

    function updatePresentation() {
        slides.forEach((slide, index) => {
            slide.classList.remove('active', 'previous');
            if (index === currentSlide) {
                slide.classList.add('active');
            } else if (index < currentSlide) {
                slide.classList.add('previous');
            }
        });

        // Update nav buttons
        prevBtn.disabled = currentSlide === 0;
        nextBtn.innerHTML = currentSlide === slides.length - 1 ? 'Finalizar <i class="ph ph-check"></i>' : 'Siguiente <i class="ph ph-arrow-right"></i>';

        // Update indicator & progress
        const slideNum = (currentSlide + 1).toString().padStart(2, '0');
        const slideTotal = slides.length.toString().padStart(2, '0');
        slideIndicator.innerText = `${slideNum} / ${slideTotal}`;
        progressFill.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;

        // Reset slide 4 logic if entering it
        if (currentSlide === 3) updateK();
    }

    nextBtn.addEventListener('click', () => {
        if (currentSlide < slides.length - 1) {
            currentSlide++;
            updatePresentation();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentSlide > 0) {
            currentSlide--;
            updatePresentation();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'n') nextBtn.click();
        if (e.key === 'ArrowLeft' || e.key === 'b') prevBtn.click();
    });

    // --- Theme Toggle ---
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        themeBtn.querySelector('i').className = theme === 'dark' ? 'ph ph-moon' : 'ph ph-sun';
    });

    // --- Slide 2: Ingered Number Line ---
    const lineCon = document.getElementById('number-line-integers');
    if (lineCon) {
        lineCon.innerHTML = '<div class="number-line-axis"></div>';
        const axis = lineCon.querySelector('.number-line-axis');
        for (let i = -5; i <= 5; i++) {
            const tick = document.createElement('div');
            tick.className = 'number-line-tick';
            tick.style.left = `${(i + 5) * 10}%`;
            
            const label = document.createElement('div');
            label.className = 'number-line-label';
            label.innerText = i;
            label.style.left = `${(i + 5) * 10}%`;
            
            lineCon.appendChild(tick);
            lineCon.appendChild(label);
        }
        
        // Highlights
        const posGrad = document.createElement('div');
        posGrad.className = 'region-highlight';
        posGrad.style.background = 'var(--success)';
        posGrad.style.width = '45%';
        posGrad.style.left = '52%';
        lineCon.appendChild(posGrad);

        const negGrad = document.createElement('div');
        negGrad.className = 'region-highlight';
        negGrad.style.background = 'var(--danger)';
        negGrad.style.width = '45%';
        negGrad.style.left = '3%';
        lineCon.appendChild(negGrad);
    }

    // --- Slide 3: Simple Scale ---
    window.scaleBox = function(scale, label) {
        const box = document.getElementById('box-scaled');
        box.style.transform = `scale(${scale})`;
        box.innerText = `${scale}x`;
    };

    // --- Slide 4: Interactive k Simulation ---
    const kSlider = document.getElementById('k-slider');
    const kVal = document.getElementById('k-val');
    const kLabel = document.getElementById('k-logic-label');
    const polyRes = document.getElementById('poly-res');
    const rays = [
        document.getElementById('ray-1'),
        document.getElementById('ray-2'),
        document.getElementById('ray-3')
    ];

    const originalPoints = [
        { x: -30, y: -30 },
        { x: 30, y: -30 },
        { x: 0, y: 30 }
    ];

    function updateK() {
        if (!kSlider) return;
        const k = parseFloat(kSlider.value);
        kVal.innerText = k.toFixed(1);

        // Update Logic Text according to Slide 4 requirements
        let status = "";
        if (k > 1) status = "Directo más grande";
        else if (k > 0 && k <= 1) status = "Directo más pequeño";
        else if (k === 0) status = "Punto O (Sin figura)";
        else if (k < 0 && k >= -1) status = "Inverso más pequeño";
        else if (k < -1) status = "Inverso más grande";
        kLabel.innerText = status;

        // Visual Geometry update
        const transformedPoints = originalPoints.map(p => ({
            x: p.x * k,
            y: p.y * k
        }));

        const pointsStr = transformedPoints.map(p => `${p.x},${p.y}`).join(" ");
        polyRes.setAttribute('points', pointsStr);

        // Update Projection Rays
        transformedPoints.forEach((p, i) => {
            rays[i].setAttribute('x2', p.x);
            rays[i].setAttribute('y2', p.y);
            // Optional: ray thickness or color based on k
            rays[i].style.opacity = Math.abs(k) < 0.1 ? 0 : 0.5;
        });

        // Animation logic for poly-res (Pulse on crossing scale thresholds)
        if (Math.abs(k) === 1 || Math.abs(k) === 0) {
            gsap.fromTo(polyRes, { strokeWidth: 5 }, { strokeWidth: 3, duration: 0.3 });
        }
    }

    if (kSlider) kSlider.addEventListener('input', updateK);

    updatePresentation(); // Initialize
});
