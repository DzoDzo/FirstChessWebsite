import { whiteturn} from "./JS.js";
import {constructFEN} from "./JS.js";
import {squarearray} from "./JS.js";
import {showMessage} from "./JS.js";
import {setWhiteTurn} from "./JS.js";
import {fillallpieces} from "./JS.js";
import {draganddrop} from "./JS.js";
import {setlastmove} from "./JS.js";
import {fenarray} from "./JS.js";
import {movehistory} from "./JS.js";
import {boardsquares} from "./JS.js";
import {colorcheck} from "./JS.js";
import {GetMoves} from "./JS.js";
import {isCheck} from "./JS.js";
import {getopposingmoves} from "./JS.js";

let minslider=document.getElementById("MinTimeRange");
let minvalue=document.getElementById("mintimevalue");
let secslider=document.getElementById("Increment");
let secvalue=document.getElementById("secvalue");
let stockfishdepth;
export function getstockfishdepth(){
    return stockfishdepth;
}
function setdepth(depth)
{
    stockfishdepth=depth;
}
import {IsCheckMateorDraw} from "./JS.js";
//lt function sliderlogic()
// {
export default function sliderlogic()
{
    let popup=document.getElementById("timecontrolpopup");
    popup.style.display="block";

    minvalue.innerHTML=minslider.value;
    minslider.oninput=function()
    {
        minvalue.innerHTML=this.value;
        let percentage=(this.value - this.min)/(this.max - this.min)* 100;
        minslider.style.background=`linear-gradient(90deg, lightgreen ${percentage}%, gray ${percentage}%)`;
    }
    secvalue.innerHTML=secslider.value;
    console.log(secslider.value);
    secslider.oninput=function()
    {
        secvalue.innerHTML=this.value;
        let percentage=(this.value - this.min)/(this.max - this.min)* 100;
        secslider.style.background=`linear-gradient(90deg, lightgreen ${percentage}%, gray ${percentage}%)`;
    }
    let applybtn=document.getElementById("Apply settings");
    let feninput=document.getElementById("feninput");
    let numberinput=document.getElementById("number");

    applybtn.addEventListener("click",function(e)
    {
       let fenRegex=/^([rnbqkpRNBQKP1-8]{1,8}\/){7}[rnbqkpRNBQKP1-8]{1,8} (w|b) ([KQkq\-]{0,4}) ([-a-h][1-8]|-) (\d+) (\d+)$/;//good enough ama ne bash :/
       if(!fenRegex.test(feninput.value))
       {
            alert("The FEN string is incorrectly formatted.");
          return;
       }
        popup.style.display="none";
        setuptimers(minslider.value,secslider.value);
        constructfromFEN(feninput.value);
        fillallpieces();
        draganddrop();
        setdepth(numberinput.value);
        applystockfish();
        geteval(fenarray[fenarray.length-1],function (evaluation,lines){
            evalbarlogic(evaluation,lines);
        });
    });
    let setdefaultfen=document.getElementById("setdefaultfen");
    setdefaultfen.addEventListener("click",function ()
    {
        feninput.value="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    });
    let clear=document.getElementById("clearlocalstorage");
    clear.addEventListener("click",function ()
    {
        localStorage.clear();
        location.reload();
    });
}
function applystockfish(){
    let selected=document.querySelector('input[name="choices"]:checked').value;
    let toplines=document.getElementById("toplines");
    let svg=document.getElementById("svg-overlay")
    console.log(selected);
    if(selected)
    {
        if(selected==="Choice3")
        {
            let evalbar=document.getElementById("evalbar");
            evalbar.style.display="none";
            toplines.style.display="none"
            svg.style.display="none";

        }
        else if(selected==="Choice2")
        {
            //let numberchoice=document.getElementById("number").value;
            console.log("VALUE: "+getstockfishdepth());
            toplines.style.display="none"
            svg.style.display="none";
            setdepth(getstockfishdepth());
        }

    }


}
function oncheckstockfish()
{
    let choice3=document.getElementById("choice3");
    const numberInput = document.getElementById("number");
    if(choice3)
    {
        if(choice3.checked===true)
        {
            numberInput.disabled=true;
            numberInput.required=false;
            numberInput.value="";
        }

        choice3.addEventListener("change",function ()
        {
            numberInput.disabled=true;
            numberInput.required=false;
            numberInput.value="";
        });
        let choice2=document.getElementById("choice2");
        let choice1=document.getElementById("choice1");
        choice2.addEventListener("change",function ()
        {
            numberInput.disabled=false;
            numberInput.value=1;
            console.log((numberInput.required)?"requiered":"notrequiered");

        })
        choice1.addEventListener("change",function ()
        {
            numberInput.disabled=false;
            numberInput.value=1;
            numberInput.required=true;
        })
    }

}
oncheckstockfish();
let whiteincrement;
console.log("whiteincrement value "+whiteincrement);
let blackincrement;
console.log("blackincrement value "+blackincrement);
let whiteint;
let blackint;
export let interval;

function setuptimers(time,increment)
{
    let wtime=time * 60;
    let btime=time * 60;
    let whitetimer=document.getElementById("white-timer");
    let blacktimer=document.getElementById("black-timer");
    whitetimer.innerHTML=formatTime(wtime);
    blacktimer.innerHTML=formatTime(btime);
    whiteincrement=parseInt(increment);
    blackincrement=parseInt(increment);

    if(whiteint)clearInterval(whiteint);
    if(blackint)clearInterval(blackint);
    let flag=true;
    whiteint=setInterval(()=>{
        if(whiteturn)
        {
            wtime=reformatTime(whitetimer.innerHTML);
            wtime--;
            checkiftimeout(wtime);
            UpdateStyle(time,wtime,whitetimer);
            whitetimer.innerHTML=formatTime(wtime);
        }

    },1000)
    blackint=setInterval(()=>{
        if(!whiteturn)
        {
            btime=reformatTime(blacktimer.innerHTML);
            btime--;
            checkiftimeout(btime);
            UpdateStyle(time,btime,blacktimer);
            blacktimer.innerHTML=formatTime(btime);
        }
    },1000)

}
function restarttimers(time)
{
    let whitetimer=document.getElementById("white-timer");
    let blacktimer=document.getElementById("black-timer");
    if(whiteint)clearInterval(whiteint);
    if(blackint)clearInterval(blackint);
    let flag=true;
    let wtime;
    let btime;
    whiteint=setInterval(()=>{
        if(whiteturn)
        {
            wtime=reformatTime(whitetimer.innerHTML);
            wtime--;
            checkiftimeout(wtime);
            UpdateStyle(time,wtime,whitetimer);
            whitetimer.innerHTML=formatTime(wtime);
        }

    },1000)
    blackint=setInterval(()=>{
        if(!whiteturn)
        {
            btime=reformatTime(blacktimer.innerHTML);
            btime--;
            checkiftimeout(btime);
            UpdateStyle(time,btime,blacktimer);
            blacktimer.innerHTML=formatTime(btime);
        }
    },1000)
}
export function updateintervals(pieceColor)//koja boja sega mu zavrshila redo
{
    if(pieceColor==="white")
    {
        let whiteclock=document.getElementById("white-timer");
        let wtime=reformatTime(whiteclock.innerHTML);
        //console.log(wtime+" vs "+whiteclock.innerHTML)
        wtime+=whiteincrement;
        //console.log("wtime after adding incremen "+wtime)
        whiteclock.innerHTML=formatTime(wtime);
    }
    if(pieceColor==="black")
    {
        let blackclock=document.getElementById("black-timer");
        let btime=reformatTime(blackclock.innerHTML);
        btime=btime+blackincrement;
        blackclock.innerHTML=formatTime(btime);
    }
}
function checkiftimeout(time)
{
    let color=(whiteturn===true)?"white":"Black";
    if(time===0)
    {
        let pieces=constructFEN(squarearray).split(" ")[0];
        let wb=pieces.split("").filter(char=>char==="B").length;
        let bb=pieces.split("").filter(char=>char==="b").length;
        let wp=pieces.split("").filter(char=>char==="P").length;
        let bp=pieces.split("").filter(char=>char==="p").length;
        let wk=pieces.split("").filter(char=>char==="N").length;
        let bk=pieces.split("").filter(char=>char==="n").length;
        let wr=pieces.split("").filter(char=>char==="R").length;
        let br=pieces.split("").filter(char=>char==="r").length;
        let wq=pieces.split("").filter(char=>char==="Q").length;
        let bq=pieces.split("").filter(char=>char==="q").length;
        if(whiteturn)
        {
            if(bb+bk<=1&&bp+bq+br===0)//belio mu snema vrema ama crnio nema dovolno shejove(kral i kon ili kraj i lovec)
            {
                showMessage("DRAW");
            }
            else showMessage("BLACK WINS")
        }
        else{
            if(wb+wk<=1&&wq+wr+wp===0)
            {
                showMessage("DRAW");
            }
            else showMessage("WHITE WINS")
        }
        clearIntervals();
        let img=Array.from(document.getElementsByTagName("img"));
        img.forEach(pic=> {
            pic.setAttribute('draggable', "false"); // Make the piece draggable
        });
    }
}
function constructfromFEN(feninput)
{
    console.log("construct from fen sees", feninput)
    let fenpieces=feninput.split(" ")[0];
    let fenturn=feninput.split(" ")[1];
    let fencastle=feninput.split(" ")[2];
    let fenpenpassat=feninput.split(" ")[3];
    let halfmoves=feninput.split(" ")[4];
    let fenturns=feninput.split(" ")[5];
    let i=0;
    for(let char of fenpieces)
    {

        if(char.toLowerCase()==="p")
        {
            squarearray[i].piecetype="pawn";
            squarearray[i].piececolor=(char==="p")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;

        }
        else if(char.toLowerCase()==="r")
        {
            squarearray[i].piecetype="rook";
            squarearray[i].piececolor=(char==="r")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;
        }
        else if(char.toLowerCase()==="q")
        {
            squarearray[i].piecetype="queen";
            squarearray[i].piececolor=(char==="q")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;
        }
        else if(char.toLowerCase()==="n")
        {
            squarearray[i].piecetype="knight";
            squarearray[i].piececolor=(char==="n")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;
        }
        else if(char.toLowerCase()==="b")
        {
            squarearray[i].piecetype="bishop";
            squarearray[i].piececolor=(char==="b")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;
        }
        else if(char.toLowerCase()==="k")
        {
            squarearray[i].piecetype="king";
            squarearray[i].piececolor=(char==="k")?"black":"white";
            squarearray[i].pieceId=squarearray[i].piecetype+ squarearray[i].squareid;
            i++;
        }
        else if(char!=="/")
        {
            let pasti=i;
            char=parseInt(char);
            for(i;i<pasti+char;i++)
            {
                squarearray[i].piecetype="blank";
                squarearray[i].piececolor="blank";
                squarearray[i].pieceId="blank";
            }
        }

    }
    setWhiteTurn((fenturn==="w"));// mora taka oti si go lada java
    squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="white")).hasmoved=true;
    squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="black")).hasmoved=true;
    for (let j=0;j<fencastle.length;j++)
    {
        if(fencastle[j]==="-")
        {
            break;
        }
        if(fencastle[j]==="K")
        {
            console.log("entered kingside for white "+fencastle[j],fencastle);
            squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="white")).hasmoved=false;
            squarearray.find((element)=>(element.squareid==="h1")).hasmoved=false;
        }
        if(fencastle[j]==="Q")
        {
            squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="white")).hasmoved=false;
            squarearray.find((element)=>(element.squareid==="a1")).hasmoved=false;
        }
        if(fencastle[j]==="k")
        {
            squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="black")).hasmoved=false;
            squarearray.find((element)=>(element.squareid==="h8")).hasmoved=false;
        }
        if(fencastle[j]==="q")
        {
            squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="black")).hasmoved=false;
            squarearray.find((element)=>(element.squareid==="a8")).hasmoved=false;
        }
    }
    if(fenpenpassat!=="-")
    {
        let rank=parseInt(fenpenpassat.charAt(1));
        let file=fenpenpassat.charAt(0);
        if(rank===6)
        {
            setlastmove(file+7,file+5,"pawn","black");
        }
        else if(rank===3)
        {
            setlastmove(file+2,file+4,"pawn","white");
        }
    }
    fenarray.push(feninput);
}

