// ======================================================
// CONFIGURACIÓN
// ======================================================

// Canvas
const canvas = document.getElementById("space");
const ctx = canvas.getContext("2d");

// Tamaño de pantalla
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Variables generales
const stars = [];
const particles = [];
const effects = [];

// Configuración
const config = {
    starCount: 200,
    connectionDistance: 120,
    starSpeed: 0.3
};

// ======================================================
// CLASES
// ======================================================

class Star {
    constructor(x, y) {
        this.x = x ?? Math.random() * canvas.width;
        this.y = y ?? Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * config.starSpeed;
        this.vy = (Math.random() - 0.5) * config.starSpeed;
        this.radius = Math.random() * 1.5;
        this.opacity = Math.random() * 0.5 + 0.5;
        this.originalOpacity = this.opacity;
    }

    update() {
        // Movimiento
        this.x += this.vx;
        this.y += this.vy;

        // Rebote en los bordes
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        // Restaurar opacidad gradualmente
        this.opacity += (this.originalOpacity - this.opacity) * 0.05;
    }

    draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Brillo adicional
        ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }

    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

class Particle {
    constructor(x, y, vx, vy, color = "rgba(255, 255, 255, 1)") {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.size = Math.random() * 3 + 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1; // Gravedad
        this.life -= this.decay;
    }

    draw() {
        ctx.fillStyle = this.color.replace("1)", `${this.life})`);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }

    isAlive() {
        return this.life > 0;
    }
}

// ======================================================
// CREACIÓN
// ======================================================

function createStars() {
    stars.length = 0;
    for (let i = 0; i < config.starCount; i++) {
        stars.push(new Star());
    }
}

// ======================================================
// ACTUALIZACIÓN
// ======================================================

function updateStars() {
    stars.forEach(star => star.update());
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (!particles[i].isAlive()) {
            particles.splice(i, 1);
        }
    }
}

// ======================================================
// DIBUJADO
// ======================================================

function drawBackground() {
    ctx.fillStyle = "#000814";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawStars() {
    stars.forEach(star => star.draw());
}

function drawConnections() {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;

    for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
            const distance = stars[i].distanceTo(stars[j]);
            
            if (distance < config.connectionDistance) {
                const opacity = (1 - distance / config.connectionDistance) * 0.3;
                ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
                
                ctx.beginPath();
                ctx.moveTo(stars[i].x, stars[i].y);
                ctx.lineTo(stars[j].x, stars[j].y);
                ctx.stroke();
            }
        }
    }
}

function drawParticles() {
    particles.forEach(particle => particle.draw());
}

// ======================================================
// INTERACCIÓN
// ======================================================

let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;

function touchStart(event) {
    const touch = event.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
    createExplosion(mouseX, mouseY);
}

function touchMove(event) {
    const touch = event.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
}

function touchEnd(event) {
    // Efecto opcional cuando se suelta
}

function mouseMove(event) {
    mouseX = event.clientX;
    mouseY = event.clientY;

    // Atraer estrellas hacia el mouse
    stars.forEach(star => {
        const dx = mouseX - star.x;
        const dy = mouseY - star.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 200) {
            const force = (200 - distance) / 200;
            star.vx += (dx / distance) * force * 0.02;
            star.vy += (dy / distance) * force * 0.02;
            star.opacity = 1;
        }
    });
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// ======================================================
// EFECTOS
// ======================================================

function createExplosion(x, y, particleCount = 30) {
    const colors = [
        "rgba(255, 200, 100, 1)",
        "rgba(255, 150, 100, 1)",
        "rgba(100, 200, 255, 1)",
        "rgba(255, 255, 255, 1)"
    ];

    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = Math.random() * 4 + 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        particles.push(new Particle(x, y, vx, vy, color));
    }
}

function createWave(x, y) {
    const waveParticles = 15;
    for (let i = 0; i < waveParticles; i++) {
        const angle = (Math.PI * 2 * i) / waveParticles;
        const speed = 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        
        particles.push(new Particle(x, y, vx, vy, "rgba(100, 150, 255, 1)"));
    }
}

function shootingStar() {
    const startX = Math.random() * canvas.width;
    const startY = Math.random() * canvas.height * 0.3;
    const star = new Star(startX, startY);
    
    // Dar velocidad consistente para simular movimiento
    star.vx = (Math.random() - 0.5) * 2;
    star.vy = Math.random() * 1.5 + 0.5;
    star.radius = 2;
    star.opacity = 1;
    
    stars.push(star);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        const index = stars.indexOf(star);
        if (index > -1) stars.splice(index, 1);
    }, 3000);
}

// ======================================================
// ANIMACIÓN
// ======================================================

function update() {
    updateStars();
    updateParticles();
}

function draw() {
    drawBackground();
    drawConnections();
    drawStars();
    drawParticles();
}

function animate() {
    update();
    draw();
    requestAnimationFrame(animate);
}

// ======================================================
// EVENTOS
// ======================================================

window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("mousemove", mouseMove);

canvas.addEventListener("touchstart", touchStart);

canvas.addEventListener("touchmove", touchMove);

canvas.addEventListener("touchend", touchEnd);

// Generar explosiones aleatorias
setInterval(() => {
    if (Math.random() < 0.3) {
        createExplosion(Math.random() * canvas.width, Math.random() * canvas.height, 20);
    }
}, 2000);

// Generar estrellas fugaces ocasionales
setInterval(() => {
    if (Math.random() < 0.5) {
        shootingStar();
    }
}, 3000);

// ======================================================
// INICIO
// ======================================================

createStars();

animate();