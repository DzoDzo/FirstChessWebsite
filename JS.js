export let boardsquares=document.getElementsByClassName("square");
export let squarearray=[];
export let whiteturn=true;

export function setWhiteTurn(value) {
    whiteturn = value;
}
let lastmove={
    startingsquareid: null,
    targetsquareid: null,
    piecetype: null,
    piececolor: null
};
export function setlastmove(startingsquareid,targetsquareid,piecetype,piececolor)
{
    lastmove.startingsquareid=startingsquareid;
    lastmove.targetsquareid=targetsquareid;
    lastmove.piecetype=piecetype;
    lastmove.piececolor=piececolor;
}
export let movehistory=[];
export let fenarray=[];
import sliderlogic from "./ui.js";
import {clearIntervals} from "./ui.js";

import {updateintervals} from "./ui.js";
import {MoveSound} from "./ui.js";
import {CheckSound} from "./ui.js";
import {CastleSOund} from "./ui.js";
import {CaptureSound} from "./ui.js";
import {CheckmateSound} from "./ui.js";
import {PromoteSound} from "./ui.js";
import {geteval} from "./ui.js";
import {evalbarlogic} from "./ui.js";
import {getstockfishdepth} from "./ui.js";
import {getImage} from "./ui.js";
import {addlastmove} from "./ui.js";
import {clearprevmove} from "./ui.js";

export function fillboard()
{

    for(let i=0;i<64;i++)
    {
        let square=document.createElement("div");
        if(Math.floor(i/8)%2===0)
        {
            square.className=(i%2===0)?("white square"):("black square");
        }
        else
            square.className=(i%2===0)?("black square"):("white square");
        document.getElementById("chessboard").appendChild(square);
        square.id=String.fromCharCode(97+(i%8))+(8-Math.floor(i/8));
        let backgroundImage=getImage("chessboard","silverbackground.jpg");
        document.getElementById("chessboard").style.backgroundImage=`url('${backgroundImage}')`;
    }
}
fillboard();
export function squarearraysetup()
{
    for(let i=0;i<64;i++)
    {
       squarearray.push({
            squareid:boardsquares[i].id,
            piececolor:"blank",
            piecetype:"blank",
           pieceId: "blank",
           hasmoved: false
       })
   }
}
squarearraysetup();
sliderlogic();

export function fillallpieces(){
    fillpieces();
    fillpawns();
}
//fillallpieces();
function fillpawns() {
    for (let i=0; i < 64; i++) {
        if (squarearray[i].piecetype === "pawn") {
            let pawnpiece=document.createElement("div");
            pawnpiece.className="piece";
            let img=document.createElement("img");
            img.style.aspectRatio=
            img.src=squarearray[i].piececolor === "black" ? getImage("blackpawn","crnpion.png") : getImage("whitepawn","belpionstv.png");
            img.alt=squarearray[i].piececolor === "black" ? "crn pion" : "bel pion";
            pawnpiece.appendChild(img);
            boardsquares[i].appendChild(pawnpiece);
        }
    }
}

function fillpieces()
{
    for(let i=0; i < 64; i++) {
        let pawnpiece=document.createElement("div");
        pawnpiece.className="piece";
        let img=document.createElement("img");

        if (squarearray[i].piecetype === "rook") {
            img.src=squarearray[i].piececolor === "black" ? getImage("blackrook","crntop.png") :getImage("whiterook","beltop.png") ;
            img.alt=squarearray[i].piececolor === "black" ? "crn top" : "bel top";
        } else if (squarearray[i].piecetype === "bishop") {
            img.src = squarearray[i].piececolor === "black" ? getImage("blackbishop", "crnlovec.png") :  getImage("whitebishop","bellovec.png");
            img.alt = squarearray[i].piececolor === "black" ? "crn lovec" : "bel lovec";
        } else if (squarearray[i].piecetype === "knight") {
            img.src = squarearray[i].piececolor === "black" ? getImage("blackknight", "crnkon.png") : getImage("whiteknight", "belkon.png");
            img.alt = squarearray[i].piececolor === "black" ? "crn konj" : "bel konj";
        } else if (squarearray[i].piecetype === "king") {
            img.src = squarearray[i].piececolor === "black" ? getImage("blackking", "crnkral.png") : getImage("whiteking", "belkral.png");
            img.alt = squarearray[i].piececolor === "black" ? "crn kral" : "bel kral";
        } else if (squarearray[i].piecetype === "queen") {
            img.src = squarearray[i].piececolor === "black" ? getImage("blackqueen", "crnakarlica.png") : getImage("whitequeen", "belakarlica.png");
            img.alt = squarearray[i].piececolor === "black" ? "crn kralica" : "bel kralica";
        }
        if(squarearray[i].piecetype!=="pawn"&&squarearray[i].piecetype!=="blank")//!??! privremeno
        {
            pawnpiece.appendChild(img);
            boardsquares[i].appendChild(pawnpiece);
        }

    }
}

/*
*/
export function draganddrop() {
    const pieces = Array.from(document.getElementsByClassName("piece"));
    const squares = Array.from(document.getElementsByClassName("square"));
    const imgs = Array.from(document.getElementsByTagName("img"));

    imgs.forEach(img => {
        img.setAttribute('draggable', "true"); // Make the image draggable
        img.addEventListener('dragstart', dragStart);
    });

    squares.forEach(square => {
        square.addEventListener('dragover', dragOver);
        square.addEventListener('drop', drop);
    });
}

function dragStart(e) {
    const imgElement = e.target; // This is the image element
    const pieceElement = imgElement.parentElement; // The piece div containing the image
    const squareId = pieceElement.parentElement.id;
    let targetSquare = squarearray.find((element) => (element.squareid === squareId));

    if ((targetSquare.piececolor === "white" && whiteturn) || (targetSquare.piececolor === "black" && !whiteturn)) {
        e.dataTransfer.setData('squareId', squareId);
        e.dataTransfer.setData('pieceType', squarearray.find(sq => sq.squareid === squareId).piecetype);
        e.dataTransfer.setData('pieceColor', squarearray.find(sq => sq.squareid === squareId).piececolor);
        e.dataTransfer.setData('pieceId', targetSquare.pieceId);
        clearsquarecolor();
        colorsquare(squareId, GetMoves(squareId, squarearray), squarearray);
    } else {
        e.preventDefault();
    }
}

function dragOver(e) {
    e.preventDefault();
}

