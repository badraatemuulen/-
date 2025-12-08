//デバッグのフラグ
const DEBUG = false;

//ゲームスピード(ms)
const GAME_SPEED = 1000/60;

//画面サイズ       （スクリーン＝カメラが捉えている所）
const SCREEN_W = 320;
const SCREEN_H = 320;

//キャンバスサイズ  （キャンバス＝テレビ画面）
const CANVAS_W = SCREEN_W *2;
const CANVAS_H = SCREEN_H *2;

//フィールドサイズ  （フィールド＝サッカー場）
const FIELD_W = SCREEN_W + 120;
const FIELD_H = SCREEN_H + 40;

//星の数
const STAR_MAX = 300;

//キャンバス
let can    = document.getElementById("can");
let con    = can.getContext("2d");
can.width  = CANVAS_W;
can.height = CANVAS_H;
con.imageSmoothingEnabled = false;
con.font   = "20px 'Impact'";

//フィールド（仮想画面）
let vcan    = document.createElement("canvas");
let vcon    = vcan.getContext("2d");
vcan.width  = FIELD_W;
vcan.height = FIELD_H;
vcon.font   = "12px 'Impact'";

//カメラの座標
let camera_x = 0;
let camera_y = 0;

//ゲームオーバー
let gameOver  = false;
let gameClear = false;
let score = 0;
let waveTimer = 0;

//ボスHP
let bossHP  = 0;
let bossMHP = 0;

//星の実体
let star = [];

//キーボードの状態
let key = [];

//オブジェクト達
let teki=[];
let teta=[];
let tama=[];
let expl=[];
let jiki = new Jiki();
//teki[0] = new Teki(75, 200<<8, 200<<8, 0, 0); テスト

//ファイル読み込み
let spriteImage = new Image();
spriteImage.src = "sprite.png";

//ゲーム初期化
function gameInit(){
    for( let i=0; i<STAR_MAX; i++ )star[i] = new Star();
    setInterval( gameLoop, GAME_SPEED );
}

//オブジェクトをアップデート
function updateObj(obj){
    for( let i=obj.length-1; i>=0; i--){
        obj[i].update();
        if(obj[i].kill)obj.splice( i, 1 );
    }
}

//オブジェクトを描画
function drawObj(obj){
    for( let i=0; i<obj.length; i++ )obj[i].draw();
}

//移動の処理
function updateAll(){
    updateObj(star);
    updateObj(tama);
    updateObj(teta);
    updateObj(teki);
    updateObj(expl);
    if(!gameOver && !gameClear) jiki.update();
}

//描画の処理
function drawAll(){
    //背景
    vcon.fillStyle = (jiki.damage)? "red" : "black";
    vcon.fillRect(camera_x, camera_y, SCREEN_W, SCREEN_H);
    
    //各オブジェクト
    drawObj(star);
    drawObj(tama);
    if(!gameOver && !gameClear) jiki.draw();
    drawObj(teta);
    drawObj(teki);
    drawObj(expl);

    //自機の範囲　０～FIELD_W
    //カメラの範囲　０～(FIELD_W - SCREEN_W)
    camera_x = Math.floor((jiki.x>>8)/FIELD_W * (FIELD_W - SCREEN_W));
    camera_y = Math.floor((jiki.y>>8)/FIELD_H * (FIELD_H - SCREEN_H));

    //ボスHPを表示
    if(bossHP > 0){
        let sz = (SCREEN_W - 20) * bossHP/bossMHP;
        let sz2 = (SCREEN_W - 20);

        vcon.fillStyle   = "rgba(255, 0, 0, 0.5)";
        vcon.fillRect(camera_x + 10, camera_y + 10, sz, 10);
        vcon.strokeStyle = "white";
        vcon.strokeRect(camera_x + 10, camera_y + 10, sz2, 10);
    }

    //自機HPを表示
    if(jiki.hp > 0){
        let sz = (SCREEN_W - 20) * jiki.hp/jiki.mhp;
        let sz2 = (SCREEN_W - 20);

        vcon.fillStyle   = "rgba(0, 0, 255, 0.5)";
        vcon.fillRect(camera_x + 10, camera_y + SCREEN_H - 14, sz, 10);
        vcon.strokeStyle = "white";
        vcon.strokeRect(camera_x + 10, camera_y + SCREEN_H - 14, sz2, 10);
    }

    // スコア表示
    vcon.font      = "12px 'Impact'";
    vcon.fillStyle = "white";
    vcon.textAlign = "left";
    vcon.textBaseline = "alphabetic";
    let scoreY = bossHP > 0 ? camera_y + 40 : camera_y + 24;
    vcon.fillText("SCORE " +score, camera_x + 10, scoreY);

    // WAVE表示
    if(waveTimer > 0){
        const text = "WAVE " + (gameWave + 1);

        vcon.font = "40px 'Impact'";
        vcon.textAlign = "center";
        vcon.textBaseline = "middle";

        const x = camera_x + SCREEN_W / 2;
        const y = camera_y + SCREEN_H / 2;

        vcon.lineWidth = 4;
        vcon.strokeStyle = "black";
        vcon.strokeText(text, x, y);

        vcon.fillStyle = "white";
        vcon.fillText(text, x, y);
    }


    //GAME OVER/CLEAR表示
    if (gameOver || gameClear) {
        vcon.font = "40px 'Impact'";
        vcon.textAlign = "center";
        vcon.textBaseline = "middle";
        vcon.fillStyle = gameOver ? "red" : "yellow";
        const msg = gameOver ? "GAME OVER" : "GAME CLEAR";
        
        vcon.fillText(msg, camera_x + SCREEN_W/2, camera_y + SCREEN_H/2 - 20);

        //サブメッセージ（Press R）
        vcon.font = "20px 'Impact'";
        vcon.textAlign = "center";
        vcon.textBaseline = "middle";

        vcon.strokeStyle = "black";
        vcon.lineWidth = 4;
        vcon.strokeText("Press R to restart", camera_x + SCREEN_W/2, camera_y + SCREEN_H/2 + 20);

        vcon.fillStyle = "white";
        vcon.fillText("Press R to restart", camera_x + SCREEN_W/2, camera_y + SCREEN_H/2 + 20);
    }

    //vcan → conへコピー
    con.drawImage(vcan, camera_x, camera_y, SCREEN_W, SCREEN_H, 0, 0, CANVAS_W, CANVAS_H);
}

