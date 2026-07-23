// Obtiene el canvas
var canvas = document.getElementById("myCanvas");

// Obtiene el contexto 2D
var ctx = canvas.getContext("2d");

// Configuración de la pelota
var ballRadius = 10;

// Posición inicial
var x = canvas.width / 2;
var y = canvas.height - 30;

// Velocidad de la pelota
var dx = 2;
var dy = -2;

// Configuración de la barra
var paddleHeight = 10;
var paddleWidth = 75;
var paddleX = (canvas.width - paddleWidth) / 2;

// Estado de las teclas
var rightPressed = false;
var leftPressed = false;

// Configuración de los ladrillos
var brickRowCount = 3;
var brickColumnCount = 5;
var brickWidth = 75;
var brickHeight = 20;
var brickPadding = 10;
var brickOffsetTop = 30;
var brickOffsetLeft = 30;

// Detecta las teclas
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

// Crea la matriz de ladrillos
var bricks = [];
for (c = 0; c < brickColumnCount; c++) {
    bricks[c] = [];
    for (r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 };
    }
}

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
    ctx.arc(x, y, ballRadius, 0, 2 * Math.PI);
    ctx.fillstyle = "#0033FF";
    ctx.fillStroke = "#0033FF";
    ctx.Stroke = "10";
    ctx.fill();
    ctx.closePath();
}

// Dibuja la barra
function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillstyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Dibuja los ladrillos
function drawBricks() {
    for (c = 0; c < brickColumnCount; c++) {
        for (r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status == 1) {
                var brickX = (c * (brickWidth + brickPadding)) + brickOffsetLeft;
                var brickY = (r * (brickHeight + brickPadding)) + brickOffsetTop;

                // Guarda la posición
                bricks[c][r].x = brickX;
                bricks[c][r].y = brickY;

                // Dibuja el ladrillo
                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                ctx.fillStyle = "#0095DD";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

// Detecta colisiones con ladrillos
function collisionDetection() {
    for (c = 0; c < brickColumnCount; c++) {
        for (r = 0; r < brickRowCount; r++) {
            var b = bricks[c][r];

            if (b.status == 1) {
                if (x > b.x && x < b.x + brickWidth &&
                    y > b.y && y < b.y + brickHeight) {

                    dy = -dy;      // Cambia dirección
                    b.status = 0;  // Elimina ladrillo
                }
            }
        }
    }
}

// Actualiza el juego
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas

    drawBricks();          // Dibuja ladrillos
    drawBall();            // Dibuja pelota
    drawPaddle();          // Dibuja barra
    collisionDetection();  // Revisa colisiones

    // Rebote en los lados
    if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }

    // Rebote arriba
    if (y + dy < ballRadius) {
        dy = -dy;
    }

    // Verifica la parte inferior
    else if (y + dy > canvas.height - ballRadius) {

        // Rebota en la barra
        if (x > paddleX && x < paddleX + paddleWidth) {
            if (y = y - paddleHeight) {
                dy = -dy;
            }
        }

        // Fin del juego
        else {
            alert("GAME OVER");
            document.location.reload();
        }
    }

    // Mueve la barra
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7;
    }
    else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    // Actualiza la posición
    x = x + dx;
    y = y + dy;
}

// Ejecuta la animación
setInterval(draw, 10);