function drop(e) {
    let isenpassant=false;
    e.preventDefault();
    const originalSquareId = e.dataTransfer.getData('squareId');
    ////console.log("squareid being passed to getmoves "+originalSquareId);
    const pieceType = e.dataTransfer.getData('pieceType');
    const pieceColor = e.dataTransfer.getData('pieceColor');
    let targetSquare = e.target;


    if (!targetSquare.classList.contains('square')) {
        targetSquare = targetSquare.closest('.square');
    }

    clearsquarecolor();

    if (targetSquare && targetSquare.classList.contains('square')&&targetSquare.id!==originalSquareId) {
        let svg = document.getElementById("svg-overlay");

        let originalSquare = squarearray.find(sq => sq.squareid === originalSquareId);
        let targetSquareData = squarearray.find(sq => sq.squareid === targetSquare.id);
       // console.log("fenarray before changes (if)",fenarray);

        if (iscastle(targetSquare.id, originalSquareId, squarearray)) {
            castle(targetSquare.id, squarearray);
            let typeofcastle=(targetSquare.id==="g8"||targetSquare.id==="g1")?"kingside":"queenside";
            lastmove = {
                startingsquareid: originalSquareId,
                targetsquareid: targetSquare.id,
                piecetype: pieceType,
                piececolor: pieceColor,
                piececapture: typeofcastle
            };
            movehistory.push(lastmove);
            colorcheck(pieceColor,squarearray);
            fenarray.push(constructFEN(squarearray));
           // console.log("fenarray after changes (if)",fenarray);
            updateintervals(pieceColor);
            IsCheckMateorDraw(pieceColor, squarearray);
            addlastmove();
            while(svg.lastElementChild&& svg.lastElementChild.tagName.toLowerCase() !== 'defs')
            {
                if (svg.lastElementChild ) {
                    svg.removeChild(svg.lastElementChild);
                }

            }
            geteval(fenarray[fenarray.length-1],function (evaluation,lines)//kak taj daa poispraven
            {
                console.log("geteval vo caslte drop triggered")
                evalbarlogic(evaluation,lines);
            });
        } else if (GetMoves(originalSquareId, squarearray).includes(targetSquare.id)) {
            while(svg.lastElementChild&& svg.lastElementChild.tagName.toLowerCase() !== 'defs')
            {
                if (svg.lastElementChild ) {
                    svg.removeChild(svg.lastElementChild);
                }
                //svg.removeChild(svg.lastChild);
            }
            if (GetEnPassant(originalSquareId, squarearray).includes(targetSquare.id) && originalSquare.piecetype === "pawn") {
                isenpassant=true;
                clearpiecebehind(originalSquare, targetSquare.id, squarearray);
                CaptureSound();
            }

            lastmove = {
                startingsquareid: originalSquareId,
                targetsquareid: targetSquare.id,
                piecetype: pieceType,
                piececolor: pieceColor,
                piececapture: (isenpassant)?"pawn":targetSquareData.piecetype
            };

            console.log("movehistory",movehistory);

            if (pieceType === "pawn" && (parseInt(targetSquare.id.charAt(1)) === 8 || parseInt(targetSquare.id.charAt(1)) === 1)) {
                if (targetSquare.children.length > 0) {
                    appendtojail(targetSquareData.squareid, squarearray)
                }
                promotionprompt(originalSquareId, targetSquare.id, squarearray);
            } else {
                originalSquare.piecetype = "blank";
                originalSquare.piececolor = "blank";
                originalSquare.pieceId = "blank";
                originalSquare.hasmoved = true;
                if (targetSquare.children.length > 0)
                {
                    appendtojail(targetSquareData.squareid,squarearray);
                }

                targetSquareData.piecetype = pieceType;
                targetSquareData.piececolor = pieceColor;
                targetSquareData.pieceId = pieceType + targetSquare.id;
                targetSquareData.hasmoved = true;

                if (targetSquare.children.length > 0) {
                    targetSquare.removeChild(targetSquare.children[0]);
                }
                else{
                    MoveSound();
                }
                targetSquare.appendChild(document.getElementById(originalSquareId).children[0]);
                whiteturn = !whiteturn;

            }
            movehistory.push(lastmove);
            console.log("movehistoryac",movehistory)
            colorcheck(pieceColor,squarearray);
            fenarray.push(constructFEN(squarearray));
            console.log("fenarray after changes (if)",fenarray);
            updateintervals(pieceColor);
            IsCheckMateorDraw(pieceColor, squarearray);
            addlastmove();
            geteval(fenarray[fenarray.length-1],function (evaluation,lines)//kak taj daa poispraven
            {
                console.log("geteval von caslte drop triggered")
                evalbarlogic(evaluation,lines);
            });
        }

    }
}

//draganddrop();
function GetObjectAt(squareid, squarearray)
{
    //////////console.log("GetObjectAt called with squareid:", squareid); // Log the input squareid
    let targetedsquare=squarearray.find((element)=>(element.squareid===squareid));
    return {squareid:squareid,piececolor:targetedsquare.piececolor,piecetype:targetedsquare.piecetype, pieceId:targetedsquare.pieceId,hasmoved:targetedsquare.hasmoved};
}
export function GetMoves(squareid,squarearray)
{
    //////console.log("Move gotten starting squareid "+squareid+" from square arraty",squarearray);
    let temp=[];
    let startingsquare=squarearray.find((element)=>(element.squareid===squareid));
    if(startingsquare.piecetype==="pawn")
    {
        temp=GetPawnMoves(squareid,squarearray);
    }
   if(startingsquare.piecetype==="knight")
    {
        temp=GetKnightMoves(squareid,squarearray);
    }
   if(startingsquare.piecetype==="bishop")
    {
        temp=GetBishopMoves(squareid,squarearray);
    }
    if(startingsquare.piecetype==="rook")
    {
        temp=GetRookMoves(squareid,squarearray);
    }
    if(startingsquare.piecetype==="queen")
    {
        temp=GetQueenMoves(squareid,squarearray);
    }
    if(startingsquare.piecetype==="king")
    {
        temp=GetKingMoves(squareid,squarearray);
    }
    temp=temp.filter((tempid) => !DoesMoveCauseCheck(squareid, tempid, squarearray));//gi ostava tii so ne predizvikuvat shah
    return temp;
}
function GetPawnMoves(squareid,squarearray){

 let temp= GetPawnForward(squareid,squarearray);
 temp=temp.concat(GetPawnCaptures(squareid,squarearray));
 temp=temp.concat(GetEnPassant(squareid,squarearray));
 //////console.log("GetEnPassant Moves KingGetMOves: ", GetEnPassant(squareid, squarearray));
 ////////console.log("temp"+temp);
 return temp;
}


