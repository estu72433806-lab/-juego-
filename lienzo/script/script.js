var canvas = document.getElementById("myCanvas");

// Obtiene el contexto de dibujo en 2D del canvas
var ctx = canvas.getContext("2d");


// ===================== CUADRADO ROJO =====================

// Inicia un nuevo trazado o figura
ctx.beginPath();

// Dibuja un rectángulo.
// Parámetros: (posición X, posición Y, ancho, alto)
ctx.rect(20, 40, 50, 50);

// Define el color de relleno del rectángulo (rojo)
ctx.fillStyle = "#FF0000";

// Rellena el rectángulo con el color seleccionado
ctx.fill();

// Finaliza el trazado de la figura
ctx.closePath();


// ===================== CÍRCULO VERDE =====================

// Inicia un nuevo trazado
ctx.beginPath();

// Dibuja un círculo.
// Parámetros:
// 240 = posición X del centro
// 160 = posición Y del centro
// 20 = radio
// 0 = ángulo inicial
// Math.PI * 2 = ángulo final (360°)
// false = sentido horario
ctx.arc(240, 160, 20, 0, Math.PI * 2, false);

// Define el color de relleno (verde)
ctx.fillStyle = "green";

// Rellena el círculo con el color verde
ctx.fill();

// Finaliza el trazado
ctx.closePath();


// ===================== RECTÁNGULO AZUL (SOLO BORDE) =====================

// Inicia un nuevo trazado
ctx.beginPath();

// Dibuja un rectángulo.
// Parámetros: (posición X, posición Y, ancho, alto)
ctx.rect(160, 10, 100, 40);

// Define el color del borde.
// rgba(Rojo, Verde, Azul, Transparencia)
ctx.strokeStyle = "rgba(0, 0, 255, 0.5)";

// Dibuja únicamente el borde del rectángulo
ctx.stroke();

// Finaliza el trazado
ctx.closePath();