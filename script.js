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

    // --- Slide 3: Efecto de Multiplicar (Nuevo Visual) ---
    const multSlider = document.getElementById('mult-slider');
    const multVal = document.getElementById('mult-val');
    const multLine = document.getElementById('mult-line');
    const multArrow = document.getElementById('mult-arrow');
    const multText = document.getElementById('mult-text');

    const multPoly = document.getElementById('mult-poly');

    if (multSlider) {
        multSlider.addEventListener('input', () => {
            const val = parseFloat(multSlider.value);
            if(multVal) multVal.innerText = val.toFixed(1) + 'x';
            
            const baseLength = 100; // 150 - 50
            const newLength = baseLength * val;
            const newX = 50 + newLength;

            if(multLine) multLine.setAttribute('x2', newX);
            const p1 = `${newX + 10},100`;
            const p2 = `${newX - 20},80`;
            const p3 = `${newX - 20},120`;
            if(multArrow) multArrow.setAttribute('points', `${p1} ${p2} ${p3}`);
            
            if(multText) {
                multText.setAttribute('x', newX + 30);
                multText.innerText = val.toFixed(1) + 'x';
            }

            if (multPoly) {
                const sBase = 25;
                const sNew = sBase * val;
                multPoly.setAttribute('points', `-${sNew},-${sNew} ${sNew},-${sNew} 0,${sNew}`);
            }
            
            // Pulse effect if 1.0
            if (val === 1.0) {
                if(multLine) gsap.fromTo(multLine, { strokeWidth: 20 }, { strokeWidth: 16, duration: 0.3 });
                if(multPoly) gsap.fromTo(multPoly, { strokeWidth: 5 }, { strokeWidth: 3, duration: 0.3 });
            }
        });
    }

    // --- Slide 4: Interactive k Simulation ---
    const kSlider = document.getElementById('k-slider');
    const kVal = document.getElementById('k-val');
    const kLabel = document.getElementById('k-logic-label');
    const polyRes = document.getElementById('poly-res');
    const dragCenter = document.getElementById('drag-center');
    const dragCenterText = document.getElementById('drag-center-text');
    const rays = [
        document.getElementById('ray-1'),
        document.getElementById('ray-2'),
        document.getElementById('ray-3')
    ];

    let centerPos = { x: 0, y: 0 };
    const fixedOriginPoints = [
        { x: -30, y: -30 },
        { x: 30, y: -30 },
        { x: 0, y: 30 }
    ];

    function updateK() {
        if (!kSlider) return;
        const k = parseFloat(kSlider.value);
        kVal.innerText = k.toFixed(1);

        let status = "";
        if (k > 1) status = "Directo más grande";
        else if (k > 0 && k <= 1) status = "Directo más pequeño";
        else if (k === 0) status = "Punto O (Sin figura)";
        else if (k < 0 && k >= -1) status = "Inverso más pequeño";
        else if (k < -1) status = "Inverso más grande";
        kLabel.innerText = status;

        const transformedPoints = fixedOriginPoints.map(p => ({
            x: centerPos.x + (p.x - centerPos.x) * k,
            y: centerPos.y + (p.y - centerPos.y) * k
        }));

        const pointsStr = transformedPoints.map(p => `${p.x},${p.y}`).join(" ");
        polyRes.setAttribute('points', pointsStr);

        // Update Projection Rays
        transformedPoints.forEach((p, i) => {
            rays[i].setAttribute('x1', centerPos.x);
            rays[i].setAttribute('y1', centerPos.y);
            rays[i].setAttribute('x2', p.x);
            rays[i].setAttribute('y2', p.y);
            rays[i].style.opacity = Math.abs(k) < 0.1 ? 0 : 0.5;
        });

        if (Math.abs(k) === 1 || Math.abs(k) === 0) {
            gsap.fromTo(polyRes, { strokeWidth: 5 }, { strokeWidth: 2, duration: 0.3 });
        }
    }

    if (kSlider) kSlider.addEventListener('input', updateK);

    // Draggable Center logic
    if (dragCenter) {
        let isDragging = false;
        const svg = dragCenter.closest('svg');

        dragCenter.addEventListener('mousedown', () => { isDragging = true; dragCenter.style.cursor = 'grabbing'; });
        window.addEventListener('mouseup', () => { isDragging = false; dragCenter.style.cursor = 'grab'; });
        window.addEventListener('mousemove', (e) => {
            if (!isDragging || !svg) return;
            const pt = svg.createSVGPoint();
            pt.x = e.clientX;
            pt.y = e.clientY;
            const cursorPt = pt.matrixTransform(svg.getScreenCTM().inverse());
            
            centerPos.x = cursorPt.x;
            centerPos.y = cursorPt.y;
            
            dragCenter.setAttribute('cx', centerPos.x);
            dragCenter.setAttribute('cy', centerPos.y);
            if (dragCenterText) {
                dragCenterText.setAttribute('x', centerPos.x - 15);
                dragCenterText.setAttribute('y', centerPos.y - 15);
            }
            updateK();
        });
    }

    if (kSlider) kSlider.addEventListener('input', updateK);

    // --- Slide 6: Interactive Construction ---
    const buildBtns = document.querySelectorAll('.build-step-btn');
    const layerOrg = document.getElementById('anim-layer-original');
    const layerCenter = document.getElementById('anim-layer-center');
    const layerRays = document.getElementById('anim-layer-rays');
    const layerRes = document.getElementById('anim-layer-result');
    const polyResAnim = document.getElementById('anim-poly-res');
    const animRays = [
        document.getElementById('anim-ray-1'),
        document.getElementById('anim-ray-2'),
        document.getElementById('anim-ray-3')
    ];
    const animKDisplay = document.getElementById('anim-k-display');
    const animKVal = document.getElementById('anim-k-val');

    const basePointsAnim = [{x: 40, y: -40}, {x: 120, y: -40}, {x: 80, y: 60}];

    function updateAnimK(k) {
        animKVal.innerText = k.toFixed(1);
        const transformed = basePointsAnim.map(p => ({ x: p.x * k, y: p.y * k }));
        
        gsap.to(polyResAnim, {
            attr: { points: transformed.map(p => `${p.x},${p.y}`).join(' ') },
            duration: 1.5,
            ease: "power2.out"
        });

        // Extend rays to precisely hit the new points, or go further a bit
        animRays.forEach((ray, i) => {
            // Calculate a point slightly past the transformed point for the ray to overshoot a bit
            // or just exactly at the point. Let's do exactly at the transformed point + original distance for flair
            // Actually, just exactly matching the transformed point is accurate enough.
            gsap.to(ray, {
                attr: { x2: transformed[i].x, y2: transformed[i].y },
                duration: 1.5,
                ease: "power2.out"
            });
        });
    }

    buildBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const step = parseInt(btn.getAttribute('data-step'));
            
            // Visual feedback on buttons
            buildBtns.forEach(b => {
                b.style.background = 'var(--panel-bg)';
                b.style.color = 'var(--text-color)';
            });
            btn.style.background = 'var(--accent-blue)';
            btn.style.color = 'white';

            if (step >= 1) gsap.to(layerOrg, { opacity: 1, duration: 0.5 });
            else gsap.to(layerOrg, { opacity: 0, duration: 0.5 });
            
            if (step >= 2) gsap.to(layerCenter, { opacity: 1, duration: 0.5 });
            else gsap.to(layerCenter, { opacity: 0, duration: 0.5 });

            if (step >= 3) {
                gsap.to(layerRays, { opacity: 1, duration: 0.5 });
                if (step === 3) {
                    gsap.to(layerRes, { opacity: 0, duration: 0.5 });
                    gsap.to(animKDisplay, { opacity: 0, y: 10, duration: 0.5 });
                    updateAnimK(1); // Reset to 1 initially
                }
            } else {
                gsap.to(layerRays, { opacity: 0, duration: 0.5 });
                gsap.to(layerRes, { opacity: 0, duration: 0.5 });
                gsap.to(animKDisplay, { opacity: 0, duration: 0.5 });
            }

            if (step === 4) {
                gsap.to(layerRes, { opacity: 1, duration: 0.5, delay: 0.2 });
                gsap.to(animKDisplay, { opacity: 1, y: 0, duration: 0.5 });
                updateAnimK(2);
            }

            if (step === 5) {
                gsap.to(layerRes, { opacity: 1, duration: 0.5, delay: 0.2 });
                gsap.to(animKDisplay, { opacity: 1, y: 0, duration: 0.5 });
                updateAnimK(-1.5);
            }
        });
    });

    updatePresentation(); // Initialize
});
