
// Obtiene el canvas y su contexto 2D
var canvas = document.getElementById("myCanvas");
var ctx = canvas.getContext("2d");


// Estados del juego

var STATE = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_TRANSITION: "level_transition",
    GAMEOVER: "gameover",
    WIN: "win"
};
var gameState = STATE.MENU;
// Configuración de la pelota
var ballRadius = 9;
var x, y, dx, dy;
var baseSpeed = 3;
// Configuración de la barra (paddle)
var paddleHeight = 12;
var paddleWidthNormal = 90;
var paddleWidth = paddleWidthNormal;
var paddleX;
var rightPressed = false;
var leftPressed = false;

// Duración del power-up de expansión de barra (ms)
var expandTimer = 0;
var slowTimer = 0;
// Configuración de los ladrillos
var brickColumnCount = 8;
var brickRowCount = 3;
var brickWidth = 64;
var brickHeight = 22;
var brickPadding = 8;
var brickOffsetTop = 60;
var brickOffsetLeft = 35;
var bricks = [];

// Paleta de colores por fila
var rowColors = ["#e63946", "#f4a261", "#e9c46a", "#2a9d8f", "#0095DD", "#8338ec"];
// Puntaje, vidas y nivel
var score = 0;
var lives = 3;
var level = 1;
var maxLevel = 5;
// Power-ups que caen de los ladrillos
var powerUps = [];              // power-ups cayendo actualmente
var powerUpChance = 0.18;       // probabilidad de que un ladrillo suelte uno
var powerUpTypes = [
    { key: "expand", color: "#2a9d8f", label: "E" },
    { key: "life", color: "#e63946", label: "+1" },
    { key: "slow", color: "#8338ec", label: "S" },
    { key: "points", color: "#f4a261", label: "50" }
];

// Mensajes flotantes temporales (al agarrar power-up, pasar de nivel, etc.)
var floatMessage = "";
var floatMessageTimer = 0;
// Inicializa (o reinicia) la matriz de ladrillos para un nivel
function buildLevel(lvl) {
    brickRowCount = Math.min(3 + lvl, 7);
    bricks = [];
    for (var c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (var r = 0; r < brickRowCount; r++) {
            // A partir del nivel 3, la fila superior es "resistente" (2 golpes)
            var strong = (lvl >= 3 && r === 0) ? 2 : 1;
            bricks[c][r] = { x: 0, y: 0, status: strong, maxStatus: strong };
        }
    }
}

// Prepara la pelota y la barra para el inicio de un nivel
function resetBallAndPaddle() {
    paddleWidth = paddleWidthNormal;
    paddleX = (canvas.width - paddleWidth) / 2;
    x = canvas.width / 2;
    y = canvas.height - 40;

    var speed = baseSpeed + (level - 1) * 0.5;
    dx = speed;
    dy = -speed;

    expandTimer = 0;
    slowTimer = 0;
    powerUps = [];
}
// Comienza una partida nueva desde cero
function startNewGame() {
    score = 0;
    lives = 3;
    level = 1;
    buildLevel(level);
    resetBallAndPaddle();
    gameState = STATE.PLAYING;
}
// Avanza al siguiente nivel (o gana el juego si ya es el último)
function goToNextLevel() {
    if (level >= maxLevel) {
        gameState = STATE.WIN;
        return;
    }
    level++;
    buildLevel(level);
    resetBallAndPaddle();
    gameState = STATE.LEVEL_TRANSITION;
    transitionTimer = 90; // ~1.5s a 60fps
}
var transitionTimer = 0;
// Eventos de teclado y mouse
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);
document.addEventListener("mousemove", mouseMoveHandler, false);
canvas.addEventListener("click", clickHandler, false);

// Se presiona una tecla
function keyDownHandler(e) {
    if (e.keyCode === 39) rightPressed = true;
    else if (e.keyCode === 37) leftPressed = true;
    else if (e.keyCode === 80) togglePause();          // tecla P
    else if (e.keyCode === 13) handlePrimaryAction();   // Enter
}

// Se suelta una tecla
function keyUpHandler(e) {
    if (e.keyCode === 39) rightPressed = false;
    else if (e.keyCode === 37) leftPressed = false;
}

// Mueve la barra con el mouse
function mouseMoveHandler(e) {
    if (gameState !== STATE.PLAYING) return;
    var rect = canvas.getBoundingClientRect();
    var relativeX = e.clientX - rect.left;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
        paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, paddleX));
    }
}

