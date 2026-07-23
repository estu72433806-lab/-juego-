// Obtiene el canvas
var canvas = document.getElementById("myCanvas");

// Obtiene el contexto 2D
var ctx = canvas.getContext("2d");

// Radio de la pelota
var ballRadius = 10;

// Posición inicial
var x = canvas.width / 2;
var y = canvas.height - 30;

// Velocidad en X y Y
var dx = 2;
var dy = -2;

// Dibuja la pelota
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2); // Círculo
    ctx.fillStyle = "#0095DD";                  // Color azul
    ctx.fill();                                // Rellenar
    ctx.closePath();                           // Cerrar figura
}

// Actualiza la animación
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas
    drawBall();                                       // Dibuja la pelota

    // Rebote en los lados izquierdo y derecho
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }

    // Rebote en la parte superior e inferior
    if (y + dy > canvas.height - ballRadius || y + dy < ballRadius) {
        dy = -dy;
    }

    // Actualiza la posición
    x += dx;
    y += dy;
}

// Ejecuta la animación cada 10 ms
setInterval(draw, 10);