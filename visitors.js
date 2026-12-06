window.VisitorsModule = (() => {
    const SKIN_PALETTES = [['#f9e4d2','#e3c7ae'],['#f5dec8','#ddc0a5'],['#f2d5bc','#d6b498'],['#ecc9ad','#cfa88a'],['#e3ba98','#c49674'],['#d6a682','#b5825e'],['#f8e6d8','#dfcab8'],['#edd1b8','#cfaf94'],['#c8946e','#a3704d'],['#f4dfd0','#d8bfb0']];
    const HAIR_PALETTES = [{hair:'#1a1c22',hi:'#4e5666'},{hair:'#2b2420',hi:'#615249'},{hair:'#6e472b',hi:'#9e6d49'},{hair:'#9c6334',hi:'#cc8c56'},{hair:'#b83b2a',hi:'#e36452'},{hair:'#cfa346',hi:'#f2cf79'},{hair:'#e3d5a8',hi:'#fff7db'},{hair:'#dcdad3',hi:'#ffffff'},{hair:'#253347',hi:'#526f96'},{hair:'#3b5978',hi:'#6d98c4'},{hair:'#24382f',hi:'#4e7865'},{hair:'#4a6b53',hi:'#7aa686'},{hair:'#3d2847',hi:'#734e85'},{hair:'#6b3b54',hi:'#9e5d7f'},{hair:'#545861',hi:'#8c929e'}];
    const EYE_COLORS = ['#4e6e85','#4a76a8','#2b5b8c','#c98422','#d49b2a','#2e7d5b','#498f5c','#6b4e31','#8f3434','#6b4685','#5c636e','#3a8891'];

    const FEMALE_HAIR = ['twintails','braid','loose_strands','eyebang_long','ponytail','bob','wavy'];
    const MALE_HAIR = ['short','slick','undercut','sidepart','messy','spiky','neat','curtains','low_tail','pompadour','mullet','swept','quiff','bowl','fade'];
    const EXPRESSIONS = ['serious','smirk','tired','grin','grumpy','calm','stoic','stern','wry','suspicious','brooding','confident'];
    const ACCESSORY_MODES = ['none','none','none','glasses','round_glasses','scar','bandage','stubble','eyepatch','goatee','mustache','soul_patch'];

    const BUYER_POSES = [
        {id:'clipboard_pose',prop:'clipboard',leftPose:'down',rightPose:'hold'},
        {id:'radio_pose',prop:'radio',leftPose:'hip',rightPose:'hold_high'},
        {id:'chin_pose',prop:'none',leftPose:'hip',rightPose:'chin'},
        {id:'crossed_pose',prop:'none',leftPose:'crossed',rightPose:'crossed'}
    ];
    const SELLER_POSES = [
        {id:'sack_pose',prop:'sack',leftPose:'down',rightPose:'hold'},
        {id:'case_pose',prop:'case',leftPose:'hip',rightPose:'hold_low'},
        {id:'crate_pose',prop:'crate',leftPose:'support',rightPose:'hold_chest'},
        {id:'scroll_pose',prop:'folder',leftPose:'down',rightPose:'hold'}
    ];

    const FACTIONS_POOL = [
        {id:'hana',factionType:'association',num:'I',name:'Хана',style:'hana',minRank:1,maxRank:3,weight:4,trim:'#d9a73e',band:'#1b1d22',bandTxt:'#f5d77f',coat:'#f7f6f2',pants:'#ecebe6'},
        {id:'cinq',factionType:'association',num:'XI',name:'Сенк',style:'cinq',minRank:2,maxRank:5,weight:3,trim:'#8ab4d9',band:'#284a70',bandTxt:'#ffffff',coat:'#223142',pants:'#191d24'},
        {id:'shi',factionType:'association',num:'IV',name:'Си',style:'shi',minRank:2,maxRank:5,weight:3,trim:'#9c2222',band:'#6e1616',bandTxt:'#ffffff',coat:'#181a1f',pants:'#141519'},
        {id:'liu',factionType:'association',num:'VI',name:'Лю',style:'liu',minRank:2,maxRank:6,weight:4,trim:'#f2c14e',band:'#7d1714',bandTxt:'#ffe49e',coat:'#9e201b',pants:'#16181c',bareHands:true,hood:'#7d1714'},
        {id:'seven',factionType:'association',num:'VII',name:'Севен',style:'seven',minRank:3,maxRank:7,weight:4,trim:'#8ec49b',band:'#1c2b24',bandTxt:'#a8e6b8',coat:'#2f4a3c',pants:'#181d1b'},
        {id:'dieci',factionType:'association',num:'X',name:'Дьёчи',style:'dieci',minRank:3,maxRank:6,weight:3,trim:'#f2c94c',band:'#24221d',bandTxt:'#f2c94c',coat:'#1b1c20',pants:'#16171a'},
        {id:'zwei',factionType:'association',num:'II',name:'Цвай',style:'zwei',minRank:5,maxRank:9,weight:6,trim:'#e0d68a',band:'#1e354d',bandTxt:'#ffffff',coat:'#23354a',pants:'#181b20'},
        {id:'nine',factionType:'association',num:'IX',name:'Девять',style:'nine',minRank:6,maxRank:9,weight:3,trim:'#76b5a0',band:'#2c473e',bandTxt:'#b8f2df',coat:'#4c706a',pants:'#1c2124',hood:'#496e68'}
    ];
    const SCAVENGER_OUTFITS = [
        {id:'scav_rust',factionType:'backstreets',num:'УТЛ',name:'Подворотня',style:'scav',coat:'#453323',pants:'#262421',trim:'#c9923e',band:'#57422e',bandTxt:'#f2dec4',hood:'#453323'},
        {id:'scav_ash',factionType:'backstreets',num:'ПДВ',name:'Трущобы',style:'scav',coat:'#2d3633',pants:'#222423',trim:'#9aa3ad',band:'#3d4a45',bandTxt:'#e6ecea',hood:'#2d3633'}
    ];
    const STATIC_FALLBACK_APP = {gender:'male',heightShift:0,head:{gender:'male',skin:SKIN_PALETTES[0],hair:'#1a1c22',hi:'#4e5666',eye:'#4e6e85',hairType:'short',expr:'serious',acc:'none'},outfit:FACTIONS_POOL[6],pose:BUYER_POSES[0]};

    const poly = (ctx,pts,fill,stroke,lw=1.5,close=true) => {
        ctx.beginPath();
        pts.forEach((p,i)=>i===0?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]));
        if(close) ctx.closePath();
        if(fill){ctx.fillStyle=fill;ctx.fill();}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
    };

    const drawSleeve = (ctx,x1,y1,x2,y2,x3,y3,fill,stroke,w=13) => {
        ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3);
        ctx.strokeStyle=stroke; ctx.lineWidth=w+3.2; ctx.stroke();
        ctx.strokeStyle=fill; ctx.lineWidth=w; ctx.stroke();
        ctx.restore();
    };

    const drawLiuFlame = (ctx,x,y,s=1,fx=1) => {
        ctx.save(); ctx.translate(x,y); ctx.scale(s*fx,s);
        ctx.strokeStyle='#f5ca5c'; ctx.lineWidth=1.5; ctx.beginPath();
        ctx.moveTo(0,6); ctx.bezierCurveTo(-5,1,-4,-6,1,-9); ctx.bezierCurveTo(0,-4,4,-3,3,2);
        ctx.moveTo(2,5); ctx.bezierCurveTo(6,2,7,-3,5,-6); ctx.moveTo(-2,4); ctx.quadraticCurveTo(-6,1,-5,-3);
        ctx.stroke(); ctx.fillStyle='#ffe58f'; ctx.beginPath(); ctx.arc(0.5,-10.5,1.2,0,Math.PI*2); ctx.fill();
        ctx.restore();
    };

    const drawHairBack = (ctx,cx,cy,h) => {
        const ht=h.hairType, isFem=h.gender==='female';
        ctx.fillStyle=h.hair; ctx.strokeStyle='#111216'; ctx.lineWidth=1.4;
        if(ht==='twintails'){
            [-1,1].forEach(d=>{
                ctx.beginPath(); ctx.moveTo(cx+d*22,cy-16);
                ctx.bezierCurveTo(cx+d*44,cy-14,cx+d*46,cy+28,cx+d*34,cy+56);
                ctx.quadraticCurveTo(cx+d*25,cy+36,cx+d*23,cy+4); ctx.closePath(); ctx.fill(); ctx.stroke();
                ctx.fillStyle='#d9a73e'; ctx.fillRect(cx+d*23-2,cy-18,4,6); ctx.fillStyle=h.hair;
            });
        } else if(ht==='braid'){
            [18,30,42,52].forEach((dy,i)=>{ctx.beginPath();ctx.ellipse(cx-21-i*1.2,cy+dy,5.5-i*0.4,7,0.2,0,Math.PI*2);ctx.fill();ctx.stroke();});
        } else if(ht==='ponytail'){
            ctx.beginPath(); ctx.moveTo(cx+14,cy-26); ctx.bezierCurveTo(cx+42,cy-28,cx+48,cy+4,cx+35,cy+42);
            ctx.quadraticCurveTo(cx+26,cy+22,cx+21,cy); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if(ht==='low_tail'){
            ctx.beginPath(); ctx.moveTo(cx-10,cy+14); ctx.bezierCurveTo(cx-17,cy+30,cx-14,cy+46,cx-7,cy+52);
            ctx.quadraticCurveTo(cx-4,cy+36,cx-5,cy+16); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.beginPath();
        if(ht==='eyebang_long'||ht==='loose_strands'||ht==='wavy'){
            ctx.moveTo(cx-31,cy-10); ctx.bezierCurveTo(cx-41,cy+16,cx-40,cy+48,cx-26,cy+62);
            ctx.lineTo(cx+26,cy+62); ctx.bezierCurveTo(cx+40,cy+48,cx+41,cy+16,cx+31,cy-10);
        } else if(ht==='mullet'){
            ctx.moveTo(cx-26,cy-8); ctx.bezierCurveTo(cx-31,cy+12,cx-29,cy+32,cx-20,cy+40);
            ctx.lineTo(cx+20,cy+40); ctx.bezierCurveTo(cx+29,cy+32,cx+31,cy+12,cx+26,cy-8);
        } else if(isFem){
            ctx.moveTo(cx-28,cy-10); ctx.bezierCurveTo(cx-32,cy+8,cx-26,cy+22,cx-15,cy+24);
            ctx.lineTo(cx+15,cy+24); ctx.bezierCurveTo(cx+26,cy+22,cx+32,cy+8,cx+28,cy-10);
        } else {
            ctx.moveTo(cx-26,cy-12); ctx.lineTo(cx-24,cy+10); ctx.lineTo(cx-12,cy+16);
            ctx.lineTo(cx+12,cy+16); ctx.lineTo(cx+24,cy+10); ctx.lineTo(cx+26,cy-12);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
    };

    const drawStandardHead = (ctx,{lookX,lookY,head,visor,hasCinqHat,forceGoggles,yShift=0}) => {
        const cx=112+lookX*2.8, cy=78+lookY*1.4+yShift;
        const h=head||STATIC_FALLBACK_APP.head, isFem=h.gender==='female', expr=h.expr||'serious', ht=h.hairType;

        const fg=ctx.createLinearGradient(cx-26,cy-26,cx+26,cy+28);
        fg.addColorStop(0,h.skin[0]); fg.addColorStop(1,h.skin[1]);
        ctx.fillStyle=fg; ctx.strokeStyle='#2b2019'; ctx.lineWidth=1.4;
        ctx.beginPath(); ctx.moveTo(cx-25,cy-14);
        ctx.bezierCurveTo(cx-25,cy-34,cx+25,cy-34,cx+25,cy-14);
        if(isFem){ctx.bezierCurveTo(cx+24,cy+10,cx+12,cy+26,cx,cy+27);ctx.bezierCurveTo(cx-12,cy+26,cx-24,cy+10,cx-25,cy-14);}
        else{ctx.bezierCurveTo(cx+25,cy+12,cx+17,cy+29,cx,cy+31);ctx.bezierCurveTo(cx-17,cy+29,cx-25,cy+12,cx-25,cy-14);}
        ctx.fill(); ctx.stroke();

        ctx.fillStyle=h.skin[1]; ctx.strokeStyle='#2b2019'; ctx.lineWidth=1.2;
        [-25,25].forEach(dx=>{ctx.beginPath();ctx.ellipse(cx+dx,cy+2,2.6,5.2,0,0,Math.PI*2);ctx.fill();ctx.stroke();});

        if(!isFem && h.acc==='stubble'){
            ctx.fillStyle='rgba(30,26,24,0.12)';
            ctx.beginPath(); ctx.moveTo(cx-17,cy+13); ctx.bezierCurveTo(cx-14,cy+25,cx-7,cy+29.5,cx,cy+30);
            ctx.bezierCurveTo(cx+7,cy+29.5,cx+14,cy+25,cx+17,cy+13); ctx.quadraticCurveTo(cx,cy+19,cx-17,cy+13); ctx.closePath(); ctx.fill();
        }
        if(isFem||expr==='smirk'||expr==='grin'){
            ctx.fillStyle=isFem?'rgba(225,115,110,0.22)':'rgba(220,110,105,0.13)';
            [-14,14].forEach(dx=>{ctx.beginPath();ctx.ellipse(cx+dx,cy+8,5,2.4,0,0,Math.PI*2);ctx.fill();});
        }
        if(h.acc==='scar'){ctx.strokeStyle='rgba(155,75,70,0.68)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(cx+7,cy+6);ctx.lineTo(cx+17,cy+14);ctx.stroke();}
        else if(h.acc==='bandage'){ctx.fillStyle='#ece6d5';ctx.strokeStyle='#6b604e';ctx.lineWidth=1;ctx.save();ctx.translate(cx-13,cy+11);ctx.rotate(-0.25);ctx.fillRect(-5,-2.5,10,5);ctx.strokeRect(-5,-2.5,10,5);ctx.restore();}

        const ex=lookX*1.6, ey=lookY*1.1;
        [-11,11].forEach(dx=>{
            ctx.strokeStyle='#1e1b18';
            if(expr==='grin'&&dx<0){ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(cx+dx-5,cy+1);ctx.quadraticCurveTo(cx+dx,cy-2,cx+dx+5,cy+1);ctx.stroke();}
            else{
                const narrow=expr==='tired'||expr==='stoic'||expr==='suspicious'||expr==='brooding';
                const eyeH=narrow?2.5:(isFem?4.1:3.3);
                ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(cx+dx,cy+1,6,eyeH,dx<0?0.05:-0.05,0,Math.PI*2);ctx.fill();
                ctx.fillStyle=h.eye;ctx.beginPath();ctx.arc(cx+dx+ex,cy+1+ey,narrow?2.1:(isFem?2.9:2.5),0,Math.PI*2);ctx.fill();
                if(isFem||expr==='smirk'||expr==='grin'||expr==='calm'||expr==='confident'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx+dx+ex-1,cy+ey,0.95,0,Math.PI*2);ctx.fill();}
                ctx.lineWidth=isFem?2.0:1.75;ctx.beginPath();
                if(narrow){ctx.moveTo(cx+dx-6,cy-0.6);ctx.lineTo(cx+dx+6,cy-0.6);}
                else{ctx.moveTo(cx+dx-6,cy-1);ctx.quadraticCurveTo(cx+dx,cy-3.3,cx+dx+6,cy-1);}
                ctx.stroke();
                if(isFem){ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(cx+dx+(dx<0?-6:6),cy-1.5);ctx.lineTo(cx+dx+(dx<0?-8.5:8.5),cy-3.5);ctx.stroke();}
            }
            ctx.lineWidth=isFem?1.2:1.65;ctx.beginPath();
            if(expr==='grumpy'||expr==='stern'||expr==='brooding'){ctx.moveTo(cx+dx-5.5,cy-(dx<0?6.8:4.0));ctx.lineTo(cx+dx+5.5,cy-(dx<0?4.0:6.8));}
            else if(expr==='tired'){ctx.moveTo(cx+dx-5,cy-(dx<0?4.5:6.2));ctx.lineTo(cx+dx+5,cy-(dx<0?6.2:4.5));}
            else if(expr==='wry'||expr==='suspicious'||expr==='confident'){ctx.moveTo(cx+dx-5,cy-(dx<0?4.6:7.0));ctx.lineTo(cx+dx+5,cy-(dx<0?4.6:6.2));}
            else{ctx.moveTo(cx+dx-5,cy-5.5);ctx.quadraticCurveTo(cx+dx,cy-7.5,cx+dx+5,cy-5.5);}
            ctx.stroke();
        });

        ctx.strokeStyle='#5c382e';ctx.lineWidth=1.35;ctx.beginPath();
        if(expr==='smirk'||expr==='wry'||expr==='confident'){ctx.moveTo(cx-4.5,cy+17.5);ctx.quadraticCurveTo(cx+1,cy+18.5,cx+6,cy+15);}
        else if(expr==='grin'||expr==='calm'){ctx.moveTo(cx-5,cy+16.5);ctx.quadraticCurveTo(cx,cy+20,cx+5,cy+16.5);}
        else if(expr==='grumpy'||expr==='stern'||expr==='brooding'){ctx.moveTo(cx-5,cy+18.8);ctx.quadraticCurveTo(cx,cy+16.2,cx+5,cy+18.8);}
        else if(expr==='suspicious'){ctx.moveTo(cx-4,cy+17.5);ctx.lineTo(cx+5,cy+16.8);}
        else{ctx.moveTo(cx-4,cy+17.5);ctx.lineTo(cx+4,cy+17.5);}
        ctx.stroke();

        if(!isFem && (h.acc==='mustache'||h.acc==='goatee'||h.acc==='soul_patch')){
            ctx.fillStyle=h.hair; ctx.strokeStyle='#111216'; ctx.lineWidth=1.0;
            if(h.acc==='mustache'||h.acc==='goatee'){
                ctx.beginPath(); ctx.moveTo(cx,cy+12.8); ctx.quadraticCurveTo(cx-4.5,cy+12.2,cx-8.5,cy+15.2);
                ctx.quadraticCurveTo(cx-4,cy+14.8,cx,cy+14.1); ctx.quadraticCurveTo(cx+4,cy+14.8,cx+8.5,cy+15.2);
                ctx.quadraticCurveTo(cx+4.5,cy+12.2,cx,cy+12.8); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            if(h.acc==='goatee'||h.acc==='soul_patch'){
                ctx.beginPath(); ctx.moveTo(cx-3.8,cy+20.5); ctx.lineTo(cx+3.8,cy+20.5);
                ctx.quadraticCurveTo(cx+4.5,cy+26,cx,cy+29.5); ctx.quadraticCurveTo(cx-4.5,cy+26,cx-3.8,cy+20.5);
                ctx.closePath(); ctx.fill(); ctx.stroke();
            }
        }

        if(h.acc==='eyepatch'){
            ctx.strokeStyle='#141519';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(cx-24,cy-8);ctx.lineTo(cx+24,cy+5);ctx.stroke();
            ctx.fillStyle='#181a20';ctx.beginPath();ctx.ellipse(cx+11,cy+1,7.2,5.2,-0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
        } else if(!visor && (h.glasses||h.acc==='glasses')){
            ctx.strokeStyle='#1e2229';ctx.lineWidth=1.4;ctx.fillStyle='rgba(210,235,255,0.16)';
            [-18,4].forEach(ox=>{ctx.strokeRect(cx+ox,cy-4,14,9);ctx.fillRect(cx+ox,cy-4,14,9);});
            ctx.beginPath();ctx.moveTo(cx-4,cy);ctx.lineTo(cx+4,cy);ctx.stroke();
        } else if(!visor && h.acc==='round_glasses'){
            ctx.strokeStyle='#8c6d3f';ctx.lineWidth=1.4;ctx.fillStyle='rgba(255,240,200,0.14)';
            [-11,11].forEach(ox=>{ctx.beginPath();ctx.arc(cx+ox,cy+0.5,6.5,0,Math.PI*2);ctx.fill();ctx.stroke();});
            ctx.beginPath();ctx.moveTo(cx-4.5,cy+0.5);ctx.lineTo(cx+4.5,cy+0.5);ctx.stroke();
        } else if(visor){
            ctx.strokeStyle='#e3b354';ctx.lineWidth=1.6;ctx.fillStyle='rgba(227,179,84,0.18)';
            ctx.beginPath();ctx.roundRect(cx+3,cy-5,16,11,2.5);ctx.fill();ctx.stroke();
        }

        ctx.fillStyle=h.hair;ctx.strokeStyle='#0f1014';ctx.lineWidth=1.4;ctx.beginPath();
        if(ht==='eyebang_long'){
            ctx.moveTo(cx-29,cy+14);ctx.bezierCurveTo(cx-32,cy-26,cx-12,cy-38,cx,cy-34);ctx.bezierCurveTo(cx+12,cy-38,cx+32,cy-26,cx+29,cy+14);
            ctx.lineTo(cx+23,cy+8);ctx.quadraticCurveTo(cx+15,cy-10,cx+4,cy-8);ctx.quadraticCurveTo(cx-8,cy+6,cx-18,cy+7);ctx.lineTo(cx-23,cy+12);
        } else if(ht==='loose_strands'){
            ctx.moveTo(cx-30,cy+28);ctx.bezierCurveTo(cx-33,cy-24,cx-12,cy-38,cx,cy-34);ctx.bezierCurveTo(cx+12,cy-38,cx+33,cy-24,cx+30,cy+28);
            ctx.lineTo(cx+23,cy+24);ctx.bezierCurveTo(cx+22,cy+4,cx+18,cy-12,cx+3,cy-16);ctx.lineTo(cx,cy-4);ctx.lineTo(cx-3,cy-16);ctx.bezierCurveTo(cx-18,cy-12,cx-22,cy+4,cx-23,cy+24);
        } else if(ht==='twintails'||ht==='braid'||ht==='wavy'){
            ctx.moveTo(cx-29,cy+14);ctx.bezierCurveTo(cx-32,cy-26,cx-12,cy-38,cx,cy-34);ctx.bezierCurveTo(cx+12,cy-38,cx+32,cy-26,cx+29,cy+14);
            ctx.lineTo(cx+23,cy+10);ctx.quadraticCurveTo(cx+18,cy-13,cx+2,cy-18);ctx.quadraticCurveTo(cx-16,cy-13,cx-23,cy+10);
        } else if(ht==='slick'||ht==='ponytail'){
            ctx.moveTo(cx-26,cy-3);ctx.bezierCurveTo(cx-28,cy-32,cx-10,cy-38,cx,cy-38);ctx.bezierCurveTo(cx+10,cy-38,cx+28,cy-32,cx+26,cy-3);
            ctx.lineTo(cx+23,cy-8);ctx.quadraticCurveTo(cx+18,cy-20,cx,cy-21);ctx.quadraticCurveTo(cx-18,cy-20,cx-23,cy-8);
        } else if(ht==='pompadour'||ht==='quiff'){
            const topH=ht==='pompadour'?-43:-41;
            ctx.moveTo(cx-26,cy-4);ctx.bezierCurveTo(cx-28,cy-30,cx-14,cy+topH,cx+3,cy+topH);ctx.bezierCurveTo(cx+20,cy+topH+1,cx+29,cy-26,cx+26,cy-4);
            ctx.lineTo(cx+22,cy-10);ctx.quadraticCurveTo(cx+14,cy-21,cx,cy-20);ctx.quadraticCurveTo(cx-14,cy-21,cx-22,cy-10);
        } else if(ht==='curtains'){
            ctx.moveTo(cx-27,cy+1);ctx.bezierCurveTo(cx-29,cy-27,cx-11,cy-38,cx,cy-36);ctx.bezierCurveTo(cx+11,cy-38,cx+29,cy-27,cx+27,cy+1);
            ctx.lineTo(cx+23,cy-3);ctx.quadraticCurveTo(cx+14,cy-13,cx+1,cy-17);ctx.lineTo(cx,cy-9);ctx.lineTo(cx-1,cy-17);ctx.quadraticCurveTo(cx-14,cy-13,cx-23,cy-3);
        } else if(ht==='swept'){
            ctx.moveTo(cx-27,cy+2);ctx.bezierCurveTo(cx-29,cy-28,cx-10,cy-39,cx+6,cy-38);ctx.bezierCurveTo(cx+22,cy-37,cx+29,cy-21,cx+27,cy+2);
            ctx.lineTo(cx+23,cy-5);ctx.quadraticCurveTo(cx+8,cy-11,cx-10,cy-6);ctx.quadraticCurveTo(cx-18,cy-9,cx-23,cy-1);
        } else if(ht==='bowl'){
            ctx.moveTo(cx-27,cy-4);ctx.bezierCurveTo(cx-29,cy-33,cx-12,cy-39,cx,cy-39);ctx.bezierCurveTo(cx+12,cy-39,cx+29,cy-33,cx+27,cy-4);
            ctx.quadraticCurveTo(cx,cy-11,cx-27,cy-4);
        } else if(ht==='undercut'||ht==='fade'){
            ctx.moveTo(cx-26,cy-4);ctx.bezierCurveTo(cx-27,cy-33,cx-8,cy-40,cx+8,cy-38);ctx.bezierCurveTo(cx+23,cy-36,cx+28,cy-21,cx+26,cy-4);
            ctx.lineTo(cx+23,cy-9);ctx.quadraticCurveTo(cx+12,cy-16,cx-6,cy-9);ctx.lineTo(cx-23,cy-7);
        } else if(ht==='spiky'){
            ctx.moveTo(cx-27,cy+1);ctx.lineTo(cx-31,cy-18);ctx.lineTo(cx-20,cy-24);ctx.lineTo(cx-14,cy-38);ctx.lineTo(cx-2,cy-31);
            ctx.lineTo(cx+8,cy-40);ctx.lineTo(cx+18,cy-27);ctx.lineTo(cx+30,cy-20);ctx.lineTo(cx+27,cy+1);
            ctx.lineTo(cx+22,cy-8);ctx.lineTo(cx+11,cy-13);ctx.lineTo(cx+2,cy-5);ctx.lineTo(cx-8,cy-13);ctx.lineTo(cx-21,cy-7);
        } else if(ht==='bob'){
            ctx.moveTo(cx-29,cy+10);ctx.bezierCurveTo(cx-33,cy-25,cx-14,cy-38,cx+3,cy-37);ctx.bezierCurveTo(cx+22,cy-36,cx+33,cy-20,cx+29,cy+10);
            ctx.lineTo(cx+22,cy+4);ctx.quadraticCurveTo(cx+10,cy-11,cx-3,cy-4);ctx.quadraticCurveTo(cx-14,cy-10,cx-22,cy+4);
        } else if(ht==='sidepart'){
            ctx.moveTo(cx-27,cy+2);ctx.bezierCurveTo(cx-29,cy-27,cx-11,cy-38,cx+4,cy-37);ctx.bezierCurveTo(cx+20,cy-36,cx+29,cy-21,cx+27,cy+2);
            ctx.lineTo(cx+23,cy-4);ctx.quadraticCurveTo(cx+8,cy-15,cx-14,cy-5);ctx.lineTo(cx-22,cy+1);
        } else if(ht==='messy'){
            ctx.moveTo(cx-27,cy+1);ctx.bezierCurveTo(cx-30,cy-27,cx-11,cy-39,cx+2,cy-38);ctx.bezierCurveTo(cx+17,cy-38,cx+30,cy-24,cx+27,cy+1);
            ctx.lineTo(cx+23,cy-6);ctx.lineTo(cx+14,cy-12);ctx.lineTo(cx+8,cy-4);ctx.lineTo(cx,cy-13);ctx.lineTo(cx-8,cy-4);ctx.lineTo(cx-16,cy-11);ctx.lineTo(cx-23,cy-5);
        } else {
            ctx.moveTo(cx-27,cy+1);ctx.bezierCurveTo(cx-29,cy-28,cx-10,cy-38,cx+2,cy-37);ctx.bezierCurveTo(cx+17,cy-36,cx+29,cy-23,cx+27,cy+1);
            ctx.lineTo(cx+23,cy-7);ctx.quadraticCurveTo(cx+12,cy-13,cx+3,cy-6);ctx.quadraticCurveTo(cx-7,cy-13,cx-20,cy-7);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        if(!isFem && !['mullet','low_tail'].includes(ht)){
            ctx.fillStyle=h.hair;
            ctx.fillRect(cx-25.5,cy-7,2.4,7);
            ctx.fillRect(cx+23.1,cy-7,2.4,7);
        }

        if(h.hi && ht!=='spiky'){
            ctx.strokeStyle=h.hi; ctx.lineWidth=1.8; ctx.beginPath();
            if(ht==='curtains'){
                ctx.moveTo(cx-16,cy-24); ctx.quadraticCurveTo(cx-9,cy-28,cx-3,cy-25);
                ctx.moveTo(cx+3,cy-25); ctx.quadraticCurveTo(cx+9,cy-28,cx+16,cy-24);
            } else {
                const hyOff=(ht==='pompadour'||ht==='quiff')?-34:-27;
                ctx.moveTo(cx-11,cy+hyOff); ctx.quadraticCurveTo(cx,cy+hyOff-4,cx+12,cy+hyOff+1);
            }
            ctx.stroke();
        }

        if(h.goggles||forceGoggles){
            ctx.fillStyle='#252b30';ctx.fillRect(cx-27,cy-22,54,7);
            ctx.fillStyle=forceGoggles?'#80b3a3':'#d98a2b';ctx.strokeStyle='#121417';ctx.lineWidth=1.6;
            ctx.beginPath();ctx.roundRect(cx-17,cy-24,15,10,2);ctx.roundRect(cx+2,cy-24,15,10,2);ctx.fill();ctx.stroke();
        }
        if(hasCinqHat){
            ctx.fillStyle='#28384d';ctx.strokeStyle='#101620';ctx.lineWidth=1.7;
            ctx.beginPath();ctx.ellipse(cx,cy-24,54,13,-0.06,0,Math.PI*2);ctx.fill();ctx.stroke();
            ctx.fillStyle='#f5f4ef';ctx.strokeStyle='#2b323d';ctx.lineWidth=1.2;
            ctx.beginPath();ctx.moveTo(cx-18,cy-28);ctx.quadraticCurveTo(cx-46,cy-52,cx-52,cy-64);ctx.quadraticCurveTo(cx-34,cy-56,cx-12,cy-32);ctx.closePath();ctx.fill();ctx.stroke();
            poly(ctx,[[cx-24,cy-24],[cx-19,cy-52],[cx,cy-55],[cx+19,cy-52],[cx+24,cy-24]],'#1f2b3b','#101620',1.6);
            ctx.fillStyle='#8ab4d9';ctx.fillRect(cx-22,cy-29,44,4);
        }
    };

    const drawArmBand = (ctx,bx,by,o) => {
        ctx.fillStyle=o.band;ctx.fillRect(bx,by,20,14);ctx.strokeStyle=o.trim;ctx.lineWidth=1.3;ctx.strokeRect(bx,by,20,14);
        ctx.fillStyle=o.bandTxt;ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(o.num,bx+10,by+10);
    };

    const drawArmsAndProps = (ctx,{tx,ty,o,st,handFill,pose,isFem}) => {
        const p=pose||BUYER_POSES[0], sm=st==='hana'?'#3a3f47':'#0e1013', shIn=isFem?3:0, slW=isFem?11.5:13;
        if(p.id==='crossed_pose'||p.id==='crate_pose'){
            const ic=p.id==='crate_pose';
            drawSleeve(ctx,145+tx-shIn,122+ty,158+tx-shIn,150+ty,ic?132+tx:122+tx,ic?159+ty:156+ty,o.coat,sm,slW);
            drawArmBand(ctx,145+tx-shIn,136+ty,o);
            if(ic){
                ctx.fillStyle='#333b42';ctx.strokeStyle=o.trim;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(72+tx,144+ty,56,32,3);ctx.fill();ctx.stroke();
                ctx.fillStyle='#1e2429';ctx.fillRect(76+tx,152+ty,48,4);ctx.fillStyle=o.band;ctx.fillRect(88+tx,147+ty,24,10);ctx.strokeStyle=o.trim;ctx.lineWidth=1;ctx.strokeRect(88+tx,147+ty,24,10);
            }
            drawSleeve(ctx,79+tx+shIn,122+ty,ic?60+tx+shIn:66+tx+shIn,150+ty,ic?76+tx:102+tx,ic?159+ty:156+ty,o.coat,sm,slW);
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();
            ctx.roundRect((ic?72:100)+tx,(ic?154:150)+ty,12,11,3);ctx.roundRect((ic?122:112)+tx,(ic?154:150)+ty,12,11,3);ctx.fill();ctx.stroke();
            return;
        }
        if(p.leftPose==='hip'){
            const hipX=isFem?138+tx:144+tx;
            drawSleeve(ctx,145+tx-shIn,122+ty,162+tx-shIn,151+ty,hipX,178+ty,o.coat,sm,slW);drawArmBand(ctx,147+tx-shIn,137+ty,o);
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(hipX-7,173+ty,12,12,3);ctx.fill();ctx.stroke();
        } else {
            drawSleeve(ctx,145+tx-shIn,122+ty,156+tx-shIn,152+ty,158+tx-shIn,184+ty,o.coat,sm,slW);
            if(st==='liu'){drawLiuFlame(ctx,157+tx-shIn,166+ty,0.85,-1);ctx.fillStyle='#f5ca5c';ctx.fillRect(151+tx-shIn,178+ty,14,2.5);}
            else if(st==='zwei'){ctx.fillStyle='#e8e6d8';ctx.fillRect(151+tx-shIn,172+ty,14,3);}
            else if(st==='seven'){ctx.fillStyle='#8ec49b';ctx.fillRect(151+tx-shIn,174+ty,14,2.5);}
            else if(st==='shi'){ctx.fillStyle='#851b1b';[136,162,178].forEach(yp=>ctx.fillRect(151+tx-shIn,yp+ty,13,3));}
            drawArmBand(ctx,146+tx-shIn,138+ty,o);
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(151+tx-shIn,184+ty,13,14,4);ctx.fill();ctx.stroke();
            if(st==='dieci'){ctx.strokeStyle='#ffe066';ctx.lineWidth=1.5;ctx.strokeRect(154+tx-shIn,187+ty,7,7);}
        }
        if(p.rightPose==='chin'){
            drawSleeve(ctx,79+tx+shIn,122+ty,61+tx+shIn,151+ty,88+tx,118+ty,o.coat,sm,slW);
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(87+tx,108+ty,12,12,3);ctx.fill();ctx.stroke();
        } else if(p.rightPose==='hold_low'){
            drawSleeve(ctx,79+tx+shIn,122+ty,65+tx+shIn,152+ty,58+tx+shIn,176+ty,o.coat,sm,slW);
            if(p.prop==='case'){
                ctx.fillStyle='#242930';ctx.strokeStyle=o.trim;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(22+tx+shIn,184+ty,52,34,4);ctx.fill();ctx.stroke();
                ctx.strokeStyle='#111317';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(46+tx+shIn,184+ty);ctx.lineTo(46+tx+shIn,177+ty);ctx.lineTo(60+tx+shIn,177+ty);ctx.lineTo(60+tx+shIn,184+ty);ctx.stroke();
                ctx.fillStyle=o.trim;ctx.fillRect(32+tx+shIn,194+ty,6,8);ctx.fillRect(58+tx+shIn,194+ty,6,8);
            }
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(50+tx+shIn,173+ty,14,11,3);ctx.fill();ctx.stroke();
        } else if(p.rightPose==='hold_high'){
            drawSleeve(ctx,79+tx+shIn,122+ty,58+tx+shIn,150+ty,40+tx+shIn,138+ty,o.coat,sm,slW);
            if(p.prop==='radio'){
                ctx.fillStyle='#1d2228';ctx.strokeStyle=o.trim;ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(26+tx+shIn,118+ty,14,24,2);ctx.fill();ctx.stroke();
                ctx.strokeStyle='#111317';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(30+tx+shIn,118+ty);ctx.lineTo(30+tx+shIn,102+ty);ctx.stroke();
                ctx.fillStyle='#4af626';ctx.fillRect(29+tx+shIn,122+ty,4,3);
            }
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(26+tx+shIn,132+ty,14,11,3);ctx.fill();ctx.stroke();
        } else {
            drawSleeve(ctx,79+tx+shIn,122+ty,61+tx+shIn,152+ty,38+tx+shIn,156+ty,o.coat,sm,slW);
            if(st==='liu'){drawLiuFlame(ctx,63+tx+shIn,146+ty,0.85,1);ctx.fillStyle='#f5ca5c';ctx.fillRect(42+tx+shIn,150+ty,2.5,12);}
            else if(st==='shi'){ctx.fillStyle='#851b1b';ctx.fillRect(62+tx+shIn,133+ty,12,3.5);ctx.fillRect(42+tx+shIn,150+ty,3.5,12);}
            else if(st==='seven'){ctx.fillStyle='#8ec49b';ctx.fillRect(43+tx+shIn,150+ty,2.5,12);}
            if(p.prop==='sack'){
                ctx.fillStyle='#574f40';ctx.strokeStyle='#1b1812';ctx.lineWidth=1.6;ctx.beginPath();
                ctx.moveTo(26+tx+shIn,158+ty);ctx.bezierCurveTo(10+tx+shIn,164+ty,8+tx+shIn,198+ty,24+tx+shIn,204+ty);ctx.bezierCurveTo(40+tx+shIn,206+ty,44+tx+shIn,172+ty,32+tx+shIn,158+ty);ctx.closePath();ctx.fill();ctx.stroke();
                ctx.strokeStyle='#c9923e';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(24+tx+shIn,159+ty);ctx.lineTo(34+tx+shIn,159+ty);ctx.stroke();
            } else if(p.prop==='folder'){
                ctx.save();ctx.translate(21+tx+shIn,147+ty);ctx.rotate(-0.14);ctx.fillStyle='#735334';ctx.strokeStyle='#1c140d';ctx.lineWidth=1.4;
                ctx.beginPath();ctx.roundRect(-11,-15,22,28,2);ctx.fill();ctx.stroke();ctx.fillStyle='#d9b56c';ctx.fillRect(-11,-4,22,3);ctx.restore();
            } else {
                ctx.save();ctx.translate(21+tx+shIn,145+ty);ctx.rotate(-0.18);ctx.fillStyle='#1b2026';ctx.strokeStyle=o.trim;ctx.lineWidth=1.4;
                ctx.beginPath();ctx.roundRect(-11,-16,22,30,2);ctx.fill();ctx.stroke();ctx.fillStyle='#e8e4d8';ctx.fillRect(-8,-12,16,22);ctx.fillStyle=o.band;ctx.fillRect(-6,-9,12,3);ctx.restore();
            }
            ctx.fillStyle=handFill;ctx.strokeStyle='#0e1013';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(25+tx+shIn,150+ty,14,12,3);ctx.fill();ctx.stroke();
            if(st==='dieci'){ctx.strokeStyle='#ffe066';ctx.lineWidth=1.4;ctx.strokeRect(28+tx+shIn,153+ty,7,6);}
        }
    };

    const drawAssociationUniform = (ctx,{lookX,lookY,breath,head,outfit,visor,pose,heightShift=0}) => {
        const isFem=head&&head.gender==='female';
        const hOff=typeof heightShift==='number'?heightShift:(isFem?4:0);
        const ty=Math.sin(breath)*1.4+hOff, tx=lookX*1.5, o=outfit||FACTIONS_POOL[0], st=o.style, sm=st==='hana'?'#3a3f47':'#0e1013';
        const sk=(head&&head.skin)?head.skin:SKIN_PALETTES[0];
        const shIn=isFem?3:0, wIn=isFem?6:0, hipOut=isFem?2:0;
        ctx.save(); ctx.lineJoin='round'; ctx.lineCap='round';
        drawHairBack(ctx,112+lookX*2.8,78+lookY*1.4+hOff,head||STATIC_FALLBACK_APP.head);
        if(st==='shi'){
            poly(ctx,[[46+tx,214+ty],[176+tx,94+ty]],null,'#0c0d10',7.5,false);poly(ctx,[[46+tx,214+ty],[176+tx,94+ty]],null,'#22252b',4.5,false);
            poly(ctx,[[156+tx,112+ty],[175+tx,95+ty]],null,'#8f1f1f',5,false);poly(ctx,[[47+tx,213+ty],[54+tx,206+ty]],null,'#8f1f1f',5,false);
        }
        if(o.hood){
            ctx.fillStyle=o.hood;ctx.strokeStyle='#121317';ctx.lineWidth=1.7;ctx.beginPath();
            ctx.moveTo(73+tx+shIn,114+ty);ctx.quadraticCurveTo(112+tx,99+ty,151+tx-shIn,114+ty);ctx.quadraticCurveTo(157+tx-shIn,134+ty,112+tx,138+ty);ctx.quadraticCurveTo(67+tx+shIn,134+ty,73+tx+shIn,114+ty);ctx.closePath();ctx.fill();ctx.stroke();
            if(st==='liu'){ctx.strokeStyle='#f2c14e';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(77+tx+shIn,117+ty);ctx.quadraticCurveTo(112+tx,105+ty,147+tx-shIn,117+ty);ctx.stroke();}
        }
        poly(ctx,[[81+tx+wIn,184+ty],[143+tx-wIn,184+ty],[148+tx+hipOut,240],[76+tx-hipOut,240]],o.pants,st==='hana'?'#585e66':'#0b0c0e',1.7);
        poly(ctx,[[112+tx,198+ty],[112+tx,240]],null,st==='hana'?'#b0afa8':'#2e333b',1.4,false);
        const coatPts=st==='shi'
            ?[[74+tx+shIn,117+ty],[112+tx,112+ty],[150+tx-shIn,117+ty],[144+tx-wIn,186+ty],[80+tx+wIn,186+ty]]
            :[[74+tx+shIn,117+ty],[112+tx,112+ty],[150+tx-shIn,117+ty],[144+tx-wIn,186+ty],[153+tx+hipOut,240],[127+tx,240],[125+tx,192+ty],[99+tx,192+ty],[97+tx,240],[71+tx-hipOut,240],[80+tx+wIn,186+ty]];
        poly(ctx,coatPts,o.coat,sm,1.9);

        if(st==='hana'){
            ctx.fillStyle='#1c1e24';ctx.fillRect(75+tx+shIn,114+ty,15,4.5);ctx.fillRect(134+tx-shIn,114+ty,15,4.5);
            poly(ctx,[[94+tx+2,116+ty],[130+tx-2,116+ty],[125+tx-wIn,184+ty],[112+tx,191+ty],[99+tx+wIn,184+ty]],'#efeee9','#b5b2a8',1.2);
            poly(ctx,[[101+tx,114+ty],[123+tx,114+ty],[112+tx,146+ty]],'#fff',null);
            poly(ctx,[[109+tx,120+ty],[115+tx,120+ty],[116+tx,148+ty],[112+tx,153+ty],[108+tx,148+ty]],'#1b1d22',null);
            ctx.fillStyle='#9aa0a8';[158,168,178].forEach(yp=>{ctx.beginPath();ctx.arc(112+tx,yp+ty,1.8,0,Math.PI*2);ctx.fill();});
            ctx.strokeStyle='#d9a73e';ctx.strokeRect(106+tx,192+ty,12,7);
            poly(ctx,[[93+tx+2,115+ty],[86+tx+2,134+ty],[94+tx+wIn,140+ty],[95+tx,240]],null,'#d9a73e',2.1,false);
            poly(ctx,[[131+tx-2,115+ty],[138+tx-2,134+ty],[130+tx-wIn,140+ty],[129+tx,240]],null,'#d9a73e',2.1,false);
        } else if(st==='seven'){
            poly(ctx,[[93+tx+2,116+ty],[131+tx-2,116+ty],[126+tx-wIn,188+ty],[112+tx,196+ty],[98+tx+wIn,188+ty]],'#191d1c','#0e1110',1.2);
            poly(ctx,[[101+tx,114+ty],[123+tx,114+ty],[115+tx,150+ty],[109+tx,150+ty]],'#f2f3ef',null);
            poly(ctx,[[109+tx,119+ty],[115+tx,119+ty],[116.5+tx,152+ty],[112+tx,157+ty],[107.5+tx,152+ty]],'#1c2623','#0e1110',1.2);
            ctx.fillStyle='#5eb37e';ctx.fillRect(109.5+tx,128+ty,5,3);ctx.fillStyle='#d9b86c';ctx.fillRect(108.5+tx,138+ty,7,2);
            [164,174,184].forEach(yp=>{ctx.beginPath();ctx.arc(112+tx,yp+ty,1.8,0,Math.PI*2);ctx.fill();});
            poly(ctx,[[93+tx+2,115+ty],[85+tx+2,135+ty],[95+tx+wIn,142+ty],[95+tx,240]],null,'#8ec49b',1.9,false);
            poly(ctx,[[131+tx-2,115+ty],[139+tx-2,135+ty],[129+tx-wIn,142+ty],[129+tx,240]],null,'#8ec49b',1.9,false);
            ctx.fillStyle='#141716';ctx.fillRect(96+tx+wIn,190+ty,32-wIn*2,6);ctx.strokeStyle='#d9b86c';ctx.lineWidth=1.4;ctx.strokeRect(107+tx,189+ty,10,8);
        } else if(st==='shi'){
            ctx.fillStyle='#1c1e24';ctx.fillRect(102+tx,108+ty,20,10);ctx.fillStyle='#851b1b';ctx.fillRect(79+tx+shIn,131+ty,66-shIn*2,4.5);
            [102,112,122].forEach(xp=>poly(ctx,[[xp+tx,136+ty],[xp+tx,165+ty]],null,'#2d313a',1.2,false));
            poly(ctx,[[136+tx-shIn,116+ty],[84+tx+wIn,166+ty]],null,'#26181a',5,false);poly(ctx,[[136+tx-shIn,116+ty],[84+tx+wIn,166+ty]],null,'#8f1f1f',1.1,false);
            ctx.strokeStyle='#c4c9d1';ctx.lineWidth=1.4;ctx.strokeRect(114+tx,133+ty,8,6);
            ctx.fillStyle='#23262e';ctx.fillRect(80+tx+wIn,182+ty,64-wIn*2,8);ctx.strokeStyle='#cfd4dc';ctx.strokeRect(106+tx,181+ty,12,10);
        } else if(st==='cinq'){
            poly(ctx,[[92+tx+2,115+ty],[132+tx-2,115+ty],[126+tx-wIn,186+ty],[98+tx+wIn,186+ty]],'#19202b',null);
            poly(ctx,[[100+tx,114+ty],[124+tx,114+ty],[116+tx,154+ty],[108+tx,154+ty]],'#f5f4ef',null);
            ctx.fillStyle='#5c7c8a';ctx.strokeStyle='#141920';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(106+tx,118+ty,12,11,3);ctx.fill();ctx.stroke();
            poly(ctx,[[130+tx-2,116+ty],[140+tx-2,142+ty],[127+tx,240]],null,'#e8eff7',2,false);
            ctx.fillStyle='#16181d';ctx.fillRect(82+tx+shIn,135+ty,60-shIn*2,7);ctx.fillRect(82+tx+wIn,184+ty,60-wIn*2,7);
            ctx.strokeStyle='#e3b857';ctx.strokeRect(106+tx,134+ty,12,9);ctx.strokeStyle='#cfd6e0';ctx.strokeRect(94+tx+wIn,183+ty,10,9);
        } else if(st==='dieci'){
            poly(ctx,[[102+tx,113+ty],[122+tx,113+ty],[112+tx,136+ty]],'#f0f0f0',null);
            poly(ctx,[[104+tx,115+ty],[112+tx,136+ty],[120+tx,115+ty]],null,'#b0b5bd',1.4,false);
            ctx.beginPath();ctx.arc(112+tx,139+ty,4,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#121316';ctx.fillRect(83+tx+wIn,180+ty,58-wIn*2,7);
            ctx.fillStyle='#f2c94c';ctx.strokeStyle='#b8860b';ctx.lineWidth=1.2;
            [89+wIn*0.5,125-wIn*0.5].forEach(xp=>{ctx.fillRect(xp+tx,117+ty,10,118);ctx.strokeRect(xp+tx,117+ty,10,118);});
        } else if(st==='nine'){
            poly(ctx,[[97+tx+2,115+ty],[127+tx-2,115+ty],[125+tx-wIn,186+ty],[99+tx+wIn,186+ty]],'#eef2f2',null);
            [[101,130,123,152],[123,130,101,152],[101,152,123,174],[123,152,101,174]].forEach(l=>poly(ctx,[[l[0]+tx,l[1]+ty],[l[2]+tx,l[3]+ty]],null,'rgba(40,55,52,0.38)',1.1,false));
            poly(ctx,[[136+tx-shIn,117+ty],[84+tx+wIn,172+ty]],null,'#538a72',6.5,false);
        } else if(st==='liu'){
            poly(ctx,[[93+tx+2,116+ty],[131+tx-2,116+ty],[127+tx-wIn,194+ty],[112+tx,201+ty],[97+tx+wIn,194+ty]],'#181a1f','#0c0d10',1.3);
            poly(ctx,[[101+tx,114+ty],[123+tx,114+ty],[116+tx,156+ty],[108+tx,156+ty]],'#f7f6f2',null);
            poly(ctx,[[109+tx,119+ty],[115+tx,119+ty],[117+tx,156+ty],[112+tx,162+ty],[107+tx,156+ty]],'#b8251e','#141519',1.3);
            ctx.fillStyle='#f5ca5c';ctx.fillRect(108+tx,139+ty,8,2.5);
            [168,178,188].forEach(yp=>{ctx.beginPath();ctx.arc(112+tx,yp+ty,2,0,Math.PI*2);ctx.fill();});
            poly(ctx,[[92+tx+2,116+ty],[86+tx+2,133+ty],[94+tx+wIn,141+ty],[96+tx,240]],null,'#f5ca5c',2.1,false);
            poly(ctx,[[132+tx-2,116+ty],[138+tx-2,133+ty],[130+tx-wIn,141+ty],[128+tx,240]],null,'#f5ca5c',2.1,false);
            drawLiuFlame(ctx,83+tx+wIn*0.5,152+ty,0.9,1);drawLiuFlame(ctx,141+tx-wIn*0.5,152+ty,0.9,-1);
            drawLiuFlame(ctx,83+tx,224,1.15,1);drawLiuFlame(ctx,141+tx,224,1.15,-1);
            ctx.strokeStyle='#f5ca5c';ctx.lineWidth=1.4;ctx.strokeRect(106+tx,196+ty,12,6);
        } else if(st==='zwei'){
            poly(ctx,[[93+tx+2,116+ty],[131+tx-2,116+ty],[126+tx-wIn,192+ty],[98+tx+wIn,192+ty]],'#191c21',null);
            poly(ctx,[[101+tx,114+ty],[123+tx,114+ty],[115+tx,144+ty],[109+tx,144+ty]],'#e8df9e',null);
            poly(ctx,[[109+tx,118+ty],[115+tx,118+ty],[116+tx,142+ty],[108+tx,142+ty]],'#181a1f',null);
            [152,164,176,188].forEach(yp=>poly(ctx,[[100+tx+wIn*0.5,yp+ty],[124+tx-wIn*0.5,yp+ty]],null,'#383e47',1.5,false));
            [[74,96],[128,150]].forEach(seg=>poly(ctx,[[seg[0]+tx,224],[seg[1]+tx,224]],null,'#e8e6d8',2,false));
        } else {
            ctx.fillStyle='#283330';ctx.strokeStyle='#111317';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(85+tx+shIn,109+ty,54-shIn*2,16,6);ctx.fill();ctx.stroke();
            poly(ctx,[[136+tx-shIn,117+ty],[86+tx+wIn,187+ty]],null,'#121418',4.5,false);ctx.fillStyle='#1b1d21';ctx.fillRect(80+tx+wIn,182+ty,64-wIn*2,7);
        }

        drawArmsAndProps(ctx,{tx,ty,o,st,handFill:(o.bareHands||st==='shi')?sk[0]:'#1f2229',pose,isFem});
        ctx.fillStyle=sk[1];ctx.fillRect(103+tx+(isFem?1:0),96+ty,isFem?16:18,16);
        drawStandardHead(ctx,{lookX,lookY,head,visor,hasCinqHat:st==='cinq',forceGoggles:st==='nine',yShift:hOff});
        ctx.restore();
    };

    const VISITORS_REGISTRY = [
        {
            id:'moses',name:'Мозес',type:'story',initial:true,shift:0,oneTimePerShift:true,
            visits:[{
                greetingLines:[
                    '«Смена 0 открыта. Наш пост должен приносить Ан (₳) для Limbus Company.»',
                    '«Сверху в окне клиента показаны нужные ему теги товаров — следи за ними и за балансом покупателя.»',
                    '«Также гости могут выложить свой товар: перетащи его на свою сторону прилавка и нажми «Купить».»',
                    '«Выбери стартовый набор на прилавок для начала смены:»'
                ],
                choices:[
                    {label:'Начальный лут',items:['enkephalin_capsule_small','enkephalin_capsule_small','enkephalin_capsule_small','cheap_stimulator','cheap_stimulator','cheap_stimulator'],reply:'«Выложила три капсулы Энкифалина и три стимулятора на прилавок. Завершай диалог и приступай к работе.»'},
                    {label:'Начальные модули',moduleIds:['mod-shelf-1','mod-drain-1','unified-monitor-unit','wall-showcase-niche'],reply:'«Выложила ящики с полкой, сливом, TV и витриной на прилавок. Установи их через «Модули» и завершай диалог.»'}
                ]

            }],
            phrases:{shuttersClosedOnArrive:'«Открой ставни окна, чтобы начать инструктаж Смены 0.»',alreadyAtWindow:'«Я ещё здесь. Нажми «Завершить диалог» или «След. клиент».»',shuttersClosedOnAction:'«Ставни опущены — сначала открой окно.»',batchPlacedNow:'«Набор выложен на прилавок. Можешь завершать диалог.»',completed:'«Отлично. Как будешь готов принимать покупателей — нажми «След. клиент».»',dismissed:'«Ладно, удачи на смене.»',cannotDismiss:'«Не торопись. Сначала выбери стартовый набор и нажми «Завершить диалог».»'},
            render(ctx,{breath,lookX,lookY}){
                const ty=Math.sin(breath)*1.4,tx=lookX*1.5,cx=112+lookX*2.8,cy=78+lookY*1.4;
                ctx.fillStyle='#181a1f';ctx.beginPath();ctx.moveTo(cx-34,cy-12);ctx.bezierCurveTo(cx-42,cy+16,cx-34,cy+36,cx-18,cy+38);ctx.lineTo(cx+22,cy+38);ctx.bezierCurveTo(cx+38,cy+34,cx+42,cy+14,cx+34,cy-12);ctx.closePath();ctx.fill();
                ctx.fillStyle='#17332e';ctx.beginPath();ctx.moveTo(50+tx,116+ty);ctx.quadraticCurveTo(112+tx,102+ty,174+tx,116+ty);ctx.bezierCurveTo(170+tx,148+ty,150+tx,176+ty,152+tx,192+ty);ctx.quadraticCurveTo(174+tx,216+ty,188+tx,240);ctx.lineTo(38+tx,240);ctx.quadraticCurveTo(52+tx,216+ty,70+tx,192+ty);ctx.bezierCurveTo(72+tx,176+ty,54+tx,148+ty,50+tx,116+ty);ctx.closePath();ctx.fill();ctx.strokeStyle='#0d1c19';ctx.lineWidth=2;ctx.stroke();
                poly(ctx,[[54+tx,126+ty],[76+tx,124+ty],[80+tx,180+ty],[74+tx,192+ty],[62+tx,240],[42+tx,240],[66+tx,190+ty]],'#c8c4b8',null);
                poly(ctx,[[147+tx,121+ty],[162+tx,166+ty],[146+tx,169+ty],[139+tx,138+ty]],'#e7e5de','#141519',1.7);
                poly(ctx,[[146+tx,169+ty],[143+tx,178+ty],[150+tx,177+ty],[154+tx,181+ty],[158+tx,177+ty],[165+tx,178+ty],[162+tx,166+ty]],'#f8f7f3','#141519',1.5);
                poly(ctx,[[74+tx,118+ty],[150+tx,118+ty],[139+tx,193+ty],[85+tx,193+ty]],'#f4f3ee','#141519',1.7);
                [[107,122,79,144],[117,122,145,144],[85,142,89,193],[97,136,99,193],[127,136,125,193],[139,142,135,193]].forEach(l=>poly(ctx,[[l[0]+tx,l[1]+ty],[l[2]+tx,l[3]+ty]],null,'rgba(27,28,32,0.52)',1.25,false));
                poly(ctx,[[85+tx,192+ty],[139+tx,192+ty],[156+tx,240],[68+tx,240]],'#1d1f24','#111214',1.7);
                ctx.fillStyle='#121317';ctx.fillRect(84+tx,190+ty,56,7);ctx.strokeStyle='#d4a348';ctx.lineWidth=1.4;ctx.strokeRect(106+tx,189+ty,12,9);
                ctx.fillStyle='#8c929e';[[97,212],[116,212],[97,226],[116,226]].forEach(([bx,byp])=>{ctx.beginPath();ctx.arc(bx+tx,byp+ty,2.2,0,Math.PI*2);ctx.fill();});
                poly(ctx,[[106+tx,123+ty],[118+tx,123+ty],[123+tx,157+ty],[116+tx,162+ty],[111+tx,157+ty],[103+tx,163+ty],[101+tx,154+ty]],'#a32924','#141519',1.6);
                ctx.fillStyle='#8f201c';ctx.strokeStyle='#141519';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(105+tx,116+ty,14,9,3);ctx.fill();ctx.stroke();
                poly(ctx,[[96+tx,111+ty],[109+tx,117+ty],[103+tx,125+ty],[94+tx,119+ty]],'#f8f7f3','#141519',1.5);
                poly(ctx,[[128+tx,111+ty],[115+tx,117+ty],[121+tx,125+ty],[130+tx,119+ty]],'#f8f7f3','#141519',1.5);
                poly(ctx,[[93+tx,116+ty],[90+tx,134+ty],[92+tx,153+ty]],null,'#29575c',1.6,false);
                poly(ctx,[[129+tx,117+ty],[114+tx,137+ty],[94+tx,153+ty]],null,'#29575c',1.6,false);
                ctx.save();ctx.translate(93+tx,165+ty);ctx.rotate(-0.16);ctx.fillStyle='#7e8691';ctx.fillRect(-3,-15,6,4);ctx.fillStyle='#181a1f';ctx.fillRect(-9,-12,18,25);ctx.fillStyle='#29575c';ctx.fillRect(-7,-10,14,4);ctx.fillStyle='#e8e6df';ctx.fillRect(-7,-5,14,15);ctx.fillStyle='#a82824';ctx.fillRect(-4,-2,8,8);ctx.restore();
                poly(ctx,[[74+tx,119+ty],[57+tx,145+ty],[39+tx,148+ty],[39+tx,161+ty],[63+tx,160+ty],[82+tx,136+ty]],'#e5e3dc','#121317',1.9);
                ctx.fillStyle='#c9984c';ctx.strokeStyle='#121317';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(24+tx,149+ty,15,12,3);ctx.fill();ctx.stroke();
                poly(ctx,[[126+tx,104+ty],[158+tx,100+ty],[164+tx,134+ty],[132+tx,136+ty]],'#183832','#d4a348',2);
                poly(ctx,[[148+tx,114+ty],[176+tx,126+ty],[168+tx,174+ty],[188+tx,240],[154+tx,240],[148+tx,186+ty]],'#16332e','#d4a348',1.8);
                ctx.fillStyle='#102420';ctx.fillRect(154+tx,144+ty,22,13);ctx.fillStyle='#e3b354';ctx.fillRect(158+tx,149+ty,14,4);
                const sw=Math.sin(breath*1.4)*3.5;ctx.strokeStyle='rgba(235,240,245,0.45)';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(9+tx,155+ty);ctx.bezierCurveTo(4+tx+sw,142+ty,15+tx-sw,128+ty,8+tx,108+ty);ctx.stroke();
                poly(ctx,[[26+tx,155+ty],[79+tx,128+ty]],null,'#0f1014',4.4,false);poly(ctx,[[73+tx,131+ty],[79+tx,128+ty]],null,'#e3be69',2.6,false);
                poly(ctx,[[13+tx,163+ty],[17+tx,157+ty],[21+tx,161+ty],[25+tx,154+ty],[28+tx,157+ty]],null,'#e3be69',2.6,false);
                poly(ctx,[[4+tx,158+ty],[14+tx,156+ty],[15+tx,164+ty],[5+tx,164+ty]],'#e3be69','#0f1014',1.6);
                const ts=Math.sin(breath*1.1)*1.4;poly(ctx,[[10+tx,170+ty],[14+tx+ts*0.5,177+ty],[15+tx+ts,206+ty],[6+tx+ts,206+ty],[7+tx+ts*0.5,177+ty]],'#9e2622','#1a0707',1.4);
                ctx.fillStyle='#d9b89c';ctx.fillRect(103+tx,96+ty,18,16);
                drawStandardHead(ctx,{lookX,lookY,head:{gender:'female',skin:['#f7dec8','#dfc0a6'],hair:'#1b1d22',eye:'#7c8288',hairType:'bob',expr:'tired',acc:'none'}});
                ctx.strokeStyle='#f2f2ee';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(cx-2,cy-34);ctx.quadraticCurveTo(cx-7,cy-18,cx-5,cy-2);ctx.moveTo(cx-24,cy-24);ctx.quadraticCurveTo(cx-33,cy-4,cx-27,cy+18);ctx.moveTo(cx+22,cy-24);ctx.quadraticCurveTo(cx+31,cy-4,cx+26,cy+16);ctx.stroke();
            }
        },
        {
            id:'moses_quota',name:'Мозес',type:'story',initial:false,cannotDismiss:true,oneTimePerShift:true,shift:-1,
            getDynamicLines(){
                const q=window.ShiftModule&&typeof window.ShiftModule.getWeeklyQuotaInfo==='function'?window.ShiftModule.getWeeklyQuotaInfo():{weekNumber:1,quota:200};
                return[
                    `«Началась Неделя ${q.weekNumber}. Пришло время сдать еженедельную норму для Limbus Company.»`,
                    `«Сумма к сдаче на этой неделе: ${q.quota} ₳ (начиная с 200 ₳ и +5% каждую неделю).»`
                ];
            },
            getDynamicChoices(){
                const q=window.ShiftModule&&typeof window.ShiftModule.getWeeklyQuotaInfo==='function'?window.ShiftModule.getWeeklyQuotaInfo():{quota:200};
                return[
                    {
                        label:`Сдать норму (${q.quota} ₳)`,
                        onCustomSelect(){
                            if(!window.ShiftModule)return false;
                            const res=window.ShiftModule.payWeeklyQuota();
                            if(!res.ok){
                                state.cfg.playTone('err');
                                say('Мозес',`«В кассе не хватает Ан (нужно ${res.needed} ₳, сейчас ${res.current} ₳). Придётся оформить недобор.»`,getActiveDialogueActions());
                                return false;
                            }
                            state.choiceMade=true;
                            state.orderFinished=true;
                            state.cfg.playTone('ok');
                            say('Мозес',`«Норма в ${res.paid} ₳ принята. Продолжай работу на посту — нажми «След. клиент».»`,[]);
                            return true;
                        }
                    },
                    {
                        label:'Недостаточно Ан (Недобор)',
                        onCustomSelect(){
                            if(!window.ShiftModule)return false;
                            const res=window.ShiftModule.failWeeklyQuota();
                            state.choiceMade=true;
                            state.orderFinished=true;
                            state.cfg.playTone('err');
                            say('Мозес',`«Фиксирую недобор нормы (${res.needed} ₳). Штаб учтёт это — нажми «След. клиент».»`,[]);
                            return true;
                        }
                    }
                ];
            },
            phrases:{
                shuttersClosedOnArrive:'«Открой ставни окна — пришло время сдать недельную норму.»',
                alreadyAtWindow:'«Я жду расчёта по недельной норме.»',
                shuttersClosedOnAction:'«Сначала подними ставни.»',
                completed:'«Вопрос с нормой закрыт. Можешь вызывать следующего клиента.»',
                cannotDismiss:'«Сначала рассчитайся по недельной норме для Limbus Company.»'
            },
            render(ctx,p){
                const mosesDef=VISITORS_REGISTRY.find(v=>v.id==='moses');
                if(mosesDef&&typeof mosesDef.render==='function')mosesDef.render(ctx,p);
            }
        },
        {
            id:'fixer',name:'Фиксер',type:'random',initial:false,role:'trader',rankRange:[1,9],minLiquidMl:10,
            stockPools:{
                low:['cheap_stimulator','enkephalin_capsule_small','small_capsule_empty','wiring_low','scrap_metal_low','plastic_waste_low','junk_low'],
                mid:['standard_stimulator','enkephalin_capsule_small','enkephalin_capsule_medium','medium_capsule_empty','wiring_mid','scrap_metal_mid','plastic_waste_mid'],
                high:['combat_stimulator','standard_stimulator','enkephalin_capsule_medium','enkephalin_capsule_large','wiring_high','scrap_metal_high','plastic_waste_high'],
                corp:['combat_stimulator','enkephalin_capsule_large','wiring_corp','scrap_metal_corp','plastic_waste_corp','large_capsule_empty']
            },
            wantTagPools:[['энергия','медицина'],['медицина','материалы'],['энергия','материалы','модули'],['энергия','медицина','вода']],
            buyGreetings:{male:['«Привет. Ищу припасы по контракту — нужное отметил в списке сверху.»','«Есть заказ от Офиса. Выложи на прилавок то, что указано в запросе.»'],female:['«Здравствуй. Ищу припасы по контракту — список нужного сверху.»','«У меня заказ от Офиса. Выложи на стойку то, что отмечено в запросе.»']},
          sellGreetings:{male:['«Есть лишнее снаряжение с задания. Выложил на прилавок — бери, если нужно.»','«Принёс кое-что из запасов Офиса на продажу. Оцени на прилавке.»'],female:['«Осталось снаряжение после вылазки. Выложила на прилавок — посмотри.»','«Принесла кое-что из запасов Офиса на продажу. Оцени на стойке.»']},
          bothGreetings:{male:['«У меня бартерный заход: выложил кое-что на продажу, но и сам прикуплю припасы по списку сверху.»'],female:['«Зашла по обмену: выложила свой товар на прилавок и готова выкупить то, что указано в запросе сверху.»']},
            phrases:{shuttersClosedOnArrive:'«Эй, открой ставни! Есть деловое предложение.»',alreadyAtWindow:'«Я на месте, не тороплю.»',shuttersClosedOnAction:'«Ставни опущены — так дела не делаются.»',missingWanted:'«Не вижу здесь того, что мне нужно по контракту.»',notEnoughMoney:'«В моём кошельке не хватит Ан на всё сразу.»',playerNotEnoughMoney:'«Похоже, у тебя в кассе не хватает Ан.»',soldToPlayer:'«Сделка закрыта, забирай.»',completed:'«То что надо. Держи оплату.»',dismissed:'«Ладно, пойду дальше по контрактам.»'},
            render(ctx,p){const app=p.appearance||STATIC_FALLBACK_APP;drawAssociationUniform(ctx,{...p,head:app.head,outfit:app.outfit,pose:app.pose,heightShift:app.heightShift,visor:typeof p.rank==='number'&&p.rank<=3&&app.outfit.style!=='nine'});}
        },
        {
            id:'scavenger',name:'Мусорщик',type:'random',initial:false,role:'trader',rankRange:[7,9],sellChance:0.75,maxWallet:350,
            stockPools:{
                low:['junk_low','plastic_waste_low','scrap_metal_low','wiring_low','small_capsule_empty'],
                mid:['junk_mid','plastic_waste_mid','scrap_metal_mid','wiring_mid','medium_capsule_empty'],
                high:['junk_high','plastic_waste_high','scrap_metal_high','wiring_high','large_capsule_empty'],
                corp:['junk_corp','plastic_waste_corp','scrap_metal_corp','wiring_corp']
            },
            wantTagPools:[['материалы','бытовые товары'],['бытовые товары','вода'],['материалы','модули']],
            buyGreetings:{male:['«Здорово, лавочник. Ищу полезный хлам и детали — список нужного сверху.»','«Нужны материалы для ремонта в Переулках. Выкладывай, если найдётся.»'],female:['«Привет, лавочник. Ищу полезный хлам и детали — список нужного сверху.»','«Нужны материалы для починки в Переулках. Выкладывай, если есть.»']},
          sellGreetings:{male:['«Нарыл кое-что в Подворотне. Выложил хабар на стойку — глянь, может сгодится.»','«Притащил мешок утиля с вылазки. Перетаскивай к себе, если что приглянется.»'],female:['«Нашла кое-что в Подворотне. Выложила хабар на стойку — глянь, вдруг сгодится.»','«Притащила хабар с вылазки. Перетаскивай к себе, если что приглянется.»']},
          bothGreetings:{male:['«Притащил хабар на продажу, но заодно и сам прикуплю нужные мелочи по списку сверху.»'],female:['«Принесла хабар на продажу и заодно готова прикупить кое-что нужное из списка сверху.»']},
            phrases:{shuttersClosedOnArrive:'«Эй, внутри кто-нибудь есть? Подними жалюзи!»',alreadyAtWindow:'«Я тут. Смотри хабар или предлагай свой утиль.»',shuttersClosedOnAction:'«Ставни опущены, через них ничего не передать.»',missingWanted:'«Не вижу здесь подходящего утиля или бытовых вещей.»',notEnoughMoney:'«Не потяну такую сумму — кошелёк не резиновый.»',playerNotEnoughMoney:'«У тебя в кассе не хватит Ан на этот хабар.»',soldToPlayer:'«По рукам! Забирай находки.»',completed:'«Отличный улов! Вот твои Ан.»',dismissed:'«Ну нет так нет, пойду дальше по переулкам.»'},
            render(ctx,p){const app=p.appearance||STATIC_FALLBACK_APP;drawAssociationUniform(ctx,{...p,head:app.head,outfit:app.outfit,pose:app.pose,visor:false});}
        },
        {
            id:'bulk_buyer',name:'Скупщик',type:'special',initial:false,role:'buyer',
            wantTags:['всё'],buyAllExceptQuest:true,priceMultiplier:0.85,
            buyGreetings:{
                male:['«Беру всё, что лежит на прилавке — кроме квестовых вещей. Цена на 15% ниже рыночной, зато заберу оптом.»'],
                female:['«Скупаю весь товар с прилавка оптом — за вычетом 15%. Квестовые предметы не трогаю.»']
            },
            phrases:{
                shuttersClosedOnArrive:'«Подними ставни. Я забираю товар оптом.»',
                alreadyAtWindow:'«Выкладывай на прилавок всё, что хочешь сбыть оптом (-15%).»',
                shuttersClosedOnAction:'«Сначала открой ставни.»',
                missingWanted:'«На прилавке нет обычных товаров на выкуп (квестовые вещи я не беру).»',
                notEnoughMoney:'«На всё сразу не хватит бюджета — убери часть вещей с прилавка.»',
                completed:'«Забираю оптом с учётом 15% скидки. Вот твои Ан.»',
                dismissed:'«Как знаешь. Загляну в другой день недели.»'
            },
            render(ctx,p){const app=p.appearance||STATIC_FALLBACK_APP;drawAssociationUniform(ctx,{...p,head:app.head,outfit:app.outfit,pose:app.pose,heightShift:app.heightShift,visor:false});}
        }
    ];


    const WALLET_CFG={
        minRank:1,maxRank:9,minFloor:150,cap:2000,
        rankRanges:{
            9:[150,230],
            8:[210,310],
            7:[290,420],
            6:[390,550],
            5:[520,720],
            4:[700,940],
            3:[950,1240],
            2:[1250,1600],
            1:[1600,2000]
        }
    };

    const FALLBACK_TAGS={'медицина':{color:'#ff6b81',bg:'rgba(255,107,129,0.16)',border:'#ff6b81'},'материалы':{color:'#d4a359',bg:'rgba(212,163,89,0.16)',border:'#d4a359'},'энергия':{color:'#4af626',bg:'rgba(74,246,38,0.16)',border:'#4af626'},'вода':{color:'#54a0ff',bg:'rgba(84,160,255,0.16)',border:'#54a0ff'},'бытовые товары':{color:'#a4b0be',bg:'rgba(164,176,190,0.16)',border:'#a4b0be'},'модули':{color:'#ff9f43',bg:'rgba(255,159,67,0.16)',border:'#ff9f43'},'еда':{color:'#feca57',bg:'rgba(254,202,87,0.16)',border:'#feca57'},'оружие и боеприпасы':{color:'#ee5253',bg:'rgba(238,82,83,0.18)',border:'#ee5253'},'броня':{color:'#48dbfb',bg:'rgba(72,219,251,0.16)',border:'#48dbfb'},'предмет роскоши':{color:'#ffd32a',bg:'rgba(255,211,42,0.18)',border:'#ffd32a'},'ego':{color:'#ff4757',bg:'rgba(255,71,87,0.2)',border:'#ff4757'},'epos':{color:'#1dd1a1',bg:'rgba(29,209,161,0.18)',border:'#1dd1a1'},'аномальный':{color:'#c56cf0',bg:'rgba(197,108,240,0.2)',border:'#c56cf0'},'всё':{color:'#ff3b30',bg:'rgba(255,59,48,0.22)',border:'#ff3b30'}};


    const DEFAULT_PHRASES={shuttersClosedOnArrive:'«Ставни опущены...»',alreadyAtWindow:'«Я уже у окна.»',shuttersClosedOnAction:'«Окно закрыто.»',batchPlacedNow:'«Вещи на прилавке.»',counterNotEmpty:'«На прилавке ещё остались вещи.»',missingWanted:'«Здесь нет того, что мне нужно.»',notEnoughMoney:'«В моём кошельке не хватит Ан на всё это.»',playerNotEnoughMoney:'«У тебя не хватает Ан.»',soldToPlayer:'«Товар оплачен, забирай.»',completed:'«Отлично, всё принято.»',dismissed:'«Хорошо, отойду.»'};

    const state={cfg:null,visCtx:null,currentShift:0,visitorIdx:0,visitorRank:null,visitorWallet:null,visitorAppearance:null,visitIntent:'buy',activeGreeting:'',shuffleBags:Object.create(null),recentHeadSignatures:[],recentHairTypes:[],recentHairColors:[],recentExpressions:[],wantedTags:[],visitCounters:Object.create(null),completedInShiftIds:new Set(),initialQueue:[],initialPhaseDone:false,firstRandomSpawnedInShift:false,dialogueStepIdx:0,choiceMade:false,orderFinished:false,transitioning:false,guestPresent:false,deliveredForCurrentVisit:false,offeredStockSet:new Set(),watcherTimer:null,breath:0,lookX:0,lookY:0,timers:new Set()};

    const pickRand = a => a[Math.floor(Math.random()*a.length)];
    const pickWithoutRecent = (a,r,m) => {const f=a.filter(x=>!r.includes(x)),c=pickRand(f.length?f:a);r.push(c);if(r.length>m)r.shift();return c;};
    function drawFromShuffleBag(k,items,fn=x=>x.id||String(x)){
        if(!items||!items.length)return null;
        let b=state.shuffleBags[k];
        if(!Array.isArray(b)||!b.length){
            const ex=[];items.forEach(it=>{for(let i=0;i<Math.max(1,Math.round(it.weight||1));i++)ex.push(fn(it));});
            for(let i=ex.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ex[i],ex[j]]=[ex[j],ex[i]];}
            b=state.shuffleBags[k]=ex;
        }
        const pk=b.pop();return items.find(it=>fn(it)===pk)||pickRand(items);
    }

    const schedule=(fn,d)=>{const id=setTimeout(()=>{state.timers.delete(id);fn();},d);state.timers.add(id);return id;};
    const clearAllTimers=()=>{state.timers.forEach(clearTimeout);state.timers.clear();};
    const getActiveVisitor=()=>VISITORS_REGISTRY.length?VISITORS_REGISTRY[state.visitorIdx%VISITORS_REGISTRY.length]:null;
    const getActiveVisit=v=>(!v||!Array.isArray(v.visits)||!v.visits.length)?{greeting:state.activeGreeting||'«Добрый день.»',items:[]}:v.visits[(state.visitCounters[v.id]||0)%v.visits.length];
    const getVisitLines=vis=>{
        const v=getActiveVisitor();
        if(v&&typeof v.getDynamicLines==='function')return v.getDynamicLines();
        return !vis?['«Добрый день.»']:(Array.isArray(vis.greetingLines)&&vis.greetingLines.length?vis.greetingLines:[vis.greeting||state.activeGreeting||'«Добрый день.»']);
    };
    const getPhrase=(v,k)=>(v&&v.phrases&&v.phrases[k])||DEFAULT_PHRASES[k]||'';

    function generateUniqueHead(gender='male',isScav=false){
        const pool=gender==='female'?FEMALE_HAIR:(isScav?['short','messy','sidepart','neat','curtains','swept','mullet','fade']:MALE_HAIR);
        const allowed=isScav&&gender==='female'?['ponytail','braid','bob']:pool;
        let cand=null;
        for(let i=0;i<15;i++){
            const hairType=pickWithoutRecent(allowed,state.recentHairTypes,6),hairPal=pickWithoutRecent(HAIR_PALETTES,state.recentHairColors,5),expr=pickWithoutRecent(EXPRESSIONS,state.recentExpressions,5),skin=pickRand(SKIN_PALETTES),eye=pickRand(EYE_COLORS);
            const acc=isScav?(Math.random()<0.35?'bandage':'none'):pickRand(ACCESSORY_MODES);
            const sig=`${gender}|${hairType}|${hairPal.hair}|${expr}|${skin[0]}|${acc}`;
            cand={gender,skin,hair:hairPal.hair,hi:hairPal.hi,eye,hairType,expr,acc,goggles:isScav&&Math.random()<0.55};
            if(!state.recentHeadSignatures.includes(sig)){state.recentHeadSignatures.push(sig);if(state.recentHeadSignatures.length>35)state.recentHeadSignatures.shift();break;}
        }
        return cand;
    }

    function rollVisitorAppearance(visitor,rank,intent,gender){
        if(!visitor||visitor.id==='moses')return null;
        const pose=drawFromShuffleBag(`pose_${intent}_${visitor.id}`,intent==='sell'?SELLER_POSES:BUYER_POSES);
        const heightShift=gender==='female'?(1+Math.floor(Math.random()*9)):(-4+Math.floor(Math.random()*9));
        if(visitor.id==='scavenger'){
            const bo=drawFromShuffleBag('scav_outfits',SCAVENGER_OUTFITS);
            return{gender,heightShift,head:generateUniqueHead(gender,true),outfit:{...bo},pose};
        }
        const r=typeof rank==='number'?rank:9,pool=FACTIONS_POOL.filter(a=>r>=a.minRank&&r<=a.maxRank);
        const bo=drawFromShuffleBag(`faction_r_${r}`,pool.length?pool:FACTIONS_POOL);
        return{gender,heightShift,head:generateUniqueHead(gender,false),outfit:{...bo},pose};
    }

    // Бейдж кошелька посетителя рядом со счётчиком Ан (#window-currency-badge)
    function updateVisitorWalletBadge(){
        const badge=document.getElementById('visitor-wallet-badge');
        if(!badge)return;
        if(!state.guestPresent || typeof state.visitorWallet !== 'number' || (state.visitIntent !== 'buy' && state.visitIntent !== 'both')){
            badge.style.display='none';
            return;
        }
        const valEl=document.getElementById('visitor-wallet-val');
        if(valEl) valEl.textContent=`${state.visitorWallet} ₳`;
        badge.style.display='flex';
    }


    const resolveTagStyle=t=>{const k=String(t||'').trim().toLowerCase();return(window.LootModule&&typeof window.LootModule.getTagStyle==='function')?window.LootModule.getTagStyle(k):(FALLBACK_TAGS[k]||{color:'#ebe0c9',bg:'rgba(235,224,201,0.14)',border:'#88939c'});};
    const getPropTags=el=>!el?[]:(window.LootModule&&typeof window.LootModule.getElementTags==='function')?window.LootModule.getElementTags(el):(el.dataset.type==='module_crate'?['модули']:(el.dataset.tags?el.dataset.tags.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean):[]));
    function getShowcaseTags(){
        if(window.ShiftModule&&typeof window.ShiftModule.getLockedShowcaseTags==='function'){
            return window.ShiftModule.getLockedShowcaseTags();
        }
        return [];
    }


    function resolveVisitorWantedTags(v,vis){
        if(v&&v.role==='trader'&&state.visitIntent==='sell')return[];
        const base=(vis&&Array.isArray(vis.wantTags)&&vis.wantTags.length)?vis.wantTags:(v&&Array.isArray(v.wantTags)&&v.wantTags.length)?v.wantTags:(v&&Array.isArray(v.wantTagPools)&&v.wantTagPools.length)?pickRand(v.wantTagPools):[];
        const cleanBase=base.map(t=>String(t).trim().toLowerCase()).filter(Boolean);
        if(v&&v.buyAllExceptQuest)return cleanBase;
        const showcase=getShowcaseTags();
        if(!showcase.length||Math.random()>=0.5)return cleanBase;
        const picked=pickRand(showcase);
        const merged=new Set([picked]);
        cleanBase.forEach(t=>{if(merged.size<3&&Math.random()<0.4)merged.add(t);});
        return Array.from(merged);
    }



    function renderVisitorWantsBar(){
        const bubble=state.cfg&&state.cfg.dom?state.cfg.dom.guestBubble:document.getElementById('guest-bubble');if(!bubble)return;
        let bar=document.getElementById('guest-wants-bar');
        if(!bar){bar=document.createElement('div');bar.id='guest-wants-bar';bar.style.cssText='margin:5px 0 6px 0;padding:5px 7px;background:rgba(12,15,18,0.82);border:1px solid #4d565e;border-radius:3px;display:none;flex-wrap:wrap;align-items:center;gap:4px;';const le=document.getElementById('guest-line');if(le&&le.parentElement===bubble)bubble.insertBefore(bar,le);else bubble.appendChild(bar);}
        if(!state.guestPresent||!state.wantedTags.length){bar.style.display='none';bar.innerHTML='';return;}
        const byTag=Object.create(null);state.wantedTags.forEach(t=>{byTag[t]=0;});
        const stage=document.getElementById('booth-stage');
        if(stage)stage.querySelectorAll('.stage-prop').forEach(el=>{if(el.dataset.visitorStock!=='1'){const tags=getPropTags(el);state.wantedTags.forEach(wt=>{if(tags.includes(wt))byTag[wt]++;});}});
        const sig=state.wantedTags.map(t=>`${t}:${byTag[t]||0}`).join('|');
        if(bar.dataset.lastSig===sig&&bar.style.display==='flex')return;
        bar.dataset.lastSig=sig;
        bar.style.display='flex';bar.innerHTML='<span style="font:700 11px \'Chakra Petch\',sans-serif;color:#b8ad9e;margin-right:2px;">Нужно:</span>';
        state.wantedTags.forEach(tag=>{const st=resolveTagStyle(tag),cnt=byTag[tag]||0,b=document.createElement('span');b.style.cssText=`display:inline-flex;align-items:center;padding:1px 6px;border-radius:3px;font:700 11px 'Chakra Petch',sans-serif;color:${st.color};background:${st.bg};border:1px solid ${st.border};`;b.textContent=cnt>0?`${tag} ✓(${cnt})`:tag;bar.appendChild(b);});
    }


    function rollWalletByRank(rank){
        const r=Math.max(WALLET_CFG.minRank,Math.min(WALLET_CFG.maxRank,Math.round(rank)));
        const [minA,maxA]=WALLET_CFG.rankRanges[r]||[150,230];
        const amt=minA+Math.random()*(maxA-minA);
        return Math.max(WALLET_CFG.minFloor,Math.min(WALLET_CFG.cap,Math.round(amt)));
    }



    function initVisitorRankAndWallet(visitor,forcedRank=null){
        if(!visitor){state.visitorRank=state.visitorWallet=state.visitorAppearance=null;updateVisitorWalletBadge();return;}
        const hasRank=typeof forcedRank==='number'||typeof visitor.rank==='number'||Array.isArray(visitor.rankRange);
        state.visitorRank=hasRank?(typeof forcedRank==='number'?Math.max(1,Math.min(9,Math.round(forcedRank))):(typeof visitor.rank==='number'?visitor.rank:(window.ShiftModule&&typeof window.ShiftModule.rollWeightedRank==='function'?window.ShiftModule.rollWeightedRank(visitor.rankRange[0],visitor.rankRange[1]):drawFromShuffleBag(`ranks_${visitor.id}`,Array.from({length:visitor.rankRange[1]-visitor.rankRange[0]+1},(_,i)=>visitor.rankRange[0]+i),String)))):null;
        if(visitor.id==='bulk_buyer'){
            state.visitorWallet=Math.round(450+Math.random()*400);
        }else if(visitor.id==='scavenger'){
            state.visitorWallet=Math.round(150+Math.random()*200);
        }else{


            state.visitorWallet=(visitor.role==='buyer'||visitor.role==='trader'||hasRank)?rollWalletByRank(state.visitorRank||9):null;
        }
        if(visitor.role==='trader'){
            if(visitor.type==='random' && !state.firstRandomSpawnedInShift){
                state.firstRandomSpawnedInShift=true;
                state.visitIntent='sell';
            }else if(Math.random()<0.20){
                state.visitIntent='both';
            }else{
                const intentBag=typeof visitor.sellChance==='number'
                    ?[{id:'sell',weight:Math.round(visitor.sellChance*10)},{id:'buy',weight:Math.max(1,Math.round((1-visitor.sellChance)*10))}]
                    :[{id:'buy',weight:1},{id:'sell',weight:1}];
                const pickedIntent=drawFromShuffleBag(`intent_${visitor.id}`,intentBag,x=>x.id);
                state.visitIntent=pickedIntent?pickedIntent.id:'buy';
            }
        }else{
            state.visitIntent='buy';
        }


        const gender=visitor.id==='moses'?'female':drawFromShuffleBag(`gender_${visitor.id}`,['male','female'],String);
        const gm=state.visitIntent==='both'?(visitor.bothGreetings||visitor.sellGreetings):(state.visitIntent==='sell'?visitor.sellGreetings:visitor.buyGreetings);
        const gp=gm?(Array.isArray(gm)?gm:gm[gender]):null;
        state.activeGreeting=(Array.isArray(gp)&&gp.length)?pickRand(gp):'';
        state.visitorAppearance=rollVisitorAppearance(visitor,state.visitorRank,state.visitIntent==='both'?'sell':state.visitIntent,gender);
    }

    function formatSpeakerHeader(visitor){
        if(!visitor)return '';
        const g=state.visitorAppearance&&state.visitorAppearance.gender;
        const parts=[visitor.id==='scavenger'&&g==='female'?'Мусорщица':visitor.name];
        const o=state.visitorAppearance&&state.visitorAppearance.outfit;
        if(o&&o.name){
            parts.push(o.factionType==='association'?`Ассоц. ${o.name}`:o.name);
        }
        if(typeof state.visitorRank==='number')parts.push(`Ранг ${state.visitorRank}`);
        if(visitor.role==='trader')parts.push(state.visitIntent==='both'?'Покупает и продаёт':(state.visitIntent==='sell'?'Продаёт':'Покупает'));
        return parts.length>1?`${parts[0]} [${parts.slice(1).join(' • ')}]`:parts[0];
    }

    const getItemColsWidth=k=>{const d=window.LootModule&&window.LootModule.items?window.LootModule.items[k]:null;return(d&&typeof d.w==='number')?Math.max(1,Math.ceil(d.w/24)):2;};
    function generateTraderStock(v,r){
        if(!v||!v.stockPools)return[];
        // 9 и 7 ранг — строго низкая градация; 8 ранг — 50% низкая / 50% средняя; 6–5 — средняя; 4–2 — высокая; 1 — корпоративная
        let t='low';
        if(r<=1)t='corp';
        else if(r<=4)t='high';
        else if(r<=6)t='mid';
        else if(r===8)t=Math.random()<0.5?'mid':'low';
        else t='low';
        const p=(v.stockPools[t]&&v.stockPools[t].length)?v.stockPools[t]:(v.stockPools.low||[]);
        return p.length?Array.from({length:2+Math.floor(Math.random()*2)},()=>pickRand(p)):[];
    }
    function cleanupOfferedStock(){
        for(const el of state.offeredStockSet){
            if(!el.isConnected){state.offeredStockSet.delete(el);continue;}
            if(el.dataset.visitorStock==='1' && el.parentElement){
                el.parentElement.removeChild(el);
            }
        }
        state.offeredStockSet.clear();
    }
    const getPlayerZonePropsFromVisitor=()=>Array.from(state.offeredStockSet).filter(el=>el.isConnected&&(!state.cfg||el.parentElement!==state.cfg.dom.counterFar));

    function updateServeButtonMode(){
        const btn=document.getElementById('serve-order-btn');if(!btn)return;
        const v=getActiveVisitor();
        if(!state.guestPresent||!v||v.role!=='trader'||(state.cfg&&state.cfg.isShuttersClosed())){btn.textContent='✔ ВЫДАТЬ ЗАКАЗ';return;}
        const tr=getPlayerZonePropsFromVisitor();
        if(tr.length>0){
            let tot=0;tr.forEach(el=>{if(window.LootModule&&typeof window.LootModule.calculateElementPrice==='function'){const info=window.LootModule.calculateElementPrice(el);if(info.valid)tot+=info.currentPrice;}});
            btn.textContent=`🛒 КУПИТЬ (${tot} ₳)`;
        }else btn.textContent='✔ ВЫДАТЬ ЗАКАЗ';
    }

    const isVisitorEligibleForShift=(v,s)=>v&&(typeof v.shift!=='number'||v.shift===s)&&!(v.oneTimePerShift&&state.completedInShiftIds.has(v.id));
    function pickNextVisitorForShift(){
        if(window.ShiftModule&&typeof window.ShiftModule.shouldSpawnMosesWeeklyQuota==='function'&&window.ShiftModule.shouldSpawnMosesWeeklyQuota()){
            const mIdx=VISITORS_REGISTRY.findIndex(v=>v.id==='moses_quota');
            if(mIdx!==-1)return mIdx;
        }
        while(state.initialQueue.length>0){const idx=VISITORS_REGISTRY.findIndex(v=>v.id===state.initialQueue[0]);if(idx!==-1&&isVisitorEligibleForShift(VISITORS_REGISTRY[idx],state.currentShift))return idx;state.initialQueue.shift();}
        state.initialPhaseDone=true;
        if(window.ShiftModule&&typeof window.ShiftModule.shouldSpawnBulkBuyerNext==='function'&&window.ShiftModule.shouldSpawnBulkBuyerNext()){
            const bIdx=VISITORS_REGISTRY.findIndex(v=>v.id==='bulk_buyer');
            if(bIdx!==-1)return bIdx;
        }
        const pool=VISITORS_REGISTRY.map((v,i)=>(isVisitorEligibleForShift(v,state.currentShift)&&v.type!=='story'&&!v.initial&&v.type!=='special')?{idx:i,id:v.id,weight:v.id==='scavenger'?5:2}:null).filter(Boolean);
        if(!pool.length)return -1;const pk=drawFromShuffleBag(`shift_visitors_${state.currentShift}`,pool,x=>x.id);return pk?pk.idx:-1;
    }

    function say(name,text,actions=[]){
        if(!state.cfg)return;if(state.cfg.dom.guestBubble)state.cfg.dom.guestBubble.style.pointerEvents=actions.length?'auto':'none';
        if(typeof state.cfg.say==='function'){state.cfg.say(name,text,actions);renderVisitorWantsBar();return;}
        state.cfg.dom.guestName.textContent=name;state.cfg.dom.guestLine.textContent=text;renderVisitorWantsBar();state.cfg.dom.guestBubble.classList.remove('hidden');
    }
    function hideDialogue(){
        if(!state.cfg)return;if(state.cfg.dom.guestBubble)state.cfg.dom.guestBubble.style.pointerEvents='none';
        const bar=document.getElementById('guest-wants-bar');if(bar){bar.style.display='none';bar.dataset.lastSig='';}
        if(typeof state.cfg.hideDialogue==='function'){state.cfg.hideDialogue();return;}state.cfg.dom.guestBubble.classList.add('hidden');
    }

    function getActiveDialogueActions(){
        const v=getActiveVisitor();if(!v)return[];
        const vis=getActiveVisit(v),lines=getVisitLines(vis),step=Math.min(state.dialogueStepIdx,lines.length-1);
        if(step<lines.length-1){
            return[{label:`Далее (${step+1}/${lines.length}) ▶`,isNext:true,onClick:()=>{state.cfg.playTone('click');state.dialogueStepIdx=step+1;renderActiveDialogueStep();}}];
        }
        const dynChoices=(v&&typeof v.getDynamicChoices==='function')?v.getDynamicChoices():vis.choices;
        if(Array.isArray(dynChoices)&&dynChoices.length&&!state.choiceMade){
            return dynChoices.map(ch=>({
                label:ch.label,
                onClick:()=>typeof ch.onCustomSelect==='function'?ch.onCustomSelect():handleChoiceSelect(v,ch)
            }));
        }
        if(v.type==='story'||v.initial===true){
            return[{label:'✔ Завершить диалог',isNext:true,onClick:()=>completeGuestOrder()}];
        }
        return[];
    }

    function renderActiveDialogueStep(){
        const v=getActiveVisitor();if(!v)return;const sp=formatSpeakerHeader(v),vis=getActiveVisit(v),lines=getVisitLines(vis),step=Math.min(state.dialogueStepIdx,lines.length-1);
        say(sp,lines[step],getActiveDialogueActions());
    }


    function spawnItemGuaranteed(key,col,isVisitorStock=false){
        const bm=window.BoothModules,lm=window.LootModule,def=lm&&lm.items?lm.items[key]:null;
        if(def&&bm&&typeof bm.registerProp==='function')bm.registerProp(key,def);
        const spawnFn=(bm&&typeof bm.spawnProp==='function')?bm.spawnProp:(state.cfg&&state.cfg.spawnProp);
        const el=spawnFn?spawnFn('counter-far',key,col,0):null;
        if(el&&def&&def.isContainer&&el.dataset.isContainer!=='1'){
            el.dataset.isContainer='1';el.dataset.sizeKey=def.sizeKey||'small';el.dataset.maxMl=String(def.maxMl||50);el.dataset.liquidMl=String(def.initialMl||0);el.dataset.liquidType=def.liquidType||'';
            if(lm&&typeof lm.getContainerState==='function')lm.getContainerState(el);
        }
        if(el&&isVisitorStock){
            el.dataset.visitorStock='1';
            state.offeredStockSet.add(el);
            if(lm&&typeof lm.setItemPriceModifier==='function'){
                lm.setItemPriceModifier(el,-10);
            }
        }


        return el;
    }

    function deliverPayload(items,moduleIds,isVisitorStock=false){
        if(!state.cfg||state.deliveredForCurrentVisit)return false;
        if(window.LootModule&&typeof window.LootModule.registerAllLoot==='function')window.LootModule.registerAllLoot();
        let nextCol=0,spawned=0;
        (items||[]).forEach(k=>{if(spawnItemGuaranteed(k,nextCol,isVisitorStock)){spawned++;nextCol+=getItemColsWidth(k);}});
        (moduleIds||[]).forEach(id=>{if(window.CustomModules&&window.CustomModules.spawnModuleCrate(id,state.cfg.dom.counterFar,nextCol)){spawned++;nextCol+=4;}});
        if(spawned>0){state.deliveredForCurrentVisit=true;state.cfg.playTone('drop');updateServeButtonMode();renderVisitorWantsBar();return true;}
        return false;
    }

     function handleChoiceSelect(visitor,choice){
        if(!state.cfg||state.choiceMade)return;const sp=formatSpeakerHeader(visitor);
        if(state.cfg.isShuttersClosed()){state.cfg.playTone('err');say(sp,getPhrase(visitor,'shuttersClosedOnAction'));return;}
        if(!deliverPayload(choice.items||[],choice.moduleIds||[],false)){state.cfg.playTone('err');say(sp,'«Не удалось выложить вещи.»');return;}
        state.choiceMade=true;
        const replyText=choice.reply||getPhrase(visitor,'batchPlacedNow');
        say(sp,replyText,[{
            label:'✔ Завершить диалог',
            isNext:true,
            onClick:()=>completeGuestOrder()
        }]);
    }


    function deliverCurrentBatch(){
        const v=getActiveVisitor();if(!v)return;const vis=getActiveVisit(v);
        if(Array.isArray(vis.choices)&&vis.choices.length){if(!state.choiceMade)renderActiveDialogueStep();return;}
        if(v.role==='trader'){
            if(state.visitIntent==='buy'){state.deliveredForCurrentVisit=true;return;}
            const stock=(Array.isArray(vis.stock)&&vis.stock.length)?vis.stock:generateTraderStock(v,state.visitorRank||9);
            if(!deliverPayload(stock,[],true))state.deliveredForCurrentVisit=true;return;
        }
        deliverPayload(vis.items||[],vis.moduleIds||[],false);
    }

    function evaluatePlayerPurchase(visitor){
        const sp=formatSpeakerHeader(visitor),tr=getPlayerZonePropsFromVisitor();if(!tr.length)return false;
        let tot=0;tr.forEach(el=>{if(window.LootModule&&typeof window.LootModule.calculateElementPrice==='function'){const info=window.LootModule.calculateElementPrice(el);if(info.valid)tot+=info.currentPrice;}});
        const tag=document.getElementById('ahn-tag'),bal=tag?(parseInt(tag.textContent.replace(/[^\d-]/g,''),10)||0):Infinity;
        if(tot>bal){state.cfg.playTone('err');say(sp,`${getPhrase(visitor,'playerNotEnoughMoney')} (${tot} ₳)`);return true;}
        if(typeof state.cfg.addAhn==='function'&&tot>0)state.cfg.addAhn(-tot);
        if(typeof state.visitorWallet==='number')state.visitorWallet=Math.min(WALLET_CFG.cap,state.visitorWallet+tot);
      tr.forEach(el=>{
          delete el.dataset.visitorStock;
          state.offeredStockSet.delete(el);
          if(window.LootModule&&typeof window.LootModule.setItemPriceModifier==='function'){
              window.LootModule.setItemPriceModifier(el,15);
          }
      });

        updateVisitorWalletBadge();updateServeButtonMode();renderVisitorWantsBar();state.cfg.playTone('ok');say(formatSpeakerHeader(visitor),`${getPhrase(visitor,'soldToPlayer')} (-${tot} ₳)`);return true;
    }

    function getVisitorOfferForItem(el){
        if(!state.guestPresent||!el)return null;
        const lm=window.LootModule;
        let curVal=0,rawBase=0;
        if(lm&&typeof lm.calculateElementPrice==='function'){
            const res=lm.calculateElementPrice(el);
            if(res&&res.valid){
                curVal=res.currentPrice;
                rawBase=res.basePrice;
            }
        }
        if(rawBase<=0)rawBase=Math.max(1,Math.round(Number(el.dataset.basePrice)||10));
        if(curVal<=0)curVal=rawBase;

        if(el.dataset.visitorStock==='1'){
            return{mode:'buy_from_visitor',eligible:true,price:curVal,label:'Выкуп у клиента (-10%)'};
        }

        const v=getActiveVisitor();
        if(!v||(v.role!=='trader'&&v.role!=='buyer')||(v.role==='trader'&&state.visitIntent==='sell')){
            return{mode:'not_buying',eligible:false,price:curVal,label:'Клиент не покупает товары'};
        }

        if(v.buyAllExceptQuest){
            if(el.dataset.questItem==='1'){
                return{mode:'sell_to_visitor',eligible:false,isBulkBuyer:true,price:0,label:'Скупщик: не берёт квестовые вещи'};
            }
            const mult=typeof v.priceMultiplier==='number'?v.priceMultiplier:0.85;
            const price=Math.max(1,Math.round(rawBase*mult));
            return{mode:'sell_to_visitor',eligible:true,isBulkBuyer:true,price,label:'Скупщик: -15% от базы (без наценки)'};
        }

        const vis=getActiveVisit(v);
        const tagsWant=state.wantedTags.length?state.wantedTags:resolveVisitorWantedTags(v,vis);
        const elTags=getPropTags(el);
        if(tagsWant.length&&!tagsWant.some(wt=>elTags.includes(wt))){
            return{mode:'sell_to_visitor',eligible:false,isBulkBuyer:false,price:curVal,label:'Клиенту не подходит по тегам'};
        }

        const minMl=typeof v.minLiquidMl==='number'?v.minLiquidMl:1;
        if(el.dataset.isContainer==='1'){
            const ml=Number(el.dataset.liquidMl)||0;
            if(ml>0&&ml<minMl){
                return{mode:'sell_to_visitor',eligible:false,isBulkBuyer:false,price:curVal,label:`Нужно минимум ${minMl} мл`};
            }
        }

        const mult=typeof v.priceMultiplier==='number'?v.priceMultiplier:1;
        const price=Math.max(1,Math.round(curVal*mult));
        return{mode:'sell_to_visitor',eligible:true,isBulkBuyer:false,price,label:'Цена продажи клиенту'};
    }

    function evaluateBuyerSale(visitor,visit){
        const farProps=state.cfg.dom.counterFar?Array.from(state.cfg.dom.counterFar.querySelectorAll('.stage-prop')):[];
        const nearProps=state.cfg.dom.counterNear?Array.from(state.cfg.dom.counterNear.querySelectorAll('.stage-prop')):[];
        const props=[...farProps,...nearProps].filter(el=>el.dataset.visitorStock!=='1'),sp=formatSpeakerHeader(visitor);
        if(!props.length){state.cfg.playTone('err');say(sp,getPhrase(visitor,'missingWanted'));return false;}
        const matched=[];
        props.forEach(el=>{
            const offer=getVisitorOfferForItem(el);
            if(offer&&offer.mode==='sell_to_visitor'&&offer.eligible){
                matched.push({el,price:offer.price});
            }
        });

        if(!matched.length){state.cfg.playTone('err');say(sp,getPhrase(visitor,'missingWanted'));return false;}
        const earned=matched.reduce((s,m)=>s+m.price,0);

        const finalizeSale=(paidAmount)=>{
            matched.forEach(m=>m.el.parentElement&&m.el.parentElement.removeChild(m.el));
            if(typeof state.visitorWallet==='number')state.visitorWallet=Math.max(0,state.visitorWallet-paidAmount);
            if(typeof state.cfg.addAhn==='function'&&paidAmount>0)state.cfg.addAhn(paidAmount);
            state.orderFinished=true;
            updateVisitorWalletBadge();renderVisitorWantsBar();state.cfg.playTone('ok');
            say(formatSpeakerHeader(visitor),`${getPhrase(visitor,'completed')} (+${paidAmount} ₳)`);
        };

        if(typeof state.visitorWallet==='number'&&earned>state.visitorWallet){
            state.cfg.playTone('err');
            const offerWallet=state.visitorWallet;
            const actions=offerWallet>0?[{
                label:`Всё равно продать (${offerWallet} ₳)`,
                isNext:true,
                onClick:()=>finalizeSale(offerWallet)
            }]:[];
            say(sp,`«У меня недостаточно средств для полной оплаты (нужно ${earned} ₳, в кошельке только ${offerWallet} ₳).»`,actions);
            return false;
        }

        finalizeSale(earned);
        return true;
    }


    function bringGuestIn(targetId=null,force=false,forcedRank=null){
        if(!state.cfg||!VISITORS_REGISTRY.length||(state.transitioning&&!force))return;
        if(targetId!==null){const idx=VISITORS_REGISTRY.findIndex(v=>v.id===targetId);if(idx===-1)return;state.visitorIdx=idx;}
        else{const next=pickNextVisitorForShift();if(next===-1){say(`Смена ${state.currentShift}`,'«На сегодня посетителей больше нет.»');return;}state.visitorIdx=next;}
        const v=getActiveVisitor(),vis=getActiveVisit(v);
        cleanupOfferedStock();initVisitorRankAndWallet(v,forcedRank);state.wantedTags=resolveVisitorWantedTags(v,vis);
        state.transitioning=true;state.deliveredForCurrentVisit=false;state.choiceMade=false;state.orderFinished=false;state.dialogueStepIdx=0;
        clearAllTimers();hideDialogue();updateVisitorWalletBadge();updateServeButtonMode();
        state.cfg.dom.visitorRig.style.left='';state.cfg.dom.visitorRig.classList.remove('offscreen-right');state.cfg.dom.visitorRig.classList.add('offscreen-left');
        void state.cfg.dom.visitorRig.offsetWidth;state.cfg.dom.visitorRig.classList.remove('offscreen-left');
        schedule(()=>{
            state.guestPresent=true;state.transitioning=false;
            if(!state.cfg.isShuttersClosed()){renderActiveDialogueStep();if(!Array.isArray(vis.choices)||!vis.choices.length)deliverCurrentBatch();}
            else say(formatSpeakerHeader(v),getPhrase(v,'shuttersClosedOnArrive'));
            updateVisitorWalletBadge();updateServeButtonMode();renderVisitorWantsBar();
        },1680);
    }

    function sendGuestAway(pause=500,autoNext=false){
        const v=getActiveVisitor();if(!state.cfg||!v||state.transitioning)return;
        if((v.type==='story'||v.initial===true||v.cannotDismiss===true)&&!state.orderFinished)return;
        state.transitioning=true;clearAllTimers();
        schedule(()=>{
            hideDialogue();cleanupOfferedStock();state.cfg.dom.visitorRig.classList.add('offscreen-right');
            schedule(()=>{
                state.guestPresent=false;state.visitorRank=state.visitorWallet=state.visitorAppearance=null;
                state.wantedTags=[];state.deliveredForCurrentVisit=false;state.choiceMade=false;state.orderFinished=false;state.dialogueStepIdx=0;
                state.visitCounters[v.id]=(state.visitCounters[v.id]||0)+1;
                if(v.oneTimePerShift||v.initial||v.type==='story'){state.completedInShiftIds.add(v.id);if(state.initialQueue[0]===v.id)state.initialQueue.shift();}
                state.transitioning=false;updateVisitorWalletBadge();updateServeButtonMode();
                if(window.ShiftModule&&typeof window.ShiftModule.registerVisitorServed==='function')window.ShiftModule.registerVisitorServed();
                if(autoNext&&!state.cfg.isShuttersClosed()&&(!window.ShiftModule||window.ShiftModule.isShiftActive()))bringGuestIn();
            },1650);
        },pause);
    }

    function startShift(shiftNum=0){
        state.currentShift=Math.max(0,Math.floor(Number(shiftNum)||0));state.completedInShiftIds.clear();state.initialPhaseDone=false;state.firstRandomSpawnedInShift=false;
        state.initialQueue=VISITORS_REGISTRY.filter(v=>v.id!=='moses_quota'&&isVisitorEligibleForShift(v,state.currentShift)&&(v.initial||v.type==='story')).map(v=>v.id);
        if(state.cfg&&!state.cfg.isShuttersClosed()&&!state.guestPresent&&!state.transitioning)bringGuestIn();
    }

    function inviteGuest(visitorId=null,force=false,forcedRank=null){
        if(!state.cfg||(state.transitioning&&!force))return;
        if(state.cfg.isShuttersClosed()){state.cfg.playTone('err');say('Пост закрыт','«Ставни опущены.»');return;}
        const v=getActiveVisitor();
        if(!force&&state.guestPresent&&v){
            const vis=getActiveVisit(v);
            if(Array.isArray(vis.choices)&&vis.choices.length&&!state.choiceMade){state.cfg.playTone('click');renderActiveDialogueStep();return;}
            if(!state.deliveredForCurrentVisit){deliverCurrentBatch();renderActiveDialogueStep();}
            else{state.cfg.playTone('click');say(formatSpeakerHeader(v),getPhrase(v,'alreadyAtWindow'));}
            return;
        }
        state.cfg.playTone('click');bringGuestIn(visitorId,force,forcedRank);
    }

    function completeGuestOrder(){
        if(!state.cfg||state.transitioning)return;if(!state.guestPresent){inviteGuest();return;}
        const v=getActiveVisitor(),vis=getActiveVisit(v),sp=formatSpeakerHeader(v);
        if(state.cfg.isShuttersClosed()){state.cfg.playTone('err');say(sp,getPhrase(v,'shuttersClosedOnAction'));return;}
        const lines=getVisitLines(vis);
        if(state.dialogueStepIdx<lines.length-1){state.cfg.playTone('click');state.dialogueStepIdx++;renderActiveDialogueStep();return;}
        if(Array.isArray(vis.choices)&&vis.choices.length&&!state.choiceMade){state.cfg.playTone('err');renderActiveDialogueStep();return;}
        if(v.role==='trader'||v.role==='buyer'){
            if(getPlayerZonePropsFromVisitor().length>0){evaluatePlayerPurchase(v);return;}
            if(state.visitIntent==='sell'){state.cfg.playTone('err');say(sp,'«Я пришёл продать свой товар — перетащи нужное к себе и нажми «Купить».»');return;}
            if(evaluateBuyerSale(v,vis))state.orderFinished=true;return;
        }


        if(!state.deliveredForCurrentVisit){deliverCurrentBatch();}
        state.cfg.playTone('ok');state.orderFinished=true;say(sp,getPhrase(v,'completed'));
    }

    function dismissGuest(){
        if(!state.cfg||state.transitioning)return;if(!state.guestPresent){inviteGuest();return;}
        const v=getActiveVisitor();
        const isQuestVisitor=v&&(v.type==='story'||v.initial===true||v.cannotDismiss===true);
        if(isQuestVisitor&&!state.orderFinished){
            state.cfg.playTone('err');
            say(formatSpeakerHeader(v),getPhrase(v,'cannotDismiss')||'«Подожди, мы ещё не закончили дела.»',getActiveDialogueActions());
            return;
        }

        state.cfg.playTone('click');if(!state.orderFinished)say(formatSpeakerHeader(v),getPhrase(v,'dismissed'));
        sendGuestAway(450,true);
    }


    function syncDebugProviders(){
        if(!window.BoothModules||typeof window.BoothModules.registerDebugProvider!=='function')return;
        window.BoothModules.registerDebugProvider('visitors',()=>{
            const out=[];VISITORS_REGISTRY.forEach(v=>{
                if(v.id==='fixer'){for(let r=9;r>=1;r--)out.push({id:`fixer_rank_${r} [Ранг ${r}]`,title:`Фиксер (Ранг ${r})`,spawn:()=>inviteGuest('fixer',true,r)});}
                else out.push({id:`${v.id}`,title:v.name,spawn:()=>inviteGuest(v.id,true)});
            });return out;
        });
    }

    function updateAnimation(){
        if(!state.visCtx)return;state.breath=(state.breath+0.08)%(Math.PI*20);state.visCtx.clearRect(0,0,230,240);
        const v=getActiveVisitor();
        if(v&&typeof v.render==='function')v.render(state.visCtx,{breath:state.breath,lookX:state.lookX,lookY:state.lookY,rank:state.visitorRank,appearance:state.visitorAppearance});
    }

    function init(options){
        state.cfg=options;state.visCtx=state.cfg.dom.visitorCanvas.getContext('2d');
        state.currentShift=typeof state.cfg.getCurrentShift==='function'?state.cfg.getCurrentShift():0;
        state.visitorIdx=0;state.visitorRank=state.visitorWallet=state.visitorAppearance=null;state.visitIntent='buy';state.activeGreeting='';
        state.shuffleBags=Object.create(null);state.recentHeadSignatures=[];state.recentHairTypes=[];state.recentHairColors=[];state.recentExpressions=[];
        state.wantedTags=[];state.visitCounters=Object.create(null);state.completedInShiftIds.clear();
        state.initialQueue=VISITORS_REGISTRY.filter(v=>v.id!=='moses_quota'&&isVisitorEligibleForShift(v,state.currentShift)&&(v.initial||v.type==='story')).map(v=>v.id);
        state.initialPhaseDone=false;state.dialogueStepIdx=0;state.choiceMade=false;state.orderFinished=false;state.guestPresent=false;state.deliveredForCurrentVisit=false;state.transitioning=false;
        cleanupOfferedStock();hideDialogue();updateVisitorWalletBadge();state.cfg.dom.visitorRig.classList.add('offscreen-left');updateAnimation();syncDebugProviders();
        if(state.watcherTimer!==null)clearInterval(state.watcherTimer);
        state.watcherTimer=setInterval(()=>{updateVisitorWalletBadge();updateServeButtonMode();if(state.guestPresent)renderVisitorWantsBar();},200);
    }

    return{
        init,cleanup(){clearAllTimers();if(state.watcherTimer!==null)clearInterval(state.watcherTimer);cleanupOfferedStock();hideDialogue();updateVisitorWalletBadge();},
        startShift,setLookTarget(nx,ny){state.lookX=nx;state.lookY=ny;},updateAnimation,inviteGuest,completeGuestOrder,dismissGuest,
        isGuestPresent:()=>state.guestPresent,isInitialPhaseDone:()=>state.initialPhaseDone,getCurrentVisitorId:()=>(getActiveVisitor()?getActiveVisitor().id:null),
        getVisitorRank:()=>state.visitorRank,getVisitorWallet:()=>state.visitorWallet,getWantedTags:()=>state.wantedTags.slice(),
        getVisitorOfferForItem,
        setVisitorWallet(amount){if(typeof amount!=='number'||Number.isNaN(amount))return state.visitorWallet;state.visitorWallet=Math.max(0,Math.min(WALLET_CFG.cap,Math.round(amount)));updateVisitorWalletBadge();if(state.guestPresent)renderActiveDialogueStep();return state.visitorWallet;},
        rollWalletByRank,registerFaction(f){if(f&&f.id)FACTIONS_POOL.push(f);}
    };
})();
