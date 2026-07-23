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

// Detecta las teclas
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

// Presiona una tecla
function keyDownHandler(e) {
    if (e.keyCode == 39) {
        rightPressed = true;
    }
    else if (e.keyCode == 37) {
        leftPressed = true;
    }
}

// Suelta una tecla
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

// Actualiza el juego
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas
    drawBall();   // Dibuja la pelota
    drawPaddle(); // Dibuja la barra

    // Rebote en los lados
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }

    // Rebote en la parte superior
    if (y + dy < ballRadius) {
        dy = -dy;
    }
    // Verifica la parte inferior
    else if (y + dy > canvas.height - ballRadius) {

        // Rebota si toca la barra
        if (x > paddleX && x < paddleX + paddleWidth) {
            dy = -dy;
        }
        // Fin del juego
        else {
            alert("GAME OVER");
            document.location.reload();
        }
    }

    // Mueve la barra a la derecha
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7;
    }
    // Mueve la barra a la izquierda
    else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    // Actualiza la posición
    x += dx;
    y += dy;
}

// Ejecuta la animación
setInterval(draw, 10);