function GetPawnForward(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let direction=(currentsquare.piececolor==="white")?1:-1;
    let file=squareid.charAt(0);
    let rank=parseInt(squareid.charAt(1));
    if(file>="a"&&file<="h"&&rank+direction>=1&&rank+direction<=8)
    if(GetObjectAt(file+(rank+direction),squarearray).piececolor==="blank")
    {
        ////////console.log("possible move "+file+(rank+direction))
        legalmoves.push(file+(rank+direction));
    }
    else return legalmoves;
    if((currentsquare.piececolor==="white"&&rank===2)||(currentsquare.piececolor==="black"&&rank===7))
    {
        if(GetObjectAt(file+(rank+direction*2),squarearray).piececolor==="blank")
        legalmoves.push(file+(rank+direction*2));

    }
    return legalmoves;
}
function GetPawnCaptures(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let direction=(currentsquare.piececolor==="white")?1:-1;
    let file=squareid.charAt(0);
    let rank=parseInt(squareid.charAt(1));
    let fileint=squareid.charCodeAt(0);
    for(let i=-1;i<=1;i+=2)
    {

        let temp=String.fromCharCode(fileint+i);
        if(temp>="a"&&temp<="h")
        {
            ////////console.log("squarid: "+temp+(rank+direction));
            if(GetObjectAt(temp+(rank+direction),squarearray).piececolor!=="blank"&&GetObjectAt(temp+(rank+direction),squarearray).piececolor!==currentsquare.piececolor)
            {
                ////////console.log("squarid inserted: "+temp+(rank+direction));
                legalmoves.push(temp+(rank+direction));
            }
        }
    //ак стигне на третто и нема ни лево горе ни лево доле, и следната ситуација има
    }
    ////////console.log("legal moves are "+legalmoves);
    return legalmoves;
}
function GetEnPassant(squareid,squarearray)
{
    //////console.log(lastmove.startingsquareid)
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let direction=(currentsquare.piececolor==="white")?1:-1;
    let numfile=squareid.charCodeAt(0);
    let rank=parseInt(squareid.charAt(1));
    let startsquarerank=(currentsquare.piececolor==="white")?7:2;
    if((rank===5&&currentsquare.piececolor==="white")||(rank===4&&currentsquare.piececolor==="black"))
    {
        //////console.log("Correct rank for "+currentsquare.piececolor);
       if(lastmove.piecetype==="pawn")
       {
           if(lastmove.startingsquareid===(String.fromCharCode(numfile+1)+startsquarerank)||lastmove.startingsquareid===(String.fromCharCode(numfile-1)+startsquarerank))
           {
               //////console.log("Correct lastmove startsquare");
               //////console.log(lastmove.targetsquareid+" vs stringo "+String.fromCharCode(numfile+1)+rank);
               //////console.log(lastmove.targetsquareid+" vs stringo "+String.fromCharCode(numfile-1)+rank);
               if(lastmove.targetsquareid===String.fromCharCode(numfile+1)+rank)
               {
                   legalmoves.push(String.fromCharCode(numfile+1)+(rank+direction));
                   //////console.log("Pushing move "+String.fromCharCode(numfile+1)+rank);
               }
               if(lastmove.targetsquareid===String.fromCharCode(numfile-1)+rank)
               {
                   legalmoves.push(String.fromCharCode(numfile-1)+(rank+direction));
                   //////console.log("Pushing move "+String.fromCharCode(numfile-1)+rank);
               }
           }
       }
    }
    return legalmoves;

}
function clearpiecebehind(originalSquare, targetSquareid,squarearray){
    let targetrank=parseInt(targetSquareid.charAt(1));
    let targetfile=targetSquareid.charAt(0);
    let direction=(originalSquare.piececolor==="white"?-1:1);
    let behindpawnid=targetfile+(targetrank+direction);
    //////console.log("behindpawnid: "+behindpawnid);
    let behindpawn=squarearray.find((element)=>(element.squareid===behindpawnid));
    let behindpawnindex=(8-parseInt(behindpawnid.charAt(1)))*8+(behindpawnid.charCodeAt(0)-97);
    let behindpawnsquare=boardsquares[behindpawnindex];
    if (behindpawnsquare.children.length > 0) {
        appendtojail(behindpawnid, squarearray)
    }
    behindpawn.piecetype="blank";
    behindpawn.piececolor="blank";
    behindpawn.piecetype="blank";


    if (behindpawnsquare.children.length > 0) {
        behindpawnsquare.removeChild(behindpawnsquare.children[0]);
    }
}
function GetKnightMoves(squareid,squarearray){
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let rank=parseInt(squareid.charAt(1));
    let fileint=squareid.charCodeAt(0);
    for(let i=-1;i<=1;i+=2)
    {
        for(let j=-2;j<=2;j+=4)
        {

            let tempfile=String.fromCharCode(fileint+i);
            let temprank=rank+j;
            if(tempfile>="a"&&tempfile<="h"&&temprank>=1&&temprank<=8)
            {
                if(GetObjectAt((tempfile+temprank),squarearray).piececolor!==currentsquare.piececolor)
                {
                    legalmoves.push(tempfile+temprank);
                }
            }
            tempfile=String.fromCharCode(fileint+j);
            temprank=rank+i;
            if(tempfile>="a"&&tempfile<="h"&&temprank>=1&&temprank<=8)
            {
                if(GetObjectAt(tempfile+temprank,squarearray).piececolor!==currentsquare.piececolor)
                {
                    legalmoves.push(tempfile+temprank);
                }
            }
        }
    }
    return legalmoves;
}
function GetBishopMoves(squareid,squarearray)
{

   /* let temp=bishopupright(squareid,squarearray);
    temp=temp.concat(bishopupleft(squareid,squarearray));
    temp= temp.concat(bishopdownright(squareid,squarearray));
    temp=temp.concat(bishopdownleft(squareid,squarearray));
    return temp;*/
    let temp=bishoplefttorigt(squareid,squarearray);
    temp=temp.concat(bishoprighttoleft(squareid,squarearray));
    return temp;
}


