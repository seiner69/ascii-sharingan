// Twelve cutaways for the source-only edition. Each local shot can replace
// its corresponding insert without moving a cut, subtitle or sound cue.
const shotPlan = {
  //                iris           beat    beats   zoom in/out   roll     spin
  shore:      ['tomoe1',             1,      1,     1.36, 1.09,   .17,    .74],
  hand:       ['tomoe1',             2,   1.25,     1.15, 1.75,  -.16,    .96],
  sweep:      ['tomoe1',           6.5,    1.5,     1.77, 1.22,  -.25,   1.75],
  seal:       ['tomoe3',         14.75,   1.25,      .91, 1.31,   .09,   1.28],
  close:      ['sasuke_ms',      18.75,   4.25,     1.17, 1.56,  -.12,   1.53],
  ms:         ['sasuke_ms',       27.5,    1.5,     1.72, 1.11,   .12,   1.56],
  fist:       ['sasuke_ms',         31,      1,     1.30, 1.55,  -.17,   1.17],
  spirit:     ['sasuke_ms',         32,      2,     1.37,  .92,   .06,   1.60],
  aura:       ['sasuke_ems',      39.5,   1.75,      .94, 1.17,  -.10,   1.19],
  amaterasu:  ['sasuke_ems',        43,   2.25,     1.19, 1.59,  -.19,   1.46],
  left:       ['sasuke_rinne',      52,    1.5,      .98, 1.29,   .15,    .82]
};

function drawInsert(key,p){
  if(key==='pair'){
    doubleGaze(.07+p*1.05);
    return;
  }
  const [id,at,duration,z0,z1,tilt,spin]=shotPlan[key];
  const age=p*duration, beatNow=at+age;
  const cool=['fist','spirit','aura','left'].includes(key);
  const accent=cool?violet:verm;
  const opening=key==='seal'||key==='left'||key==='spirit';
  const closing=key==='hand'||key==='fist'||key==='amaterasu';
  const blink=opening ? 1-out(p/.39) : closing ? turn(p,.62,.38)
    : key==='close' ? blinkAt(p,.45,.045,.01,.084) : 0;
  eye(id,beatNow,age,{
    zoom:z0+(z1-z0)*smooth(p),
    tilt:tilt*(1-.69*p), angle:spin*(out(p)*.62+.38*p)+at*.26,
    look:(tilt>0?1:-1)*(.15-.24*turn(p,.16,.25)+.09*turn(p,.72,.25)),
    pitch:.04*Math.sin(p*Math.PI),blink,hit:.52,wave:age*1.2
  });
  if(cool)glow(720+440*p,480,695,'#7443bf',.21+.12*Math.sin(p*Math.PI));
  flecks(beatNow,accent,cool?119:55,.8);
  if(key==='amaterasu')shade(0,1080,0,340,ink,.27+.50*smooth(p));
}
