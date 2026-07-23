// Obtiene el canvas
var canvas = document.getElementById("myCanvas");

// Obtiene el contexto 2D
var ctx = canvas.getContext("2d");

// Configuración de la pelota
var ballRadius = 10;
var x = canvas.width/2;
var y = canvas.height-30;
var dx = 2;
var dy = -2;

// Configuración de la barra
var paddleHeight = 10;
var paddleWidth = 75;
var paddleX = (canvas.width-paddleWidth)/2;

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

// Crea la matriz de ladrillos
var bricks = [];
for(c=0; c<brickColumnCount; c++) {
    bricks[c] = [];
    for(r=0; r<brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0 };
    }
}

// Detecta las teclas
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

// Presiona una tecla
function keyDownHandler(e) {
    if(e.keyCode == 39) {
        rightPressed = true;
    }
    else if(e.keyCode == 37) {
        leftPressed = true;
    }
}

// Suelta una tecla
function keyUpHandler(e) {
    if(e.keyCode == 39) {
        rightPressed = false;
    }
    else if(e.keyCode == 37) {
        leftPressed = false;
    }
}

// Dibuja la pelota
function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI*2);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Dibuja la barra
function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height-paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#0095DD";
    ctx.fill();
    ctx.closePath();
}

// Dibuja los ladrillos
function drawBricks() {
    for(c=0; c<brickColumnCount; c++) {
        for(r=0; r<brickRowCount; r++) {
            var brickX = (c*(brickWidth+brickPadding))+brickOffsetLeft;
            var brickY = (r*(brickHeight+brickPadding))+brickOffsetTop;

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

// Actualiza el juego
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Limpia el canvas

    drawBricks(); // Dibuja ladrillos
    drawBall();   // Dibuja pelota
    drawPaddle(); // Dibuja barra

    // Rebote en los lados
    if(x + dx > canvas.width-ballRadius || x + dx < ballRadius) {
        dx = -dx;
    }

    // Rebote arriba
    if(y + dy < ballRadius) {
        dy = -dy;
    }

    // Verifica la parte inferior
    else if(y + dy > canvas.height-ballRadius) {

        // Rebota en la barra
        if(x > paddleX && x < paddleX + paddleWidth) {
           if(y = y-paddleHeight){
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
    if(rightPressed && paddleX < canvas.width-paddleWidth) {
        paddleX += 7;
    }
    else if(leftPressed && paddleX > 0) {
        paddleX -= 7;
    }

    // Actualiza la posición
    x += dx;
    y += dy;
}

// Ejecuta la animación
setInterval(draw, 10);