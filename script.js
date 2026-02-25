const canvas = document.getElementById('cinema-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');

const frameCount = 40; // High Quality frames count
const images = [];
const cinema = {
    frame: 0,
    lerpFrame: 0,
    zoom: 1,
    blur: 10,
    brightness: 1
};

// Sequential Overlays Management
const overlays = [
    { id: 'overlay-1', start: 0.05, end: 0.3 },
    { id: 'overlay-2', start: 0.35, end: 0.65 },
    { id: 'overlay-3', start: 0.7, end: 0.95 }
];

// 1. Image Preloading
const currentFrame = index => (
    `maaza/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
);

const preloadImages = () => {
    let loadedCount = 0;
    const handleImageLoad = () => {
        loadedCount++;
        const progress = (loadedCount / frameCount) * 100;
        progressBar.style.width = `${progress}%`;

        if (loadedCount === frameCount) {
            setTimeout(() => {
                loader.classList.add('hidden');
                document.body.style.overflow = 'auto';
                startAnimation();
            }, 1000);
        }
    };

    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = handleImageLoad;
        img.onerror = () => {
            console.warn(`Frame ${i + 1} failed to load at ${img.src}`);
            handleImageLoad(); // Still count as "handled"
        };
        images.push(img);
    }
};

// 2. Canvas Rendering
const render = () => {
    const img = images[Math.round(cinema.lerpFrame)];
    if (!img) return;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    // Scale to cover
    const imgRatio = img.width / img.height;
    const canvasRatio = canvasWidth / canvasHeight;
    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgRatio;
        offsetX = (canvasWidth - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvasHeight - drawHeight) / 2;
    }

    context.clearRect(0, 0, canvasWidth, canvasHeight);

    // Apply progressive effects
    context.filter = `blur(${cinema.blur}px) brightness(${cinema.brightness})`;

    // Apply zoom
    const zoomScale = cinema.zoom;
    const zWidth = drawWidth * zoomScale;
    const zHeight = drawHeight * zoomScale;
    const zOffsetX = offsetX - (zWidth - drawWidth) / 2;
    const zOffsetY = offsetY - (zHeight - drawHeight) / 2;

    context.drawImage(img, zOffsetX, zOffsetY, zWidth, zHeight);
};

// 3. Scroll Logic
const handleScroll = () => {
    const scrollHeight = document.getElementById('hero').offsetHeight - window.innerHeight;
    const scrollTop = window.scrollY;
    const scrollFraction = Math.max(0, Math.min(1, scrollTop / scrollHeight));

    // Target frame
    cinema.frame = scrollFraction * (frameCount - 1);

    // Progressive Effects
    cinema.zoom = 1 + (scrollFraction * 0.1);
    cinema.blur = Math.max(0, 5 - (scrollFraction * 20)); // Reduced starting blur for HQ
    cinema.brightness = 0.9 + (scrollFraction * 0.3);

    // Sequential text visibility
    overlays.forEach(overlay => {
        const element = document.getElementById(overlay.id);
        if (scrollFraction >= overlay.start && scrollFraction <= overlay.end) {
            element.classList.add('visible');
        } else {
            element.classList.remove('visible');
        }
    });
};

// 4. Animation Loop (Lerp for 60fps)
const animate = () => {
    // Smoother frame interpolation (0.07 for even more fluidity)
    cinema.lerpFrame += (cinema.frame - cinema.lerpFrame) * 0.07;

    render();
    requestAnimationFrame(animate);
};

const setupCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
};

// Section Observers for smooth entry
const setupObservers = () => {
    const outro = document.getElementById('outro');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                outro.classList.add('visible');
            } else {
                outro.classList.remove('visible');
            }
        });
    }, { threshold: 0.1 });

    observer.observe(outro);
};

const startAnimation = () => {
    setupCanvas();
    setupObservers();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', setupCanvas);
    requestAnimationFrame(animate);
};

// Start preloading
document.body.style.overflow = 'hidden';
preloadImages();

// Particles effect for outro
const createParticles = () => {
    const container = document.getElementById('particles-container');
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 3 + 1;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.background = 'rgba(255, 204, 51, 0.4)';
        particle.style.borderRadius = '50%';
        particle.style.position = 'absolute';
        particle.style.filter = 'blur(1px)';

        // Random drift animation
        const duration = Math.random() * 5 + 5;
        particle.animate([
            { transform: 'translate(0, 0)', opacity: 0 },
            { transform: `translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px)`, opacity: 0.8 },
            { transform: `translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px)`, opacity: 0 }
        ], {
            duration: duration * 1000,
            iterations: Infinity,
            easing: 'ease-in-out'
        });

        container.appendChild(particle);
    }
};

createParticles();
