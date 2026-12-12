// Rebuild each frame from glyphs. The decoded source image is sampled only on
// a hidden grid. It is never composited under the letters on the film canvas.
function newPress(cw,ch,fontSize,tones) {
  const ramp=" .,:;i!l><~-][)(|/tfjrxnvzXCLQ0OZmwq*#MW&8%B@$";
  const levels=35;
  const sheet=document.createElement('canvas');
  sheet.width=cw*ramp.length;sheet.height=ch*levels*tones.length;
  const ctx=sheet.getContext('2d');
  ctx.font='bold '+fontSize+'px Consolas, "Courier New", monospace';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const rgb=(p,k)=>'rgb('+p.map(v=>Math.round(Math.min(255,v*k))).join(',')+')';
  tones.forEach(([r,green,b,dark],n)=>{
    for(let k=0;k<levels;k++){
      const row=(n*levels+k)*ch, p=[r,green,b],light=k/(levels-1);
      ctx.fillStyle=rgb(p,dark*light**1.42);
      ctx.fillRect(0,row,sheet.width,ch);
      ctx.fillStyle=rgb(p,.09+.96*light**.83);
      for(let j=1;j<ramp.length;j++)ctx.fillText(ramp[j],cw*(j+.5),row+ch*.54,cw+.22);
    }
  });
  return function(x,y,hue,value,density){
    const row=hue*levels+Math.min(levels-1,Math.max(0,(value*(levels-1)+.5)|0));
    const col=Math.min(ramp.length-1,Math.max(1,(density*(ramp.length-1))|0));
    g.drawImage(sheet,col*cw,row*ch,cw,ch,x,y,cw,ch);
  };
}
const typePortrait=(()=>{
  const w=320,h=120,cw=6,ch=9;
  const sampler=document.createElement('canvas');
  sampler.width=w;sampler.height=h;
  const ctx=sampler.getContext('2d',{alpha:false,willReadFrequently:true});
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const press=newPress(cw,ch,10,[
    [255,244,228,.28],[255,28,21,.31],[255,78,62,.23],[255,148,124,.23],
    [255,207,179,.23],[176,148,249,.22],[202,184,255,.21],[233,224,255,.24],
    [171,160,158,.12],[255,87,48,.32],[246,187,171,.27],[178,138,152,.23],
    [170,185,219,.21],[218,224,244,.24],[253,225,161,.25],[234,207,213,.24],
    [121,202,255,.27],[192,135,255,.36],[255,155,147,.26],[178,147,232,.23]
  ]);
  const luminance=new Float32Array(w*h);
  const grain=new Float32Array(w*h);
  let seed=91362;
  for(let i=0;i<grain.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    grain[i]=seed/4294967296-.5;
  }
  return (source,key,zoom,fx,fy)=>{
    const unit=zoom*w,ht=unit*source.height/source.width*cw/ch;
    ctx.fillStyle='black';ctx.fillRect(0,0,w,h);
    ctx.drawImage(source,w/2-unit*fx,h/2-ht*fy,unit,ht);
    const data=ctx.getImageData(0,0,w,h).data;
    const cold=['amaterasu','aura','spirit','fist'].includes(key);
    const pair=key==='pair';
    const day=key==='shore'||key==='hand'||key==='sweep';
    const skin=key==='close'||key==='ms'||key==='seal';
    for(let i=0;i<w*h;i++){
      const p=4*i,r=data[p],m=data[p+1],b=data[p+2];
      luminance[i]=(.22*Math.max(r,b,m)+.33*r+.34*m+.11*b)/255;
    }
    // Protect line work around the eyes with local contrast. Fixed grain
    // prevents the same flat skin tone from repeating one character everywhere.
    g.save();
    for(let y=6;y<h-6;y++)for(let x=0;x<w;x++){
      const i=y*w+x,p=4*i,r=data[p],m=data[p+1],b=data[p+2];
      const raw=luminance[i],bias=grain[i];
      const average=(luminance[i-w]+luminance[i+w]+luminance[i-(x>0?1:0)]+luminance[i+(x<w-1?1:0)])*.25;
      let value=raw+(skin?1.59:1.03)*(raw-average);
      const ember=(r-m>39&&r>b*.93&&m<102&&r>100);
      let hue=0;
      if(day){
        const face=r>b+10&&r>m+6;
        hue=face?(raw>.63?4:10):(b>r+16?12:8);
        if(key==='sweep'&&b>r+20)hue=raw>.74?13:(b-r>44?16:12);
        value=face?value*1.21+.02:(value-.065)*1.085;
      }else if(skin){
        if(key==='seal'){
          hue=ember?(r<151?1:3):(r>m+15?18:8);
          value=(raw+2.1*(raw-average)-.05)*1.24;
        }else{
          const pupil=key==='ms'?r-m>39&&r>b*.92&&m<90&&r>74:r-m>45&&r>b*1.08&&m<72&&r>82;
          hue=pupil?1:raw>.86?0:raw>.57?15:b>r+15?19:11;
          value=pupil?value*1.49+.14:(value-.083)*1.27;
        }
      }else if(cold){
        const fire=key==='amaterasu',ghost=key==='spirit';
        hue=raw>.82?7:raw>.62?6:17;
        if(ghost&&r>b+21&&m>b+16)hue=14;
        value=ghost?(value-.121)*1.63:(value-.036)*1.23;
        if(key==='aura'&&b>r+32){hue=b>160?16:17;value=value*1.2+.088;}
        if(fire){
          value=Math.max(0,value)**.77;
          const inEye=Math.abs(x/w-.50)<.048&&y/h>.14&&y/h<.395;
          if(inEye&&r>m+62&&m<54&&r>b+26&&r>89){value=Math.min(1,value*2.32+.43);hue=1;}
        }
      }else if(pair){
        const scarlet=r-b>39&&r>130;
        hue=scarlet?1:(b-r>28&&b-m>26?6:raw>.85?7:11);
        value=scarlet?value*1.6+.22:(value-.021)*1.45;
        if(b-r>46&&raw>.38)value+=.16;
      }else{
        hue=b>r+7?6:raw>.72?15:12;
        value=(value-.04)*1.08;
      }
      if(value<.036)continue;
      const ink=clamp(value+.037*bias);
      const density=clamp(.084+.90*ink**.78+.138*bias+.065*grain[(i+53)%grain.length]);
      press((pair&&purpleOnLeft?w-x-1:x)*cw,y*ch,hue,ink,density);
    }
    g.restore();
    bloom(.38);
  };
})();
function plate(key,p,zoom=1,fx=.5,fy=.5){
  if(!plates[key]?.length){
    drawInsert(key,clamp(p));
    return;
  }
  const images=plates[key],idx=Math.round(clamp(p)*(images.length-1)),src=images[idx];
  window.visiblePlate={key,frame:idx,zoom,fx,fy,mirror:key==='pair'&&purpleOnLeft};
  if(!src.naturalWidth)return;
  typePortrait(src,key,zoom,fx,fy);
  shade(0,60,0,187,'#030305',.39);
  shade(0,H-70,0,H-150,'#030305',.18);
}