function UpdateStyle(time,curtime, clockElement) {
    let dangertime=(time>1)?60:20; // Time in seconds, adjust as needed

    if (curtime <=dangertime) {
        clockElement.classList.add("low-time");
    } else {
        clockElement.classList.remove("low-time");
    }
}
export function clearIntervals()
{
    clearInterval(blackint);
    clearInterval(whiteint);
}
function formatTime(seconds){
    let mins=Math.floor(seconds / 60);
    let secs=seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
function reformatTime(time)
{
    let minutes=parseInt(time.split(":")[0]);
   // console.log("reformat minutes: "+minutes);
    let seconds=parseInt(time.split(":")[1]);
   // console.log("reformat seconds: "+seconds);
   // console.log("reformat returns the value "+(minutes*60+seconds))
    return (minutes*60+seconds);
}
export function MoveSound() {
    let move=document.getElementById("move");
    move.play();
}

// Function to play the capture sound
export function CaptureSound() {
    let capture=document.getElementById("capture");
    capture.play();
}

// Function to play the check sound
export function CheckSound() {
    let check=document.getElementById("check");
    check.play();
}

// Function to play the checkmate sound
export function CheckmateSound() {
    let gameend=document.getElementById("gameend");
    gameend.play();
}
export function CastleSOund(){
    let castle=document.getElementById("castle")
    castle.play();
}
export function PromoteSound()
{
    let promote=document.getElementById("promote");
    promote.play();
}
export function geteval(fen,callback)//cllback za funkcijata da se izvrshe od ka ke ni vrate vrednost bach stockfish
{
    if(getstockfishdepth()==="")//da ne mee najneefikasnio kod na sveto
        return;
    console.log("getstockfishdepth(): "+getstockfishdepth());
    var engine=new Worker("./node_modules/stockfish/src/stockfish-nnue-16-single.js");//worker von redno da rab so info u js
    let evaluation=[]; //na eval se bune?????,tie se za moznite "lines"(linii)
    let score;
    let lines=[];
    engine.onmessage=function (e) //on message e ka ni prakje workero nekoo rab
    {
        let message=e.data; //format: info depth 20 {dlabochina} seldepth 25 multipv 1 {analizira eden line i taj e najdobar}
        // score cp 34 {poeni pawn/100} nodes 15000 nps 1000000 pv e2e4 e7e5 d2d4 {najdobrio line so go glede}
        //na info depth 10 ke gazastanam rade
        if(message.startsWith("info depth "+getstockfishdepth()))//nee realno kak ima  tkava funkcija
        {
            let multipvindex=message.indexOf("multipv");//ja vadme multipv vrednosta
            if(multipvindex!==-1)
            {
                let multipv=parseInt(message.slice(multipvindex).split(" ")[1]);
                //console.log("multipv index is "+multipvindex);
                let scoreindex=message.indexOf("score cp")//taka mora u sluchaj na mat u idniinta
                if(scoreindex!==-1)
                {
                    score=parseInt(message.slice(scoreindex).split(" ")[2])/100;//oti nele senti pawn score
                    score=(whiteturn)?score:score*-1;
                    evaluation[multipv-1]=score;//dodavme taj score za taj line
                    //evaluation.push(score);
                }
                else { //znachi mat
                    scoreindex=message.indexOf("score mate");
                    score=parseInt(message.slice(scoreindex).split(" ")[2]);//mat u klk
                    //score=Math.abs(score); //mosh i nemora posle ke dzirname

                    score=(whiteturn)?score:score*-1;
                    console.log("Score entered in mate is: "+score)//taka se pretsstvavavavava
                    evaluation[multipv-1]="#"+score;
                    //evaluation.push("#"+score);
                }
                let pvindex=message.indexOf(" pv ");
                if(pvindex!==-1)
                {
                    /*let pv=message.slice(pvindex+4).split(" ");*/
                    let pv=message.slice(pvindex+4).split(" ");
                    console.log("pv= "+pv);//makte e oti ima samo eden possible move
                    lines[multipv-1]=pv;
                    let color=(whiteturn)?"black":"white";
                    if(evaluation.length===3||evaluation.length===getopposingmoves(color,squarearray).length)
                    {
                        callback(evaluation,lines);
                    }
                }
            }

        }
    }
    engine.postMessage("uci");
    engine.postMessage("isready");
    engine.postMessage("ucinewgame");
    engine.postMessage("setoption name multipv value 3");
    engine.postMessage("position fen "+fen);
    engine.postMessage("go depth "+getstockfishdepth()); //chisto komunikacija us enhgineo

}
export function evalbarlogic(evaluation, lines)
{
    let blackBar = document.querySelector(".blackbar");
    let blackBarHeight = 50 - (evaluation[0]/15)*100;
    blackBarHeight = blackBarHeight>100 ? (blackBarHeight=100) : blackBarHeight;
    blackBarHeight = blackBarHeight<0 ? (blackBarHeight=0) : blackBarHeight;
    let threadrows=document.getElementsByTagName("tr");
    console.log("lines of nula= "+lines[0]," line is "+typeof lines[0]);
    let strink=lines[0].toString().split(",")[0];
    console.log("strink "+strink);
    addlines(strink);
    for(let thredrow of threadrows)
    {
        thredrow.classList.remove("blackwinningline");
    }
    if(evaluation[0].toString().includes("#-"))
        blackBarHeight=100;
    else if(evaluation[0].toString().includes("#"))
        blackBarHeight=0;

    blackBar.style.height = blackBarHeight + "%";
    let evalNum = document.querySelector(".evalNum");
    evalNum.innerHTML = evaluation[0];
    for(let i=0;i<evaluation.length;i++)
    {
        let evalvalue=document.getElementById("eval"+(i+1));//na eval se bune pak??????????
        evalvalue.innerHTML=evaluation[i];
        let line=document.getElementById("line"+(i+1));
        line.innerHTML=lines[i];
        let thredrow=document.querySelectorAll("tr")[i];
        if(evaluation[i]<0)
        {
            thredrow.classList.add("blackwinningline");
        }
        if(evaluation[i].toString().includes("#")&&parseInt(evaluation[i].slice(1))<0)//mora to tostring ot javascript
        {
            thredrow.classList.add("blackwinningline");
        }

    }
}
setupremoveimage();
function showbestmove(evaluation,lines)
{
    let strink=lines[0].toString().split(",")[0];
    let startsquareid=strink.slice(0,2);
    console.log("showbestmove starsquareid= "+startsquareid);
    let targetsquareid=strink.slice(-2);
    console.log("showbestmove targetsquareid= "+targetsquareid);
    let startsquare=boardsquares[(8-parseInt(startsquareid.charAt(1)))*8+(startsquareid.charCodeAt(0)-97)];
    let targetsquare=boardsquares[(8-parseInt(targetsquareid.charAt(1)))*8+(targetsquareid.charCodeAt(0)-97)];
    startsquare.classList.add("hintsquare");
    targetsquare.classList.add("hintsquare");
    setTimeout(function () {
        startsquare.classList.remove("hintsquare");
        targetsquare.classList.remove("hintsquare");
    }, 5000);

}
function handleFileUpload(ev, key) {
    let file=ev.target.files[0];
    if (file){
        let reader=new FileReader(); // Async read for the selected file
        reader.onload=function(e) {
            let base64String=e.target.result;//base64 enkodiranto od readero dole
            if(typeof base64String==="string"){ //oti error vade
                localStorage.setItem(key, base64String);//key po so ke go terme
                let newImg=document.createElement("img");
                newImg.src=base64String;
                newImg.alt=`${key} image`;
                //newImg.style.maxWidth="100%";
                let parentDiv=ev.target.parentElement;//customize container
                let oldImg=parentDiv.querySelector("img");
                parentDiv.replaceChild(newImg, oldImg);
                oldImg.src=localStorage.getItem(key);


            } else {
                console.error("FileReader result is not a string!");
            }
        }
        reader.readAsDataURL(file); //onload posla tava ke se povika taka treba oti goare tava e eventlostener
    }


}
function setupfiles(){

    let cbi=document.getElementById("chessboardinput");
    if(cbi)
        cbi.addEventListener("change", function(ev) {
        handleFileUpload(ev,"chessboard");
    });
    let bpi=document.getElementById("blackpawninput");
    if(bpi)
    bpi.addEventListener("change", function(ev) {
        handleFileUpload(ev,"blackpawn");
    });
    let bri=document.getElementById("blackrookinput");
    if(bri)
    bri.addEventListener("change", function(ev) {
        handleFileUpload(ev, "blackrook");
    });
    let bbi=document.getElementById("blackbishopinput");
    if(bbi)
        bbi.addEventListener("change", function(ev) {
        handleFileUpload(ev, "blackbishop");
    });
    let bni = document.getElementById("blackknightinput");
    if (bni) {
        bni.addEventListener("change", function(ev) {
            handleFileUpload(ev, "blackknight");
        });
    }
    let bki = document.getElementById("blackkinginput");
    if (bki) {
        bki.addEventListener("change", function(ev) {
            handleFileUpload(ev, "blackking");
        });
    }
    let bqi = document.getElementById("blackqueeninput");
    if (bqi) {
        bqi.addEventListener("change", function(ev) {
            handleFileUpload(ev, "blackqueen");
        });
    }

    let wpi = document.getElementById("whitepawninput");
    if (wpi) {
        wpi.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whitepawn");
        });
    }

    let wri = document.getElementById("whiterookinput");
    if (wri) {
        wri.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whiterook");
        });
    }

    let wbi = document.getElementById("whitebishopinput");
    if (wbi) {
        wbi.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whitebishop");
        });
    }

    let wni = document.getElementById("whiteknightinput");
    if (wni) {
        wni.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whiteknight");
        });
    }
    let wki = document.getElementById("whitekinginput");
    if (wki) {
        wki.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whiteking");
        });
    }
    let wqi = document.getElementById("whitequeeninput");
    if (wqi) {
        wqi.addEventListener("change", function(ev) {
            handleFileUpload(ev, "whitequeen");
        });
    }
}
setupfiles();
export function getImage(key, defaultSrc) { //ili default ili ak ima neshto na taj key key slikta ja vrakje
    const storedImage = localStorage.getItem(key);
    return storedImage ? storedImage : defaultSrc;
}
function setupremoveimage()
{
    let fileinputs=document.querySelectorAll("input[type='file']");
    for (let file of fileinputs)
    {
        let parentelement=file.parentElement;
        let inputid=parentelement.querySelector("input").id;
        let key=inputid.split("input")[0];
        let removebutton=parentelement.querySelector("button");
        removebutton.addEventListener("click", function()
        {
            localStorage.removeItem(key);
        })

    }
}
function setuppreviewimages()
{
    let imgs=document.querySelectorAll(".customizecontainer img");
    for (let img of imgs)
    {
        let oldsrc=img.src;
        let parentelement=img.parentElement;
        let inputid=parentelement.querySelector("input").id;
        let key=inputid.split("input")[0];
        img.src=getImage(key,oldsrc);


    }
}
setuppreviewimages();
function setupundo()
{
    let undobutton=document.getElementById("undo");
    undobutton.addEventListener("click",function(){
        if(fenarray.length>1)
        {
            let svg = document.getElementById("svg-overlay");
            while(svg.lastElementChild&& svg.lastElementChild.tagName.toLowerCase() !== 'defs')
            {
                if (svg.lastElementChild ) {
                    svg.removeChild(svg.lastElementChild);
                }
                //svg.removeChild(svg.lastChild);
            }
            restarttimers(minslider.value);
            if(document.getElementById("white-timer").innerHTML==="0:00")
            {
                let previncrement=whiteincrement;
                console.log("white timer entered, previncrement "+previncrement)

                whiteincrement=10;
                updateintervals("white");
                whiteincrement=previncrement;
                alert("???");
            }
            if(document.getElementById("black-timer").innerHTML==="0:00")
            {
                let previncrement=blackincrement;
                console.log("black timer entered, previncrement "+previncrement)
                blackincrement=10;
                updateintervals("black");
                blackincrement=previncrement;
                alert("???");
            }
           if(!whiteturn)
           {
               let kingpiece=squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="black"));
               let squareid=kingpiece.squareid;
               let kingsquare=boardsquares[(8-parseInt(squareid.charAt(1)))*8+(squareid.charCodeAt(0)-97)];
               kingsquare.classList.remove("checked");
           }
           else{
               let kingpiece=squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor==="white"));
               let squareid=kingpiece.squareid;
               let kingsquare=boardsquares[(8-parseInt(squareid.charAt(1)))*8+(squareid.charCodeAt(0)-97)];
               kingsquare.classList.remove("checked");
           }

            undobutton.disabled=false;
            clearboardpieces();
            fenarray.pop();
            constructfromFEN(fenarray[fenarray.length-1]);
            removefromjail();
            colorcheck("black",squarearray);//најефикасен мој код
            colorcheck("white",squarearray);
            geteval(fenarray[fenarray.length-1],function (evaluation,lines)//kak taj daa poispraven
            {
                console.log("geteval vo caslte drop triggered")
                evalbarlogic(evaluation,lines);
            });
            fenarray.pop();
            movehistory.pop();
            fillallpieces();
            draganddrop();
            clearprevmove();
        }
        else
        {

            alert("Смиранко");

        }


    })

}
setupundo();

