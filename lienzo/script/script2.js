// Obtiene el canvas
var canvas = document.getElementById("myCanvas");

// Obtiene el contexto 2D
var ctx = canvas.getContext("2d");

// Posición inicial de la pelota
var x = canvas.width / 2;
var y = canvas.height - 30;

// Velocidad en X y Y
var dx = 2;
var dy = -2;

// Dibuja la pelota
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2); // Círculo
    ctx.fillStyle = "#0095DD";         // Color azul
    ctx.fill();                        // Rellenar
    ctx.closePath();                   // Cerrar figura
}

// Actualiza la animación
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas
    drawBall();                                       // Dibuja la pelota
    x += dx;                                          // Mueve en X
    y += dy;                                          // Mueve en Y
}

// Ejecuta la animación cada 10 ms
setInterval(draw, 10);