function GetRookMoves(squareid,squarearray)
{
    let temp=rooklefttoright(squareid,squarearray);
    temp=temp.concat(rookbottomtotop(squareid,squarearray));
    return temp;
}
function rooklefttoright(squareid,squarearray)
{

    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let rank=parseInt(squareid.charAt(1));
    let file=squareid.charCodeAt(0);
    for(let i=97;i<=104;i++)
    {

        if(i<file)
        {
            legalmoves.push(String.fromCharCode(i)+rank);
            ////////console.log("Piececolor: "+GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor)
            if(GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor!=="blank")
            {
                legalmoves=[];
                legalmoves.push(String.fromCharCode(i)+rank);
                ////////console.log("legalmoves:oppositecolorpiece: "+legalmoves)
            }
            if(GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor===currentsquare.piececolor)
            {

                legalmoves=[];
                ////////console.log("legalmoves:samecolorpiece: "+legalmoves)
            }

        }
        if(i>file)
        {

            if(GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor!=="blank")
            {
                legalmoves.push(String.fromCharCode(i)+rank);
                return legalmoves;
            }
            if(GetObjectAt(String.fromCharCode(i)+rank,squarearray).piececolor===currentsquare.piececolor)
            {
                return legalmoves;
            }
            legalmoves.push(String.fromCharCode(i)+rank);
        }
    }
    return legalmoves;
}
function rookbottomtotop(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let rank=parseInt(squareid.charAt(1));
    let file=squareid.charAt(0);
    for(let i=1;i<=8;i++)
    {

        if(i<rank)
        {
            legalmoves.push(file+i);
            if(GetObjectAt(file+i,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(file+i,squarearray).piececolor!=="blank")
            {
                legalmoves=[];
                legalmoves.push(file+i);
            }
            if(GetObjectAt(file+i,squarearray).piececolor===currentsquare.piececolor)
            {
                legalmoves=[];
            }

        }
        if(i>rank)
        {

            if(GetObjectAt(file+i,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(file+i,squarearray).piececolor!=="blank")
            {
                legalmoves.push(file+i);
                return legalmoves;
            }
            if(GetObjectAt(file+i,squarearray).piececolor===currentsquare.piececolor)
            {
                return legalmoves;
            }
            legalmoves.push(file+i);
        }
    }
    return legalmoves;
}
function GetQueenMoves(squareid,squarearray)
{
    let temp=GetBishopMoves(squareid,squarearray);
    temp=temp.concat(GetRookMoves(squareid,squarearray));
    return temp;
}
function GetKingMoves(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let rank=parseInt(squareid.charAt(1));
    let file=squareid.charCodeAt(0);
    for(let i=-1;i<=1;i++)
    {
        for(let j=-1;j<=1;j++)
        {
            let temprank=rank+j;
            let tempfile=String.fromCharCode(file+i);
            if(temprank<=8&&temprank>=1&&tempfile>="a"&&tempfile<="h")
            {
                if(GetObjectAt((tempfile+temprank),squarearray).piececolor!==currentsquare.piececolor)
                {
                        legalmoves.push(tempfile+temprank);
                }
            }
        }
    }

    return legalmoves;
}


function iscastle(targetSquareid,originalSquareId,squarearray)
{
    let targetfile=targetSquareid.charAt(0);
    let targetrank=parseInt(targetSquareid.charAt(1));
    let originalrank=originalSquareId.charAt(1);
    ////console.log("castle check targetsquare id"+targetSquareid);
    ////console.log("squarearray iscastle sees ",squarearray)
    //////console.log("castle check "+originalSquareId);
    if(originalSquareId==="e1"||originalSquareId==="e8")
    {
        ////console.log("castle check "+originalSquareId+" entered");
        if(targetSquareid==="c"+originalrank||targetSquareid==="g"+originalrank)
        {
            ////console.log("castle check "+targetSquareid+" entered");
            let originalsquareobject=squarearray.find((element)=>(element.squareid===originalSquareId));
            let targetsquareobject=squarearray.find((element)=>(element.squareid===targetSquareid));
            let rooksquareid=(targetSquareid==="c")?("a"+originalrank):("h"+originalrank);
            let rooksquareobject=squarearray.find((element)=>(element.squareid===rooksquareid));
            ////console.log("Value of king.hasmoved: ",originalsquareobject.hasmoved===false);
            ////console.log("Value of rook.hasmoved: ",rooksquareobject.hasmoved===false);
            ////console.log("If value ",originalsquareobject.hasmoved===false&&rooksquareobject.hasmoved===false)
            if(originalsquareobject.hasmoved===false&&rooksquareobject.hasmoved===false)
            {
                ////console.log("castle check hasmoved entered");
                let direction=(targetfile==="c")?1:-1;
                ////console.log("castle check direction: "+(direction===1)?"quuenside":"kingside");
                if(direction===1)
                {
                    if(GetObjectAt("b"+originalrank,squarearray).piececolor==="blank"&&GetObjectAt("c"+originalrank,squarearray).piececolor==="blank"&&GetObjectAt("d"+originalrank,squarearray).piececolor==="blank")
                    {
                        ////console.log("castle check pieccolor=blank entered ");
                        let secondtargetsquareid=String.fromCharCode(targetfile.charCodeAt(0)+direction)+(targetrank);
                        ////console.log("castle check secondtargetsquareid: "+secondtargetsquareid);
                        ////console.log("does cause cehck befroe if "+!DoesMoveCauseCheck(originalSquareId,targetSquareid,squarearray)&&!DoesMoveCauseCheck(originalSquareId,secondtargetsquareid,squarearray));
                        if(!isCheck(originalsquareobject.piececolor,squarearray)&&!DoesMoveCauseCheck(originalSquareId,targetSquareid,squarearray)&&!DoesMoveCauseCheck(originalSquareId,secondtargetsquareid,squarearray))
                        {
                            return true;
                        }
                    }
                }
                else{
                    if(!isCheck(originalsquareobject.piececolor,squarearray)&&GetObjectAt("f"+originalrank,squarearray).piececolor==="blank"&&GetObjectAt("g"+originalrank,squarearray).piececolor==="blank")
                    {
                        //////console.log("kingside entered ");
                        let secondtargetsquareid=String.fromCharCode(targetfile.charCodeAt(0)+direction)+(targetrank);
                        //////console.log("kingside castle check secondtargetsquareid: "+secondtargetsquareid);
                        //////console.log(!DoesMoveCauseCheck(originalSquareId,targetSquareid,squarearray)&&!DoesMoveCauseCheck(originalSquareId,secondtargetsquareid,squarearray))
                        if(!DoesMoveCauseCheck(originalSquareId,targetSquareid,squarearray)&&!DoesMoveCauseCheck(originalSquareId,secondtargetsquareid,squarearray))
                        {
                            return true;
                        }
                    }
                }

            }
        }

    }
    return false;

}
function castle(targetsquareid,squarearray)
{
    CastleSOund();
    let rank=targetsquareid.charAt(1);
    let numrank=parseInt(targetsquareid.charAt(1));
    let numfile=targetsquareid.charCodeAt(0);
    let direction=(String.fromCharCode(numfile)==="c")?1:-1;//-1 za desno, 1 za levo obratno mi se ama aj ne se bunam
    let pastrookid=(String.fromCharCode(numfile)==="c")?("a"+rank):("h"+rank);
    let pastrook=squarearray.find((element)=>(element.squareid===pastrookid));
    let currentrookid=String.fromCharCode(numfile+direction)+rank;
    let currentrook=squarearray.find((element)=>(element.squareid===currentrookid));
    let currentking=squarearray.find((element)=>(element.squareid===targetsquareid));
    let pastking=squarearray.find((element)=>(element.squareid==="e"+rank));
    let tempcolor=pastrook.piececolor;
    pastrook.piececolor="blank";
    pastrook.piecetype="blank";
    pastrook.hasmoved=true;
    pastrook.pieceid="blank";
    pastking.piececolor="blank";
    pastking.piecetype="blank";
    pastking.hasmoved=true;
    pastking.pieceid="blank";
    currentrook.piececolor=tempcolor;
    currentrook.piecetype="rook";
    currentrook.hasmoved=true;
    currentrook.pieceid=currentrook.piecetype+currentrook.squareid;
    currentking.piececolor=tempcolor;
    currentking.piecetype="king";
    currentking.hasmoved=true;
    currentking.pieceid=currentrook.piecetype+currentrook.squareid;
    //currentking mu appednuvam kingdivo
    let temprank=rank;
    let tempfilenu=targetsquareid.charCodeAt(0);
    let targetSquareindex=(8-temprank)*8+(tempfilenu-97);
    let targetSquare=boardsquares[targetSquareindex];//kralo dek ke go stavme
    //go zimamame divo od dek so bil kralo
    tempfilenu="e".charCodeAt(0);
    targetSquareindex=(8-temprank)*8+(tempfilenu-97);
    let originalsquare=boardsquares[targetSquareindex];
    targetSquare.appendChild(document.getElementById("e"+rank).children[0]);
    if (originalsquare.children.length > 0) {
        originalsquare.removeChild(originalsquare.children[0]);
    }
    //currentrook nagojame
    tempfilenu=currentrookid.charCodeAt(0);
    targetSquareindex=(8-temprank)*8+(tempfilenu-97);
    targetSquare=boardsquares[targetSquareindex];//targetsquare e dek ke ode rooko
    //pastrook go naogjme
    temprank=rank;
    tempfilenu=pastrookid.charCodeAt(0);
    targetSquareindex=(8-temprank)*8+(tempfilenu-97);
    originalsquare=boardsquares[targetSquareindex];
    targetSquare.appendChild(document.getElementById(pastrookid).children[0]);
    if (originalsquare.children.length > 0) {
        originalsquare.removeChild(originalsquare.children[0]);
    }

    whiteturn=!whiteturn;
}
//////
function bishoplefttorigt(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let leftmostsquare;
    let rank=parseInt(squareid.charAt(1));
    let file=squareid.charCodeAt(0);

    if(rank>(file-96))
    {
        leftmostsquare="a"+(rank-(file-97));
        ////////console.log("rank>file bishop leftmost square"+leftmostsquare);
    }
    if(rank<(file-96))
    {
        leftmostsquare=String.fromCharCode(file-rank+1)+1;
        ////////console.log("rank<file bishop leftmost square"+leftmostsquare);
    }
    if(rank===(file-96))
    {
        leftmostsquare="a1";
    }
    let tempfile=leftmostsquare.charCodeAt(0);
    let temprank=parseInt(leftmostsquare.charAt(1));
    ////////console.log("Current before for ="+(tempfile+" "+temprank));
    while(tempfile<=104&&temprank<=8)
    {
        ////////console.log("Current ="+(tempfile+temprank));
        if(tempfile+temprank<file+rank)
        {
            legalmoves.push(String.fromCharCode(tempfile)+temprank);
            ////////console.log("Blank ="+(String.fromCharCode(tempfile)+temprank)+" "+GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor);
            ////////console.log("legal moves: "+legalmoves);
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!=="blank")
            {
                legalmoves=[];
                ////////console.log("Opposite color cleared ");
                legalmoves.push(String.fromCharCode(tempfile)+temprank);
                ////////console.log("Opposite color "+(String.fromCharCode(tempfile)+temprank));
            }
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor===currentsquare.piececolor)
            {
                ////////console.log("Same color cleared ");
                legalmoves=[];
            }

        }
        if(tempfile+temprank>file+rank)
        {
            ////////console.log("Entered right ="+(String.fromCharCode(tempfile)+temprank));
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!=="blank")
            {
                legalmoves.push(String.fromCharCode(tempfile)+temprank);
                ////////console.log("Opposite color after piece"+(String.fromCharCode(tempfile)+temprank));
                return legalmoves;
            }
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor===currentsquare.piececolor)
            {
                ////////console.log("Same color cleared afterpiece");
                return legalmoves;
            }
            legalmoves.push(String.fromCharCode(tempfile)+temprank);
            ////////console.log("Blank after piece "+(String.fromCharCode(tempfile)+temprank));

        }
        tempfile++;
        temprank++;
    }
    return legalmoves;

}
function bishoprighttoleft(squareid,squarearray)
{
    let legalmoves=[];
    let currentsquare=squarearray.find((element)=>(element.squareid===squareid));
    let rightmostsquare;
    let rank=parseInt(squareid.charAt(1));
    let file=squareid.charCodeAt(0);

    if(rank+file<105)
    {
        rightmostsquare=String.fromCharCode(file+(rank-1))+1;
        ////////console.log( rightmostsquare);
    }
    if(rank+file>105)
    {
        rightmostsquare="h"+(rank+file-104);
        ////////console.log( rightmostsquare);
    }
    if(rank+file===105)
    {
        rightmostsquare="h1";

    }
    let tempfile=rightmostsquare.charCodeAt(0);
    let temprank=parseInt(rightmostsquare.charAt(1));
    ////////console.log("Current before for ="+(tempfile+" "+temprank));
    while(tempfile>=97&&temprank<=8)
    {
        ////////console.log("Current righttoleft ="+(String.fromCharCode(tempfile)+temprank));
        if(tempfile>file)
        {
            legalmoves.push(String.fromCharCode(tempfile)+temprank);
            ////////console.log("Blank right to left ="+(String.fromCharCode(tempfile)+temprank)+" "+GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor);
            ////////console.log("legal moves right to left: "+legalmoves);
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!=="blank")
            {
                legalmoves=[];
                ////////console.log("Opposite color cleared right to left");
                legalmoves.push(String.fromCharCode(tempfile)+temprank);
                ////////console.log("Opposite color "+(String.fromCharCode(tempfile)+temprank));
            }
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor===currentsquare.piececolor)
            {
                ////////console.log("Same color cleared right to left");
                legalmoves=[];
            }

        }
        if(tempfile<file)
        {
            ////////console.log("Entered right right to left="+(String.fromCharCode(tempfile)+temprank));
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!==currentsquare.piececolor&&GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor!=="blank")
            {
                legalmoves.push(String.fromCharCode(tempfile)+temprank);
                ////////console.log("Opposite color after piece right to left"+(String.fromCharCode(tempfile)+temprank));
                return legalmoves;
            }
            if(GetObjectAt(String.fromCharCode(tempfile)+temprank,squarearray).piececolor===currentsquare.piececolor)
            {
                ////////console.log("Same color cleared afterpiece right to left");
                return legalmoves;
            }
            legalmoves.push(String.fromCharCode(tempfile)+temprank);
            ////////console.log("Blank after piece right to left"+(String.fromCharCode(tempfile)+temprank));

        }
        tempfile--;
        temprank++;
    }
    return legalmoves;

}