//情報の表示
function putInfo(){
    if(DEBUG){
        con.font = "20px 'Impact'";
        con.fillStyle = "white";
        con.fillText("Tama:" + tama.length, 20, 20);
        con.fillText("Enemy:" + teki.length, 20, 40);
        con.fillText("Teta:" + teta.length, 20, 60);
        con.fillText("Expl:" + expl.length, 20, 80);
        con.fillText("X:" + (jiki.x>>8), 20, 100);
        con.fillText("Y:" + (jiki.y>>8), 20, 120);
        con.fillText("HP:" + jiki.hp, 20, 140);
        con.fillText("SCORE:" + score, 20, 160);
        con.fillText("COUNT:" + gameCount, 20, 180);
        con.fillText("WAVE:" + gameWave, 20, 200);
        con.fillText("ROUND:" + gameRound, 20, 220);
    }
}

let gameCount = 0;
let gameWave  = 0;
let gameRound = 0;

let starSpeed = 100;
let starSpeedReq = 100;

//ゲームループ
function gameLoop(){
    if(!gameOver && !gameClear){
        if(waveTimer > 0) waveTimer--;

        gameCount++;
        if(starSpeedReq > starSpeed) starSpeed++;
        if(starSpeedReq < starSpeed) starSpeed--;
        
        if(gameWave == 0){
            if(waveTimer === 0){
                if(rand(0, 15) == 1){
                    teki.push(new Teki(0, rand(0, FIELD_W)<<8, 0, 0, rand(300, 1200)));
                }
            }
            if(gameCount > 60 * 20){
                gameWave++;
                gameCount = 0;
                starSpeedReq = 200;
                waveTimer = 120;
            }
        }
        if(gameWave == 1){
            if(waveTimer === 0){
                if(rand(0, 15) == 1){
                    teki.push(new Teki(1, rand(0, FIELD_W)<<8, 0, 0, rand(300, 1200)));
                }
            }
            if(gameCount > 60 * 20){
                gameWave++;
                gameCount = 0;
                starSpeedReq = 100;
                waveTimer = 120;
            }
        }
        if(gameWave == 2){
            if(waveTimer === 0){
                if(rand(0, 10) == 1){
                    let r = rand(0, 1);
                    teki.push(new Teki(r, rand(0, FIELD_W)<<8, 0, 0, rand(300, 1200)));
                }
            }
            if(gameCount > 60 * 20){
                gameWave++;
                gameCount = 0;
                teki.push(new Teki(2, (FIELD_W/2)<<8, -(70<<8), 0, 200));
                starSpeedReq = 600;
                waveTimer = 120;
            }
        }
        /*
        if(gameWave == 3){
            
            if(teki.length == 0){
                gameWave = 0;
                gameCount = 0;
                gameRound++;
                starSpeedReq = 100;
            }
        }*/
        
        updateAll();
    }
    drawAll();
    putInfo();
}
        

//オンロードでゲーム開始
window.onload = function(){
    gameInit();
}