// Detecta un clic sobre el canvas
function clickHandler() {
    handlePrimaryAction();
}
// Ejecuta la acción principal según el estado actual del juego
// (empezar, reiniciar, reanudar o pasar de nivel)
function handlePrimaryAction() {
    if (gameState === STATE.MENU) {
        startNewGame();
    } else if (gameState === STATE.GAMEOVER || gameState === STATE.WIN) {
        gameState = STATE.MENU;
    } else if (gameState === STATE.PAUSED) {
        gameState = STATE.PLAYING;
    } else if (gameState === STATE.LEVEL_TRANSITION) {
        gameState = STATE.PLAYING;
    }
}
// Pausa el juego o lo reanuda
function togglePause() {
    if (gameState === STATE.PLAYING) gameState = STATE.PAUSED;
    else if (gameState === STATE.PAUSED) gameState = STATE.PLAYING;
}
// Detección de colisiones pelota-ladrillo
function collisionDetection() {
    for (var c = 0; c < brickColumnCount; c++) {
        for (var r = 0; r < brickRowCount; r++) {
            var b = bricks[c][r];
            if (b.status > 0) {
                if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
                    dy = -dy;
                    b.status--;
                    if (b.status === 0) {
                        score += 10 * level;
                        maybeDropPowerUp(b.x + brickWidth / 2, b.y + brickHeight / 2);
                    } else {
                        score += 3; // golpe a ladrillo resistente sin romperlo aún
                    }

                    if (allBricksCleared()) {
                        goToNextLevel();
                        return;
                    }
                }
            }
        }
    }
}
// Verifica si ya no queda ningún ladrillo en pie
function allBricksCleared() {
    for (var c = 0; c < brickColumnCount; c++) {
        for (var r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status > 0) return false;
        }
    }
    return true;
}
// Power-ups: generación, caída, recolección
// Decide al azar si un ladrillo destruido suelta un power-up
function maybeDropPowerUp(cx, cy) {
    if (Math.random() < powerUpChance) {
        var type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
        powerUps.push({ x: cx, y: cy, type: type, dy: 2 });
    }
}
// Hace caer los power-ups y comprueba si la barra los atrapa
function updatePowerUps() {
    for (var i = powerUps.length - 1; i >= 0; i--) {
        var p = powerUps[i];
        p.y += p.dy;
        // ¿La barra la atrapó?
        if (p.y + 8 >= canvas.height - paddleHeight &&
            p.y - 8 <= canvas.height &&
            p.x >= paddleX && p.x <= paddleX + paddleWidth) {
            applyPowerUp(p.type.key);
            powerUps.splice(i, 1);
            continue;
        }
        // Se cae fuera de la pantalla
        if (p.y - 8 > canvas.height) {
            powerUps.splice(i, 1);
        }
    }
}
// Aplica el efecto correspondiente al power-up recogido
function applyPowerUp(key) {
    if (key === "expand") {
        paddleWidth = paddleWidthNormal * 1.6;
        expandTimer = 480; // ~8s a 60fps
        showMessage("¡Barra ampliada!");
    } else if (key === "life") {
        lives++;
        showMessage("¡Vida extra!");
    } else if (key === "slow") {
        slowTimer = 360; // ~6s
        showMessage("¡Pelota más lenta!");
    } else if (key === "points") {
        score += 50;
        showMessage("+50 puntos");
    }
}
// Muestra un mensaje flotante temporal en el centro de la pantalla
function showMessage(msg) {
    floatMessage = msg;
    floatMessageTimer = 90;
}
// Actualiza los contadores (barra ampliada, pelota lenta, mensaje) cuadro a cuadro
function updateTimers() {
    if (expandTimer > 0) {
        expandTimer--;
        if (expandTimer === 0) paddleWidth = paddleWidthNormal;
    }
    if (slowTimer > 0) slowTimer--;
    if (floatMessageTimer > 0) floatMessageTimer--;
}
// Funciones de dibujo
// Dibuja la pelota
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Dibuja la barra (se pinta de otro color mientras está ampliada)
function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = expandTimer > 0 ? "#2a9d8f" : "#0095DD";
    ctx.fill();
    ctx.closePath();
}
// Dibuja los ladrillos (color según la fila, gris si son resistentes)
function drawBricks() {
    for (var c = 0; c < brickColumnCount; c++) {
        for (var r = 0; r < brickRowCount; r++) {
            var brick = bricks[c][r];
            if (brick.status > 0) {
                var brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                var brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;

                brick.x = brickX;
                brick.y = brickY;

                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                if (brick.maxStatus === 2) {
                    // Ladrillo resistente: gris oscuro si le falta 1 golpe extra
                    ctx.fillStyle = brick.status === 2 ? "#555555" : rowColors[r % rowColors.length];
                } else {
                    ctx.fillStyle = rowColors[r % rowColors.length];
                }
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}
// Dibuja los power-ups que están cayendo
function drawPowerUps() {
    powerUps.forEach(function (p) {
        ctx.beginPath();
        ctx.rect(p.x - 10, p.y - 8, 20, 16);
        ctx.fillStyle = p.type.color;
        ctx.fill();
        ctx.closePath();

        ctx.font = "10px Arial";
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(p.type.label, p.x, p.y + 4);
        ctx.textAlign = "left";
    });
}
// Muestra el puntaje, las vidas, el nivel y los mensajes flotantes
function drawHUD() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "#333333";
    ctx.fillText("Puntaje: " + score, 10, 24);
    ctx.fillText("Vidas: " + lives, canvas.width - 100, 24);
    ctx.fillText("Nivel: " + level + " / " + maxLevel, canvas.width / 2 - 40, 24);

    if (floatMessageTimer > 0) {
        ctx.font = "bold 18px Arial";
        ctx.fillStyle = "#e63946";
        ctx.textAlign = "center";
        ctx.fillText(floatMessage, canvas.width / 2, canvas.height / 2 - 60);
        ctx.textAlign = "left";
    }
}
// Dibuja una capa oscura con texto encima (pausa, transición, game over, victoria)
function drawOverlay(title, subtitle, extraLines) {
    ctx.fillStyle = "rgba(20, 24, 31, 0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px Arial";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 30);

    ctx.font = "16px Arial";
    ctx.fillStyle = "#cfd8e3";
    ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 4);

    if (extraLines) {
        extraLines.forEach(function (line, i) {
            ctx.fillText(line, canvas.width / 2, canvas.height / 2 + 28 + i * 22);
        });
    }

    ctx.textAlign = "left";
}