export function isCheck(color, squarearray)//color e za bojata na kralot so ja porveruvamme
{
    //da najdame kralo
    let kingobject=squarearray.find((element)=>(element.piecetype==="king"&&element.piececolor===color));
    ////////console.log(kingobject);

    for(let rookthreat of GetRookMoves(kingobject.squareid,squarearray))
    {
        let ObjectAt=GetObjectAt(rookthreat,squarearray);
        if((ObjectAt.piecetype==="rook"||ObjectAt.piecetype==="queen")&&ObjectAt.piececolor!==color)
            return true;
    }
    for(let bishopthreat of GetBishopMoves(kingobject.squareid,squarearray))
    {
        let ObjectAt=GetObjectAt(bishopthreat,squarearray);
        if((ObjectAt.piecetype==="bishop"||ObjectAt.piecetype==="queen")&&ObjectAt.piececolor!==color)
            return true;
    }
    for(let knightthreat of GetKnightMoves(kingobject.squareid,squarearray))
    {
        let ObjectAt=GetObjectAt(knightthreat,squarearray);
        if((ObjectAt.piecetype==="knight")&&ObjectAt.piececolor!==color)
            return true;
    }
    for(let pawntthreat of GetPawnCaptures(kingobject.squareid,squarearray))
    {
        let ObjectAt=GetObjectAt(pawntthreat,squarearray);
        if((ObjectAt.piecetype==="pawn")&&ObjectAt.piececolor!==color)
            return true;
    }
    for(let kingthreat of GetKingMoves(kingobject.squareid,squarearray))
    {
        let ObjectAt=GetObjectAt(kingthreat,squarearray);
        if((ObjectAt.piecetype==="king")&&ObjectAt.piececolor!==color)
            return true;
    }
    return false;
}

