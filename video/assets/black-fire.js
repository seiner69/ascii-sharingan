// Sample the meniscus, rivulet and detached bead on a fine type grid.
// The moving highlight follows the falling material, not the screen.
const drawBloodTrail=(()=>{
  const print=newPress(5,7,9,[
    [160,11,17,.30],[255,14,18,.36],[255,64,39,.38],[255,186,153,.34]
  ]);
  return (x,y,age,size)=>{
    if(age<=0)return;
    const wet=out(age/.24);
    const reach=15*wet+222*smooth((age-.113)/1.22);
    const free=Math.max(0,age-1.366);
    const release=smooth(free/.16);
    const dropY=reach+80*free+660*free*free;
    const lean=d=>-39*smooth(d/127)+8*Math.sin(d/31)-4*Math.sin(d/14)-.046*d;
    const dropX=lean(reach)+free*4;
    const rad=wet*(14+4.3*smooth(age/.95));
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
    const end=Math.min(420,dropY+44);
    for(let dy=-14;dy<end;dy+=7){
      const Y=dy+3.5;
      const axis=lean(Y);
      const swell=Math.exp(-Math.max(Y,0)/42);
      const width=wet*(10.6+21*swell+1.72*Math.sin(Y*.114)+1.85*Math.cos(Y*.238)+
        (1-release)*6*smooth((Y-reach+31)/26));
      for(let dx=-100;dx<=50;dx+=5){
        const X=dx+2.5;
        const pool=1-Math.hypot(X/(46*wet),Y/(10*wet));
        const stream=Math.min(1-Math.abs(X-axis)/width,(reach-Y+4)/13,(Y+4)/10);
        const u=(X-dropX)/rad,v=(Y-dropY)/(rad*1.47);
        const drop=1-Math.hypot(u*(v<0?1-.42*v:1),v);
        const cover=Math.max(pool,stream,drop);
        if(cover<-.14)continue;
        const flow=.5+.5*Math.sin(Y*.093-age*14.2+X*.088);
        const grain=rand(dx+19*dy+37*Math.floor((Y-160*age)/12));
        const bright=drop>0?1-Math.hypot((u+.30)*2.85,(v+.22)*3.6):
          1-Math.abs((X-axis)/width+.22+.113*Math.sin(Y*.16)) * 2.78;
        const glint=clamp(bright)*(.75+.25*flow);
        const shade=cover<.07?0:(glint>.46&&drop>0?3:glint>.29?2:1);
        const val=clamp(.58+.41*cover+.19*glint+.11*flow+.14*(grain-.5));
        print(dx,dy,shade,val,clamp(.57+.23*cover+.32*grain+.16*glint));
      }
    }
    g.restore();
  };
})();
// Black ink against a bed of drifting ash. The glyphs are rasterized once in
// the same monospace face as the eye. No coloured light, blur or contour filter.
const blackFire = (()=>{
  const cw=7,ch=10,cols=Math.ceil(1920/cw);
  const glyphs=" .,:;!i|/\\+><jvrxuLO0Zmw*#WM&8%B@$";
  const levels=36;
  const atlas=document.createElement('canvas');
  atlas.width=cw*glyphs.length;
  atlas.height=ch*levels;
  const pen=atlas.getContext('2d');
  pen.font='bold 12px Consolas, "Courier New", monospace';
  pen.textAlign='center';pen.textBaseline='middle';
  for(let row=0;row<levels;row++){
    const lum=Math.floor(252*(row/(levels-1))**1.38);
    pen.fillStyle='rgb('+lum+','+Math.floor(lum*.978)+','+Math.floor(lum*.946)+')';
    for(let col=1;col<glyphs.length;col++){
      pen.fillText(glyphs[col],(col+.5)*cw,(row+.52)*ch,cw);
    }
  }
  const table=new Float32Array(256*256);
  let seed=202612;
  for(let i=0;i<table.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    table[i]=seed/2147483648-1;
  }
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y);
    let dx=x-ix,dy=y-iy;
    dx=dx*dx*(3-2*dx);dy=dy*dy*(3-2*dy);
    const a=(iy&255)<<8,b=((iy+1)&255)<<8,l=ix&255,r=(ix+1)&255;
    const v=table[a+l]+(table[a+r]-table[a+l])*dx;
    return v+(table[b+l]+(table[b+r]-table[b+l])*dx-v)*dy;
  }
  // Root, length, half-width, cant. The shorter inner flames leave the tear in view.
  const roots=[
    [ 50, 197, 74, -29],[177, 284, 67, -46],[283, 391, 71, 67],
    [368, 517, 86,  48],[487, 744, 99,  27],[604, 538, 72, 62],
    [710, 864,133, -52],[844, 592,119, -64],[971, 870, 97,-43]
  ];
  const flames=[];
  for(const side of [-1,1]){
    roots.forEach(([x,len,w,cant],j)=>{
      const i=j+(side>0?31:0);
      const r=table[100+i];
      flames.push([side,x+17*r,len*(1+.094*r),w,cant,i]);
      flames.push([side,x+51,len*(.58+.096*r),w*.44,-cant*.72,i+70]);
    });
  }
  const soots=Array.from({length:45},(_,j)=>{
    return {side:j%2?1:-1,pos:table[317+j],offset:.5+.5*table[429+j],
      turn:table[500+j],speed:.66+.14*table[581+j]};
  });
  function glyph(n,level,px,py){
    const idx=Math.max(1,Math.min(glyphs.length-1,n|0));
    const l=Math.max(0,Math.min(levels-1,level|0));
    g.drawImage(atlas,idx*cw,l*ch,cw,ch,px,py,cw,ch);
  }
  const field=new Float32Array(cols),lower=new Float32Array(cols);
  return function(t,cx,cy,size,close){
    const burst=Math.exp(-t*5.7);
    const life=t+.174*(1-Math.exp(-t*10));
    const ignition=.58+.50*out(t/.243)-.08*turn(t,.28,.27);
    const beatWave=.043*Math.cos(TAU*t/beat)*Math.exp(-t*.54);
    const base=1070;
    const lift=close*1060;
    const tongues=flames.map(([side,root,span,w,cant,n])=>{
      const phase=table[n+73]*7;
      const height=span*(.98+.113*Math.sin(life*4.11+phase)+.121*noise(n,life*2.14)
        +beatWave)*ignition+lift;
      return {x:960+side*root,side,height,w,cant,n,phase};
    });
    const particles=soots.map((p,i)=>{
      const u=(p.offset+life*p.speed)%1;
      const x=960+p.side*(577+284*p.pos+96*Math.sin(5*u+i));
      const y=1010-1020*u;
      const r=(10+9*p.turn)*Math.sin(u*Math.PI);
      return [x,y,r,p.turn];
    });
    g.save();
    for(let py=60;py<1020;py+=ch){
      const y=py+ch*.5;
      const rise=base-y;
      const flow=rise-477*life;
      field.fill(-512);lower.fill(-512);
      // Sample narrow sections of many bending ribbons, following the same
      // gas parcel as it rises. Two widths of vortices separate tips and coals.
      for(const {x,side,height,w,cant,n,phase} of tongues){
        const k=rise/height;
        if(k>1.25)continue;
        const p=clamp(k),tip=p**2.2;
        const wobble=.76*Math.sin(flow*.0136+phase)+.47*noise(n+.37,flow*.0079);
        const curl=tip*Math.sin(9.5*p+phase-2.14*life);
        const mid=x+side*(cant*p+16*p+(.24+.55*p)*w*wobble+.53*w*curl);
        const wid=w*Math.max(.002,1-p)**.67
          *(.99+.31*Math.sin(flow*.017+phase*.66)+.22*noise(n+.22,flow*.014));
        const edge=Math.min(0,height-rise)*.74;
        const row=n<60?field:lower;
        const r=wid+185,lo=Math.max(0,Math.floor((mid-r)/cw)),hi=Math.min(cols-1,Math.floor((mid+r)/cw));
        for(let j=lo;j<=hi;j++){
          const dx=(j+.5)*cw-mid;
          const d=wid-Math.abs(dx)+edge;
          if(d>row[j])row[j]=d;
        }
      }
      for(const [x,sy,r,lean] of particles){
        if(Math.abs(y-sy)>r*2.8)continue;
        const mid=x+lean*(y-sy)*.60;
        const rad=r*Math.sqrt(Math.max(0,1-((y-sy)/(r*2.8))**2));
        const lo=Math.max(0,Math.floor((mid-rad)/cw)),hi=Math.min(cols-1,Math.floor((mid+rad)/cw));
        for(let j=lo;j<=hi;j++)lower[j]=Math.max(lower[j],rad-Math.abs((j+.5)*cw-mid));
      }
      for(let j=0;j<cols;j++){
        const px=j*cw,x=px+.5*cw;
        const ax=(x-cx)/(size*311),ay=(y-cy)/(size*303);
        const cut=smooth((ax*ax+ay*ay-.93)/.79+close*2.55);
        if(cut<.005)continue;
        const shear=noise(x*.011,flow*.007);
        const swirl=noise(.028*x+.77*shear,flow*.0129);
        const grit=noise(x*.073,flow*.029);
        const fleck=table[((py*37+j*1531)&65535)];
        const d=Math.max(field[j]+17.1*swirl+6*grit,lower[j]+9.4*swirl+4*grit);
        const soot=noise(x*.0073+shear*.49,flow*.0055+19);
        const sky=smooth((y+95+130*soot)/395);
        const back=smooth((d+239+38*soot)/196);
        const cloud=(.58+.29*soot+.16*shear+.13*grit)*(.58+.42*sky)+.18*burst;
        const ash=clamp((back*.48+sky*.23+.27)*cloud);
        const letter=.5+.28*grit+.22*fleck;
        const opacity=cut*clamp(Math.max(back*.93,sky*.35)+burst*.5);
        if(opacity<.01)continue;
        g.globalAlpha=opacity;
        if(d>0){
          // Dense dark type in the core, with a second layer of charred folds.
          const coal=clamp((.73+.29*soot+.19*swirl+.14*fleck)*(.56+.44*smooth((113-d)/92)));
          const black=clamp(1-d/19);
          const n=12+23*coal;
          const fold=smooth(1-Math.abs(lower[j]+11*swirl+5*grit+6)/23);
          g.fillStyle=black>.40?'#211f1d':(coal>.70?'#141413':'#050506');
          g.fillRect(px,py,cw,ch);
          glyph(n,black>.38?0:2+coal*6+2*grit+fold*(6+3*shear),px,py);
        }else{
          const edge=smooth(1+d/32);
          const intensity=clamp(ash+.18*edge+.058*fleck);
          const a=5+intensity*21+letter*9;
          const v=4+intensity*27+3*grit+edge*6;
          g.fillStyle=intensity>.68?'#292827':(intensity>.40?'#171716':'#0a0a0a');
          g.fillRect(px,py,cw,ch);
          glyph(a,v,px,py);
        }
      }
    }
    g.restore();
  };
})();
function embers(t,cx,cy){
  g.save();
  const bits='.*+/=@#%x:';
  g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<148;i++){
    const a=TAU*rand(7*i+2),s=rand(i*19+967);
    const u=(rand(39*i+52)+t*(.48+s*.67))%1;
    let x,y,strength;
    if(i<55){
      const r=250+out(t/.49)*(320+s*777);
      x=cx+Math.cos(a)*r*1.47;y=cy+Math.sin(a)*r;
      strength=1-smooth(t/.41);
    }else{
      const dir=i%2?1:-1;
      x=cx+dir*(338+s*654+41*Math.sin(u*9+a)+u*56);
      y=1060-1060*u;
      strength=Math.sin(u*Math.PI)**.52;
    }
    if(strength<.01)continue;
    g.globalAlpha=strength*(.58+.41*s);
    g.fillStyle=i%5===0?'#dad5cc':i%3===0?'#862218':'#e8351f';
    g.font='bold '+(9+Math.round(rand(i+111)*8))+'px Consolas, monospace';
    g.fillText(bits[i%bits.length],x,y);
  }
  g.restore();
}
function renderAmaterasu(b){
  if(b<1.25){
    const p=b/1.25;
    plate('amaterasu',p,1.21+.98*p**3,.50,.388-.01*p);
    vignette();
    return;
  }
  if(b<2){
    const a=(b-1.25)/.75;
    eye('sasuke_ems',b+44,a,{zoom:1.18+.31*a,angle:-.63+.26*a,hit:.27,tilt:-.14,
      look:-.04,pitch:.03,blink:.33+.67*turn(a,.36,.52)});
    rect('rgba(4,2,6,'+turn(a,.52,.42)+')');
    return;
  }
  const t=(b-2)*beat;
  const snap=Math.exp(-t*9.4),flash=Math.exp(-t*18);
  const size=1.04+.199*(1-smooth(t/1.18))+.164*snap+.045*turn(t,1.89,.83);
  const cx=1001-33*smooth(t/1.42)+snap*17*Math.sin(t*86);
  const cy=477-78*smooth(t/1.18)+snap*7*Math.cos(t*63);
  const angle=-.34+1.36*out(t/.52)+.54*turn(t,.41,2.04)+.27*turn(t,2.64,.51);
  const src=NativeEye.paint('sasuke_ems',b*beat,t,{
    yaw:-.036*(1-out(t/.37)),pitch:0,angle,blink:0,tear:false,noAwaken:true,
    dilate:-.60*snap,wave:t*3.07
  });
  g.save();g.translate(cx,cy);g.rotate(-.143);
  g.drawImage(src,-src.width*size/2,-src.height*size/2,src.width*size,src.height*size);
  g.restore();
  bloom(.58+.18*snap);vignette();
  rays(cx,cy,b,snap*1.6,verm);
  if(t<.22)rect('rgba(255,109,82,'+(.58*flash)+')');
  const close=turn(t,2.75,.443);
  blackFire(t,cx,cy,size,close);
  g.save();
  g.globalAlpha=1-turn(t,2.76,.226);
  drawBloodTrail(cx-124*size,cy+267*size,t-.022,1.13);
  g.restore();
  embers(t,cx,cy);
  if(close>0)rect('rgba(3,3,6,'+(close**4)+')');
}
