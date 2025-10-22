const cardContainer = document.querySelector('.cards');
const cards = document.querySelectorAll('.card');
const popup = document.getElementById('popup');
const popupText = document.getElementById('popupText');
const replayBtn = document.getElementById('replayBtn');
const flipSound = document.getElementById('flipSound');

const prizes = [
    {value: "₦500", weight: 30},    // xuất hiện nhiều nhất
    {value: "₦1000", weight: 40},   // xuất hiện nhiều nhất
    {value: "₦1200", weight: 18},    // ít hơn nữa
    {value: "₦1500", weight: 7},    // ít hơn nữa
    {value: "₦2000", weight: 3},    // hiếm
    {value: "₦2500", weight: 2}     // hiếm
];


let flipped = false;

// Weighted random selection
function getRandomPrize() {
    const totalWeight = prizes.reduce((sum, p) => sum + p.weight, 0);
    let random = Math.random() * totalWeight;
    for (let p of prizes) {
        if (random < p.weight) return p.value;
        random -= p.weight;
    }
}

// Show popup for 3s
function showPopup(text) {
    popupText.textContent = text;
    popup.style.display = 'block';
    setTimeout(() => {
        popup.style.display = 'none';
    }, 3000);
}

// Fireworks effect
const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

function fireworks() {
    const colors = ['#ff0','#f0f','#0ff','#0f0','#f00','#00f'];
    const particles = [];
    
    for(let i=0; i<50; i++){
        particles.push({
            x: Math.random()*canvas.width,
            y: Math.random()*canvas.height/2,
            r: Math.random()*3+2,
            color: colors[Math.floor(Math.random()*colors.length)],
            dy: Math.random()*2+1,
            dx: (Math.random()-0.5)*4
        });
    }

    let steps = 0;
    const interval = setInterval(() => {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 2*Math.PI);
            ctx.fillStyle = p.color;
            ctx.fill();
            p.x += p.dx;
            p.y += p.dy;
        });
        steps++;
        if(steps > 20) {
            clearInterval(interval);
            ctx.clearRect(0,0,canvas.width,canvas.height);
        }
    }, 30);
}
// ===============================
// NỀN: Gradient nhanh + Sao 5 cánh nhấp nháy + Pháo hoa
// ===============================

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

// ---- Gradient động nhanh ----
let hueShift = 0;
function drawGradientBackground() {
    hueShift += 4; // tốc độ đổi màu nền
    const hue1 = (hueShift) % 360;
    const hue2 = (hueShift + 120 + 60 * Math.sin(hueShift * 0.05)) % 360;
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, `hsl(${hue1}, 80%, 50%)`);
    gradient.addColorStop(1, `hsl(${hue2}, 80%, 50%)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ---- Vẽ hình ngôi sao 5 cánh ----
function drawStarShape(x, y, r, color, alpha, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    const spikes = 5;
    const outerRadius = r;
    const innerRadius = r / 2.5;
    for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (Math.PI * i) / spikes;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
}

// ---- Ngôi sao nhấp nháy ----
class TwinkleStar {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 2;
        this.alpha = Math.random();
        this.speed = 0.02 + Math.random() * 0.03;
        this.hue = Math.random() * 360;
        this.twinkleUp = Math.random() > 0.5;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.02;
    }
    update() {
        this.rotation += this.rotSpeed;
        this.alpha += this.speed * (this.twinkleUp ? 1 : -1);
        if (this.alpha >= 1) this.twinkleUp = false;
        else if (this.alpha <= 0) {
            this.twinkleUp = true;
            this.hue = (this.hue + 60) % 360;
        }
    }
    draw() {
        drawStarShape(this.x, this.y, this.size, `hsl(${this.hue}, 100%, 70%)`, this.alpha, this.rotation);
    }
}

// ---- Pháo hoa ----
class Particle {
    constructor(x, y, r, color, dx, dy) {
        this.x = x; this.y = y; this.r = r;
        this.color = color; this.dx = dx; this.dy = dy;
        this.alpha = 1;
    }
    update() { this.x += this.dx; this.y += this.dy; this.alpha -= 0.02; }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

// ---- Danh sách hiệu ứng ----
let particles = [];
let twinkleStars = Array.from({length: 150}, () => new TwinkleStar());

// ---- Tạo pháo hoa ----
function createFirework() {
    const colors = ['#ff0','#f0f','#0ff','#0f0','#f00','#00f','#ffa500','#ff69b4'];
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height / 2;
    for (let i = 0; i < 20; i++) {
        particles.push(new Particle(
            x, y,
            Math.random()*3+2,
            colors[Math.floor(Math.random()*colors.length)],
            (Math.random()-0.5)*4,
            (Math.random()-0.5)*4
        ));
    }
}

// ---- Animate nền ----
function animate() {
    drawGradientBackground();

    // sao nhấp nháy
    twinkleStars.forEach(s => { s.update(); s.draw(); });

    // pháo hoa
    particles.forEach((p, i) => {
        p.update();
        p.draw();
        if (p.alpha <= 0) particles.splice(i, 1);
    });

    // bắn pháo hoa ngẫu nhiên
    if (Math.random() < 0.02) createFirework();

    requestAnimationFrame(animate);
}
animate();



// Click handler
function cardClickHandler(e) {
    if(flipped) return;
    flipped = true;
    flipSound.play();

    const prize = getRandomPrize();

    // Thay thẻ bằng ô vàng hiển thị giải thưởng
    const rewardDiv = document.createElement('div');
    rewardDiv.classList.add('card-reward');
    rewardDiv.textContent = prize;
    e.target.replaceWith(rewardDiv);

    // Hiển thị popup chúc mừng 2s
    showPopup(`🎉Congratulation! You Won ${prize}!`);
 for(let i=0;i<30;i++) createFirework();
    // Pháo hoa
    fireworks();
}


// Gắn sự kiện cho thẻ
function attachCardEvents() {
    document.querySelectorAll('.card').forEach(card=>{
        card.addEventListener('click', cardClickHandler);
    });
}
attachCardEvents();

// Replay button
replayBtn.addEventListener('click', () => {
    flipped = false;

    // Reset cards
    cardContainer.innerHTML = `
        <div class="row">
            <img src="1.png" alt="Card 1" class="card" data-index="0">
            <img src="2.png" alt="Card 2" class="card" data-index="1">
            <img src="3.png" alt="Card 3" class="card" data-index="2">
        </div>
        <div class="row">
            <img src="4.png" alt="Card 4" class="card" data-index="3">
            <img src="5.png" alt="Card 5" class="card" data-index="4">
            <img src="6.png" alt="Card 6" class="card" data-index="5">
        </div>
    `;

    // Reattach click handlers
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('click', cardClickHandler);
    });
});