function DoesMoveCauseCheck(startingsquareid,targetedsquareid,squarearray)//check na sopstvenio
{

    let rank=targetedsquareid.charAt(1);
    let temparray=structuredClone(squarearray);
    let originalpiecesquare=temparray.find((element)=>(element.squareid===startingsquareid));
    let tempcolor=originalpiecesquare.piececolor;
    let targetedpiecesquare=temparray.find((element)=>(element.squareid===targetedsquareid));



        let temptype=originalpiecesquare.piecetype;
        tempcolor=originalpiecesquare.piececolor;
        originalpiecesquare.piecetype="blank";
        originalpiecesquare.piececolor="blank";
        originalpiecesquare.pieceId="blank";
        targetedpiecesquare.piecetype=temptype;
        targetedpiecesquare.piececolor=tempcolor;
        targetedpiecesquare.pieceId=targetedpiecesquare.piecetype+targetedpiecesquare.squareid;



    return isCheck(tempcolor,temparray);//vrakje dali predizvikuva shah na sopstvenio kral, i kralo ako vekje e u shah kje mora da se izvade od shah

}
// u sefo se tii funkcii

export function getopposingmoves(color,squarearray)//color e boja na tava so prakjme
{
    let opposingmoves=[];
    //////console.log("Pieces on the board from opposing move perspective are ",squarearray);
    for(let object of squarearray)
    {
        if(object.piececolor!==color&&object.piececolor!=="blank")
        {
            opposingmoves=opposingmoves.concat(GetMoves(object.squareid,squarearray));
        }
    }
    //////console.log("opposing moves possible sees",opposingmoves);
    return opposingmoves;
}
function promotionprompt(originalsquareid, targetsquareid, squarearray) {
    PromoteSound();
    const targetsquareinarray=squarearray.find(element=>element.squareid===targetsquareid);
    const targetsquarindex=(8 - parseInt(targetsquareid.charAt(1)))*8+(targetsquareid.charCodeAt(0)-97);
    const pieceColor=parseInt(targetsquareid.charAt(1))===8?"bel":"crn";
    const pieceColorQueen=parseInt(targetsquareid.charAt(1))===8?"bela":"crna";

    const  pieces=[
        { name:"queen", imgName:"karlica", offset: 0 },
        { name:"rook", imgName:"top", offset:parseInt(targetsquareid.charAt(1))===8?8:-8},
        { name:"knight", imgName:"kon", offset:parseInt(targetsquareid.charAt(1))===8?16:-16},
        { name:"bishop", imgName:"lovec", offset:parseInt(targetsquareid.charAt(1))===8?24:-24}
    ];

    pieces.forEach(piece=>{
        const squareIndex=targetsquarindex+piece.offset;
        const square=boardsquares[squareIndex];


        if(square)
        {//jic
            let img=document.createElement("img");
            //square.classList.add("promotion-square");
            img.className="promotionchoice";
            if(piece.name==="queen")
            {
                img.src=`${pieceColorQueen}${piece.imgName}.png`;
                img.alt=`${pieceColorQueen} ${piece.imgName}`;
            }
            else{
                img.src=`${pieceColor}${piece.imgName}.png`;
                img.alt=`${pieceColor} ${piece.imgName}`;
            }

            square.appendChild(img);

            img.addEventListener("click", function f(e) {
                promote(originalsquareid, targetsquareid, piece.name, squarearray);
                clearPromotion();
            })
        }
    });


}

