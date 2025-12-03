//デバッグのフラグ
const DEBUG = true;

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
let can = document.getElementById("can");
let con = can.getContext("2d");
can.width = CANVAS_W;
can.height = CANVAS_H;
con.imageSmoothingEnabled = false;
con.font = "20px 'Impact'";

//フィールド（仮想画面）
let vcan = document.createElement("canvas");
let vcon = vcan.getContext("2d");
vcan.width = FIELD_W;
vcan.height = FIELD_H;

//カメラの座標
let camera_x = 0;
let camera_y = 0;

//
let gameOver = false;
let score = 0;

//ボスHP
let bossHP = 0;
let bossMHP =0;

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
    if(!gameOver)jiki.update();
}

//描画の処理
function drawAll(){
    vcon.fillStyle = (jiki.damage)?"red" : "black";
    vcon.fillRect(camera_x, camera_y, SCREEN_W, SCREEN_H);
    
    drawObj(star);
    drawObj(tama);
    if(!gameOver)jiki.draw();
    drawObj(teta);
    drawObj(teki);
    drawObj(expl);

    //自機の範囲　０～FIELD_W
    //カメラの範囲　０～(FIELD_W - SCREEN_W)
    camera_x = (jiki.x>>8)/FIELD_W * (FIELD_W - SCREEN_W);
    camera_y = (jiki.y>>8)/FIELD_H * (FIELD_H - SCREEN_H);

    //ボスのHPを表示
    if(bossHP > 0){
        let sz = (SCREEN_W - 20) * bossHP/bossMHP;
        let sz2 = (SCREEN_W - 20);

        vcon.fillStyle = "rgba(255, 0, 0, 0.5)";
        vcon.fillRect(camera_x + 10, camera_y + 10, sz, 10);
        vcon.strokeStyle = "white";
        vcon.strokeRect(camera_x + 10, camera_y + 10, sz2, 10);
    }

    //仮想画面から実際のキャンバスにコピー
    con.drawImage( vcan, camera_x, camera_y, SCREEN_W, SCREEN_H,
        0, 0, CANVAS_W, CANVAS_H);
}

//情報の表示
function putInfo(){
    con.fillStyle = "white";

    if(gameOver){
    let s = "GAME OVER";
    let w = con.measureText(s).width;
    let x = CANVAS_W/2 - w/2;
    let y = CANVAS_H/2 - 20;
    con.fillText(s, x, y);

    s = "Push 'R' key to restart !";
    w = con.measureText(s).width;
    x = CANVAS_W/2 - w/2;
    y = CANVAS_H/2;
    con.fillText(s, x, y);
    }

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
    }
}

//ゲームループ
function gameLoop(){
    /*
    if( rand(0, 10)==1 ){
        let r = rand(0,1);
        teki.push(new Teki(r, rand(0, FIELD_W)<<8, 0, 0, rand(300, 1200)));
    }
    */
    updateAll();
    drawAll();
    putInfo();
}
        

//オンロードでゲーム開始
window.onload = function(){
    gameInit();
    teki.push(new Teki(2, (FIELD_W/2)<<8, 0, 0, 200));
}