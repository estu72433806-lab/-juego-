// Obtiene el canvas
var canvas = document.getElementById("myCanvas");

// Obtiene el contexto 2D
var ctx = canvas.getContext("2d");

// Configuración de la pelota
var ballRadius = 10;
var x = canvas.width / 2;
var y = canvas.height - 30;
var dx = 2;
var dy = -2;

// Configuración de la barra
var paddleHeight = 10;
var paddleWidth = 75;
var paddleX = (canvas.width - paddleWidth) / 2;

// Estado de las teclas
var rightPressed = false;
var leftPressed = false;

// Detecta cuando se presionan o sueltan teclas
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

// Presiona flecha derecha o izquierda
function keyDownHandler(e) {
    if (e.keyCode == 39) {
        rightPressed = true;
    }
    else if (e.keyCode == 37) {
        leftPressed = true;
    }
}

// Suelta flecha derecha o izquierda
function keyUpHandler(e) {
    if (e.keyCode == 39) {
        rightPressed = false;
    }
    else if (e.keyCode == 37) {
        leftPressed = false;
    }
}

// Dibuja la pelota
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Dibuja la barra
function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Actualiza la animación
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas
    drawBall();   // Dibuja la pelota
    drawPaddle(); // Dibuja la barra

    // Rebote en los lados
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }

    // Rebote arriba y abajo
    if (y + dy > canvas.height - ballRadius || y + dy < ballRadius) {
        dy = -dy;
    }

    // Mueve la barra a la derecha
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7;
    }
    // Mueve la barra a la izquierda
    else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    // Actualiza la posición de la pelota
    x += dx;
    y += dy;
}

// Ejecuta la animación cada 10 ms
setInterval(draw, 10);