function clearPromotion() {
    document.querySelectorAll(".promotionchoice").forEach(img => img.remove());
}
function promote(originalsquareid, targetsquareid,piecetype, squarearray)
{
    //////console.log("square array flezan u promote ",squarearray)
    let rank=parseInt(targetsquareid.charAt(1));
    let file=targetsquareid.charCodeAt(0);
    let targetsquare=squarearray.find((element)=>(element.squareid===targetsquareid));
    //////console.log("Navodnio targetsquare so go gledame:",targetsquare);
    let originalsquare=squarearray.find((element)=>(element.squareid===originalsquareid));
    /*squarearray.forEach(object=>{
        //////console.log("Promote square array sostojba "+object.squareid+": "+object.piecetype)
    })*/
    movehistory.pop();
    lastmove = {
        startingsquareid: originalsquareid,
        targetsquareid: targetsquareid,
        piecetype: "pawn",
        piececolor: originalsquare.piececolor,
        piececapture: targetsquare.piecetype
    };
    movehistory.push(lastmove);
    originalsquare.piececolor="blank";
    originalsquare.piecetype="blank";
    originalsquare.pieceId="blank";
    let originalboardsquare=boardsquares[(8-parseInt(originalsquareid.charAt(1)))*8+(originalsquareid.charCodeAt(0)-97)];
    targetsquare.piecetype=piecetype;
    targetsquare.piececolor=(rank===8)?"white":"black";
    targetsquare.pieceId=targetsquare.piecetype+targetsquare.squareid;
    targetsquare.hasmoved=true;




    //////console.log("square array izlezan od promote ",squarearray)
    let newpiece=document.createElement("div");
    newpiece.className="piece";
    let newpieceimg=document.createElement("img");
    if(piecetype==="queen")
    {
        //////console.log("quuen entered")
        newpieceimg.src=(targetsquare.piececolor==="white")?"belakarlica.png":"crnakarlica.png";
        newpieceimg.alt=(targetsquare.piececolor==="white")?"bela kralica":"crna kralica";
    }
    if(piecetype==="knight")
    {
        newpieceimg.src=(targetsquare.piececolor==="white")?"belkon.png":"crnkon.png";
        newpieceimg.alt=(targetsquare.piececolor==="white")?"bel konj":"crn konj";
    }
    if(piecetype==="rook")
    {
        newpieceimg.src=(targetsquare.piececolor==="white")?"beltop.png":"crntop.png";
        newpieceimg.alt=(targetsquare.piececolor==="white")?"bel top":"crn top";
    }
    if(piecetype==="bishop")
    {
        newpieceimg.src=(targetsquare.piececolor==="white")?"bellovec.png":"crnlovec.png";
        newpieceimg.alt=(targetsquare.piececolor==="white")?"bel lovec":"crn lovec";
    }
    newpiece.appendChild(newpieceimg);
    let targetedsquare=boardsquares[(8-rank)*8+(file-97)];
    if (targetedsquare.children.length > 0) {
        targetedsquare.removeChild(targetedsquare.children[0]);
    }
    if (originalboardsquare.children.length > 0) {
        originalboardsquare.removeChild(originalboardsquare.children[0]);
    }
    targetedsquare.appendChild(newpiece);
    draganddrop();//mora da se vikne taj batko da funkcionire
    colorcheck(targetedsquare.piececolor,squarearray);
    fenarray.pop();
    whiteturn=!whiteturn;
    fenarray.push(constructFEN(squarearray));
    let svg=document.getElementById("svg-overlay")
    while(svg.lastElementChild&& svg.lastElementChild.tagName.toLowerCase() !== 'defs')
    {
        if (svg.lastElementChild ) {
            svg.removeChild(svg.lastElementChild);
        }

    }
    geteval(fenarray[fenarray.length-1],function (evaluation,lines)//kak taj daa poispraven
    {
        console.log("geteval vo caslte drop triggered")
        evalbarlogic(evaluation,lines);
    });
    //////console.log("Pieces on the board from squarearray perspektive are ",squarearray);
    IsCheckMateorDraw(targetsquare.piececolor, squarearray);
    let prevmoved=document.getElementById("pastmoves");
    clearprevmove();
    let move=document.createElement("div");
    if(prevmoved.children.length%3===0)
    {
        let numbering=document.createElement("div");
        numbering.classList.add("numbering");
        numbering.innerHTML=(Math.floor(prevmoved.children.length/3)+1).toString()+".";
        prevmoved.appendChild(numbering);
    }
    if(originalsquare.squareid.charAt(0)!==targetsquareid.charAt(0))
    {
        //peshki treba da udrame
        //console.log("piecetype "+targetsquare.piecetype)
        move.innerHTML+=originalsquareid.charAt(0);
        move.innerHTML+="x";
    }
    move.innerHTML+=targetsquare.squareid+"=";
    if(piecetype==="knight")
        move.innerHTML+="N";
    if(piecetype==="bishop")
        move.innerHTML+="B";
    if(piecetype==="queen")
        move.innerHTML+="Q";
    if(piecetype==="rook")
        move.innerHTML+="R";
    if(isCheck("white",squarearray)||isCheck("black",squarearray))
    {
        if(IsCheckMateorDraw("white",squarearray)||IsCheckMateorDraw("black",squarearray))
        {
            move.innerHTML+="#";
        }
        else{
            move.innerHTML+="+";
        }
    }
    prevmoved.appendChild(move);


}
export function constructFEN(squarearray)
{
    let fen="";//chite od a8 do h1
    let enpassant="";
    let nrblank=0;

    squarearray.forEach(square=>
    {
        if(square.squareid.charAt(0)==="a"&&parseInt(square.squareid.charAt(1))!==8)
        {
            if (nrblank > 0) {
                fen += nrblank; // Add the number of blank squares before starting a new rank
                nrblank = 0;
            }
            fen += "/";
        }
        if(square.piecetype!=="blank")
        {
            if (nrblank > 0) {
                fen += nrblank; // Add the number of blank squares before adding the piece
                nrblank = 0;
            }
            if(square.piecetype==="knight")
            {
                fen+=(square.piececolor==="white")?"N":"n";
            }
            else
            {
                fen+=(square.piececolor==="white")?square.piecetype.charAt(0).toUpperCase():square.piecetype.charAt(0);
            }

        }
        else {
            nrblank++;
        }

        if(square.piecetype==="pawn")
        {
            enpassant+=GetEnPassant(square.squareid,squarearray);
        }

    });
    if (nrblank > 0) {
        fen += nrblank;
    }
    fen+=(whiteturn===true)?" w ":" b ";
    let flag=false;
    if(squarearray.find((element)=>(element.squareid==="e1")).hasmoved===false)
    {
        if(squarearray.find((element)=>(element.squareid==="h1")).hasmoved===false)
        {
            fen+="K";
            flag=true;
        }
        if(squarearray.find((element)=>(element.squareid==="a1")).hasmoved===false)
        {
            fen+="Q";
            flag=true;
        }

    }
    if(squarearray.find((element)=>(element.squareid==="e8")).hasmoved===false)
    {
        if(squarearray.find((element)=>(element.squareid==="h8")).hasmoved===false)
        {
            fen+="k";
            flag=true;
        }
        if(squarearray.find((element)=>(element.squareid==="a8")).hasmoved===false)
        {
            fen+="q";
            flag=true;
        }
    }
    if(!flag)
    {
        fen+="-"
    }
    if(enpassant.length===0)
    {
        enpassant="-"
    }
    fen+=" "+enpassant+" ";// na orginalnata vrednost se ke dodavme osven ak e nula togaj i dvete se nula
    let fiftymoves=getfiftymovecount();
    if(getfiftymovecount()===0)
    {
        fen+=fiftymoves;
    }
    else {
        let firstfenhalfmoves=parseInt(fenarray[0].split(" ")[4]);
        fiftymoves=fiftymoves+firstfenhalfmoves;
        fen+=fiftymoves;
    }
    let moves=parseInt(fenarray[0].split(" ")[5]);
    let turn=fenarray[0].split(" ")[1];
    if(turn==="b")
    {
        fen+=" "+((Math.floor((movehistory.length+1)/2))+moves);
    }
    else
        fen+=" "+((Math.floor((movehistory.length)/2))+moves);


    return fen;
}
function getfiftymovecount()
{
    let br=0;
    for(let i=0;i<movehistory.length;i++)
    {
        br++;
        if (movehistory[i].piececapture!=="blank"||movehistory[i].piecetype==="pawn")
            br=0;
    }
    return br;
}
export function IsCheckMateorDraw(pieceColor,squarearray)
{

    let color=(pieceColor==="white")?"black":"white";
    let fen=constructFEN(squarearray);

    ////console.log("checking for the color "+pieceColor);
    if (getopposingmoves(pieceColor, squarearray).length === 0) {
        CheckmateSound();
        if(isCheck(color,squarearray))
        {
            let message="";
            pieceColor === "black" ? (message="Black Wins!") : (message="White Wins!");
            showMessage(message);
            let img=Array.from(document.getElementsByTagName("img"));
            img.forEach(pic => {
                pic.setAttribute('draggable', "false"); // Make the piece draggable
            });
            clearIntervals();
            return true;
        }
        if(!isCheck(color,squarearray))
        {
            let message="STALEMATE DRAW";
            showMessage(message);
            let img=Array.from(document.getElementsByTagName("img"));
            img.forEach(pic => {
                pic.setAttribute('draggable', "false"); // Make the piece draggable
            });
            clearIntervals();
            return true;
        }

    }
    if(isStringRepeated(fenarray))//%2 mora iako ne razbiram zaso
    {
        let img=Array.from(document.getElementsByTagName("img"));
        img.forEach(pic => {
            pic.setAttribute('draggable', "false"); // Make the piece draggable
        });
        let message="THREEFOLD REPETITION DRAW";
        showMessage(message);
        clearIntervals();
        return true;
    }
    if(insuffiecientmaterial(fen,squarearray))
    {
        let img=Array.from(document.getElementsByTagName("img"));
        img.forEach(pic => {
            pic.setAttribute('draggable', "false"); // Make the piece draggable
        });
        let message="Insufficient material Draw";
        showMessage(message);
        clearIntervals();
        return true;
    }
    ////console.log("parse in fo halfmoves fen: "+parseInt(fen.split(" ")[4]))
    if(parseInt(fen.split(" ")[4])>=100)
    {
        let img=Array.from(document.getElementsByTagName("img"));
        img.forEach(pic => {
            pic.setAttribute('draggable', "false"); // Make the piece draggable
        });
        let message="Fifty move count Draw";
        showMessage(message);
        clearIntervals();
        return true;
    }
    return false;

}
function isStringRepeated(array) {
    return array.some((string)=>{
        const fen = string.split(" ").slice(0,4).join(" ");
        return array.filter(
            (element)=>element.split(" ").slice(0,4).join(" ")===fen
        ).length>=3
    });
}
function insuffiecientmaterial(fen,squarearray)
{
    const pieces = fen.split(" ")[0];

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
    /*
    A king vs. a king.
    A king vs. a king and a knight.
    A king vs. a king and a bishop.
    A king and a knight vs. a king.
    A king and a bishop vs. a king.
     */
    if(wq+bq+wr+br+wp+bp>0){
        return false;
    }
    if(wk+bk>1){//ak e samo eden konj e draw inche ne e
        return false;
    }
    if((wb>0||bb>0)&&(wk+bk>0))//kral sam na strana ili 2 many money
        return false;

    if(wb>1||bb>1)
        return false;

    if(wb===1&&bb===1)
    {//vo sprotbina boja ne e ista boja e
       let whitebishop=squarearray.find((element)=>(element.piecetype==="bishop"&&element.piececolor==="white"));
       let blackbishop=squarearray.find((element)=>(element.piecetype==="bishop"&&element.piececolor==="white"));
       if((whitebishop.squareid.charCodeAt(0)+parseInt(whitebishop.squareid.charAt(1))-96)%2!==(blackbishop.squareid.charCodeAt(0)+parseInt(blackbishop.squareid.charAt(1))-96)%2)
        {
            return false;
        }
    }
    return true;
}
export function showMessage(message) {
     const modal=document.getElementById('messageModal');
    const messageText=document.getElementById('messageText');
    messageText.textContent=message;
    modal.style.display='block';
    setTimeout(() => {
        modal.style.display='none';
    }, 3000);
}
function colorsquare(startsquareid, moves,squarearray)
{
    let startpiece=squarearray.find((element)=>(element.squareid===startsquareid));
    let color=startpiece.piececolor;
    moves.forEach(squareid =>{
        let boardsquare=boardsquares[(8-parseInt(squareid.charAt(1)))*8+(squareid.charCodeAt(0)-97)];
        let arraysquare=squarearray.find((element)=>(element.squareid===squareid));
        if(GetEnPassant(startsquareid,squarearray).includes(squareid))
        {
            boardsquare.classList.add("enemysquare");
        }
        else{
            if(arraysquare.piececolor==="blank")
            {
                boardsquare.classList.add("blanksquare");

            }
            if(arraysquare.piececolor!=="blank"&&arraysquare.piececolor!==color)
            {
                boardsquare.classList.add("enemysquare");
            }
        }
        if(startpiece.piecetype==="king"&&(startsquareid==="e1"))
        {
            if(iscastle("c1",startsquareid,squarearray))
            {
                boardsquares[(8-1)*8+2].classList.add("blanksquare");
            }
            if(iscastle("g1",startsquareid,squarearray))
            {
                boardsquares[(8-1)*8+6].classList.add("blanksquare");
            }
        }
        if(startpiece.piecetype==="king"&&(startsquareid==="e8"))
        {
            if(iscastle("c8",startsquareid,squarearray))
            {
                boardsquares[2].classList.add("blanksquare");
            }
            if(iscastle("g8",startsquareid,squarearray))
            {
                boardsquares[6].classList.add("blanksquare");
            }
        }



    });
}
function clearsquarecolor()
{
    for(let square of boardsquares){
        square.classList.remove("blanksquare");
        square.classList.remove("enemysquare");
        square.classList.remove("hintsquare");

    }
}
export function colorcheck(color, squarearray)
{
    let piececolor=(color==="black")?"white":"black";
    let king=squarearray.find((element)=>(element.piececolor===piececolor&&element.piecetype==="king"));
    let squareid=king.squareid;
    //console.log(squareid+" of the king ");
    let kingsquare=boardsquares[(8-parseInt(squareid.charAt(1)))*8+(squareid.charCodeAt(0)-97)];
    for(let square of boardsquares)
    {
        square.classList.remove("checked");
    }
    if(isCheck(piececolor,squarearray))
    {
        //console.log("entered")
        kingsquare.classList.add("checked");
        CheckSound();
    }

}
function appendtojail(targetsquareid,squarearray)
{
    CaptureSound();
    let targetpiece=squarearray.find((element)=>(element.squareid)===targetsquareid);
    let piecetype=targetpiece.piecetype;
    let newpieceimg=document.createElement("img");
    console.log("id jail is sseeing "+targetpiece.piececolor+targetpiece.piecetype)
    let jail=document.getElementById(targetpiece.piececolor+targetpiece.piecetype);
    if(piecetype==="queen")
    {
        newpieceimg.src=(targetpiece.piececolor==="white")?"belakarlica.png":"crnakarlica.png";
        newpieceimg.alt=(targetpiece.piececolor==="white")?"bela kralica":"crna kralica";
    }
    if(piecetype==="knight")
    {
        newpieceimg.src=(targetpiece.piececolor==="white")?"belkon.png":"crnkon.png";
        newpieceimg.alt=(targetpiece.piececolor==="white")?"bel konj":"crn konj";
    }
    if(piecetype==="pawn")
    {
        newpieceimg.src=(targetpiece.piececolor==="white")?"belpionstv.png":"crnpion.png";
        newpieceimg.alt=(targetpiece.piececolor==="white")?"bel pion":"crn pion";
    }
    if(piecetype==="rook")
    {
        newpieceimg.src=(targetpiece.piececolor==="white")?"beltop.png":"crntop.png";
        newpieceimg.alt=(targetpiece.piececolor==="white")?"bel top":"crn top";
    }
    if(piecetype==="bishop")
    {
        newpieceimg.src=(targetpiece.piececolor==="white")?"bellovec.png":"crnlovec.png";
        newpieceimg.alt=(targetpiece.piececolor==="white")?"bel lovec":"crn lovec";
    }
    newpieceimg.classList.add("imgjail");
    jail.appendChild(newpieceimg);

}

function checksquareid()
{
    for(let square of boardsquares)
    {
        square.addEventListener("click",function (e)
        {
            ////console.log(e.target.id);
            ////console.log("class proverka "+e.target.className)

        })
    }
}

function checkpiececlass()
{
    let pieces=document.getElementsByClassName("piece")
    for(let piece of pieces)
    {
        piece.addEventListener("click",function (e)
        {
            ////console.log(e.target.id);
            ////console.log("class proverka "+e.target.className)

        })
    }
}
checksquareid();

function checksquareobject()
{
    for(let i=0;i<64;i++)
    {
        boardsquares[i].addEventListener("click",function(e)
        {
            let pole=squarearray.find((element=>element.squareid===boardsquares[i].id));
             console.log(pole);
             console.log("Piece ID: " + pole.pieceId);

        })
    }
}
checksquareobject();
function proba()
{
    let i=0
    for(let square of boardsquares)
    {
        if(i%8===0)
        {
            square.classList.add("firstcolumn")
        }
        if(i>=56)
        {
            square.classList.add("firstrow")
        }
        i++;
        square.setAttribute('data-file', square.id.charAt(0));
        square.setAttribute('data-rank', square.id.charAt(1));
    }



}
proba();