// Bucle principal
// Actualiza y redibuja el juego según el estado actual (menú, jugando, pausa, etc.)
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === STATE.MENU) {
        drawMenuScreen();
    } else if (gameState === STATE.PLAYING) {
        updateAndDrawGame();
    } else if (gameState === STATE.PAUSED) {
        updateAndDrawGame(true);
        drawOverlay("PAUSA", "Presiona P o haz clic para continuar");
    } else if (gameState === STATE.LEVEL_TRANSITION) {
        updateAndDrawGame(true);
        drawOverlay("¡Nivel " + level + "!", "Prepárate...", ["Clic o Enter para continuar ahora"]);
        transitionTimer--;
        if (transitionTimer <= 0) gameState = STATE.PLAYING;
    } else if (gameState === STATE.GAMEOVER) {
        drawBricks();
        drawHUD();
        drawOverlay("GAME OVER", "Puntaje final: " + score, ["Clic o Enter para volver al menú"]);
    } else if (gameState === STATE.WIN) {
        drawBricks();
        drawHUD();
        drawOverlay("¡GANASTE!", "Puntaje final: " + score, ["Clic o Enter para volver al menú"]);
    }

    requestAnimationFrame(draw);
}
// Dibuja la pantalla del menú inicial con las instrucciones
function drawMenuScreen() {
    ctx.fillStyle = "#eeeeee";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0095DD";
    ctx.font = "bold 40px Arial";
    ctx.fillText("BREAKOUT", canvas.width / 2, canvas.height / 2 - 60);

    ctx.font = "16px Arial";
    ctx.fillStyle = "#333333";
    ctx.fillText("Rompe todos los ladrillos para pasar de nivel", canvas.width / 2, canvas.height / 2 - 20);
    ctx.fillText("Atrapa los power-ups con la barra", canvas.width / 2, canvas.height / 2 + 4);
    ctx.fillText("← → o mouse: mover  |  P: pausa", canvas.width / 2, canvas.height / 2 + 28);

    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#e63946";
    ctx.fillText("Clic o Enter para comenzar", canvas.width / 2, canvas.height / 2 + 70);

    ctx.textAlign = "left";
}
// Dibuja ladrillos/pelota/barra/HUD y, si no está congelado, actualiza la física
function updateAndDrawGame(freeze) {
    drawBricks();
    drawPowerUps();
    drawBall();
    drawPaddle();
    drawHUD();

    if (freeze) return; // en pausa o transición no se actualiza física

    collisionDetection();
    updatePowerUps();
    updateTimers();

    var speedFactor = slowTimer > 0 ? 0.55 : 1;
    // Rebote en los lados
    if (x + dx * speedFactor > canvas.width - ballRadius || x + dx * speedFactor < ballRadius) {
        dx = -dx;
    }
    // Rebote arriba
    if (y + dy * speedFactor < ballRadius) {
        dy = -dy;
    } else if (y + dy * speedFactor > canvas.height - ballRadius) {
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
            // Efecto: el ángulo de rebote depende de dónde golpea la barra
            var hitPos = (x - paddleX) / paddleWidth; // 0 a 1
            var speed = Math.sqrt(dx * dx + dy * dy);
            dx = speed * (hitPos - 0.5) * 2;
        } else {
            lives--;
            if (lives <= 0) {
                gameState = STATE.GAMEOVER;
            } else {
                resetBallAndPaddle();
            }
        }
    }
    // Mueve la barra con teclado
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    // Actualiza la posición de la pelota
    x += dx * speedFactor;
    y += dy * speedFactor;
}
// Arranca el bucle (el juego real comienza cuando el usuario
// hace clic o presiona Enter desde el menú)
buildLevel(level);
draw();