function clearboardpieces() {
    let pieces = document.querySelectorAll(".piece");
    pieces.forEach(function(piece) {
        piece.remove(); // Remove the entire piece div, not just the img
    });
}
export function addlastmove()
{
    /*lastmove = {
        startingsquareid: originalSquareId,
        targetsquareid: targetSquare.id,
        piecetype: pieceType,
        piececolor: pieceColor,
        piececapture: targetSquareData.piecetype
    };*/
    let lastmove=movehistory[movehistory.length-1];
    console.log("lastmove ",lastmove)
    let pastmovediv=document.getElementById("pastmoves");
    let move=document.createElement("div");
    if(pastmovediv.children.length%3===0)
    {
        let numbering=document.createElement("div");
        numbering.classList.add("numbering");
        numbering.innerHTML=(Math.floor(pastmovediv.children.length/3)+1).toString()+".";
        pastmovediv.appendChild(numbering);
    }
    if(lastmove.startingsquareid)
    {
        move.innerHTML+=standardnotation(lastmove);
        pastmovediv.appendChild(move);
    }


}
function standardnotation(lastmove)
{
    let notation=""
    if(lastmove.piecetype==="knight")
        notation+="N";
    if(lastmove.piecetype==="bishop")
        notation+="B";
    if(lastmove.piecetype==="queen")
        notation+="Q";
    if(lastmove.piecetype==="rook")
        notation+="R";
    if(lastmove.piecetype==="king")
        notation+="K";
    if(lastmove.piecetype!=="king"&&isambigous(lastmove.piecetype,lastmove.targetsquareid)&&lastmove.piecetype!=="pawn")
    {
        console.log("is ambigious");
        notation+=lastmove.startingsquareid.charAt(0);
    }
    if(lastmove.piececapture!=="blank")
    {
        if(lastmove.piecetype==="pawn")
        {
            notation+=lastmove.startingsquareid.charAt(0);
        }
        notation+="x";
    }
    notation+=lastmove.targetsquareid;
    if(isCheck("white",squarearray)||isCheck("black",squarearray))
    {
        console.log(isCheck("white",squarearray)?"whitecheck lastmove":"blacheck lastmove")
        if(IsCheckMateorDraw("white",squarearray)||IsCheckMateorDraw("black",squarearray))
        {
            notation+="#";
        }
        else{
            notation+="+";
        }

    }

    console.log("last move piece apture is "+lastmove.piececapture)
    if(lastmove.piececapture==="kingside")
    {
        console.log("kingside entered")
        notation="O-O";
    }
    if(lastmove.piececapture==="queenside")
    {notation="O-O-O";}
    return notation;
}
function isambigous(piecetype,targetsquareid)
{
    let color =squarearray.find((element)=>(element.squareid===targetsquareid)).piececolor;//boja na parcal
    let temparray=structuredClone(squarearray);
    let piece=temparray.find((element)=>(element.squareid===targetsquareid));
    piece.piececolor=(color==="white")?"black":"white";
    let moves=GetMoves(targetsquareid,temparray);
    for(let squareid of moves)
    {
        let object=squarearray.find((element)=>(element.squareid===squareid));
        if(object.piecetype===piece.piecetype)
            return true;
    }
    return false;
}
function addlines(strink) {

    let startsquareid = strink.slice(0, 2);
    console.log("starsquareid "+startsquareid);
    let targetsquareid="";
    if(strink.length===4)
        targetsquareid = strink.slice(-2);
    if(strink.length===5)
        targetsquareid = strink.slice(2,4);
    console.log("targetsquareid "+targetsquareid);


    let startsquare = boardsquares[(8 - parseInt(startsquareid.charAt(1))) * 8 + (startsquareid.charCodeAt(0) - 97)];
    let targetsquare = boardsquares[(8 - parseInt(targetsquareid.charAt(1))) * 8 + (targetsquareid.charCodeAt(0) - 97)];
    console.log("startsquare:", startsquare);
    console.log("targetsquare:", targetsquare);
    let startsquarecoor = coordinates(startsquare);
    let targetsquarecoor = coordinates(targetsquare);
    let svg = document.getElementById("svg-overlay");

    let arrow = document.createElementNS("http://www.w3.org/2000/svg", "line");
    let screenwidth=window.innerWidth;
    let sreenheight=window.innerHeight;
    let view=(window.innerWidth<window.innerHeight)?window.innerWidth:window.innerHeight;
    arrow.setAttribute("x1", startsquarecoor.x.toString());
    arrow.setAttribute("y1", startsquarecoor.y.toString());
    arrow.setAttribute("x2", targetsquarecoor.x.toString());
    arrow.setAttribute("y2", targetsquarecoor.y.toString());
    arrow.setAttribute("stroke", "green");
    arrow.setAttribute("stroke-width", (view*0.015).toString());
    arrow.setAttribute("stroke-linecap", "round");
    arrow.setAttribute("marker-end", "url(#arrow)");

    svg.appendChild(arrow);
}
function coordinates(dom)
{
    let rect=dom.getBoundingClientRect();
    console.log(rect.left+rect.width/2);
    console.log(rect.top+rect.height/2);
    let svg=document.getElementById("svg-overlay");
    let svgrect=svg.getBoundingClientRect();
    return{

        x:rect.left+rect.width/2-svgrect.left,
        y:rect.top+rect.height/2-svgrect.top
    }
}
function removefromjail()//posle consturctfrom fen treba da se ture
{
    let lastmove=movehistory[movehistory.length-1];
    if(lastmove.piececapture!=="blank")
    {
        let piece=squarearray.find((element)=>(element.squareid===lastmove.targetsquareid));
        let jail=document.getElementById(piece.piececolor+piece.piecetype);
            if (jail) {

                /*let jailImages = jail.getElementsByTagName("img");
                for (let img of jailImages) {
                    if (img.alt === ((targetpiece.piececolor === "white") ? getWhiteAlt(piecetype) : getBlackAlt(piecetype))) {
                        jail.removeChild(img);
                        break; // Remove only the first match, since there may be multiple of the same piece
                    }*/
                    jail.removeChild(jail.lastChild);
                }
    }




}
export function clearprevmove()
{
    let pastmovediv=document.getElementById("pastmoves");
    if(!pastmovediv.lastElementChild.classList.contains("numbering"))
    {
        pastmovediv.removeChild((pastmovediv.lastElementChild));
        if(pastmovediv.lastElementChild.classList.contains("numbering"))
        {
            pastmovediv.removeChild((pastmovediv.lastElementChild));
        }
    }


}
function newgame()
{
    let newgamebutton=document.getElementById("newgame");
    newgamebutton.addEventListener("click",function ()
    {
        location.reload();
    });
    let bestmove=document.getElementById("bestmove")
    bestmove.addEventListener("click", function ()
    {
        if(getstockfishdepth()==="")
        setdepth(15);
        geteval(constructFEN(squarearray),showbestmove);
    })


}
newgame();

