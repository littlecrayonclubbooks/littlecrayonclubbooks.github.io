(function(){
var d=document;
/* page filters */
var chips=d.querySelectorAll('.chip');
chips.forEach(function(c){c.addEventListener('click',function(){
  chips.forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});
  c.classList.add('on');c.setAttribute('aria-pressed','true');
  var f=c.getAttribute('data-f');
  d.querySelectorAll('.grid .card').forEach(function(card){card.hidden=!(f==='all'||card.getAttribute('data-cat')===f)});
})});
/* on-screen coloring */
var cv=d.getElementById('cv'); if(!cv)return;
var paper=d.getElementById('paper'),studio=d.getElementById('studio');
var tabs=d.querySelectorAll('.tab'),W=880,w,h,lum,C,ctx,out,hist=[],color=[229,57,53],ready=false;
function hex(c){return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
function render(){var o=out.data,i,n=w*h,l;for(i=0;i<n;i++){l=lum[i]/255;o[i*4]=C[i*4]*l;o[i*4+1]=C[i*4+1]*l;o[i*4+2]=C[i*4+2]*l;o[i*4+3]=255}ctx.putImageData(out,0,0)}
function init(){
  if(ready)return;
  var img=new Image();
  img.onload=function(){
    w=W;h=Math.round(img.height*W/img.width);cv.width=w;cv.height=h;
    ctx=cv.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
    var id=ctx.getImageData(0,0,w,h),p=id.data;lum=new Uint8Array(w*h);
    for(var i=0;i<w*h;i++)lum[i]=(p[i*4]*299+p[i*4+1]*587+p[i*4+2]*114)/1000;
    C=new Uint8ClampedArray(w*h*4);C.fill(255);out=ctx.createImageData(w,h);ready=true;render();
  };
  img.src=cv.getAttribute('data-src');
}
function fill(sx,sy){
  var vis=new Uint8Array(w*h),stack=[sx,sy],T=128;
  if(lum[sy*w+sx]<T)return false;
  hist.push(new Uint8ClampedArray(C));if(hist.length>12)hist.shift();
  while(stack.length){
    var y=stack.pop(),x=stack.pop(),row=y*w;
    if(vis[row+x]||lum[row+x]<T)continue;
    var l=x,r=x;
    while(l>0&&lum[row+l-1]>=T&&!vis[row+l-1])l--;
    while(r<w-1&&lum[row+r+1]>=T&&!vis[row+r+1])r++;
    for(var k=l;k<=r;k++){vis[row+k]=1;var q=(row+k)*4;C[q]=color[0];C[q+1]=color[1];C[q+2]=color[2]}
    for(var dy=-1;dy<=1;dy+=2){
      var ny=y+dy;if(ny<0||ny>=h)continue;var nrow=ny*w,run=false;
      for(k=l;k<=r;k++){var ok=lum[nrow+k]>=T&&!vis[nrow+k];if(ok&&!run){stack.push(k,ny);run=true}else if(!ok)run=false}
    }
  }
  render();return true;
}
cv.addEventListener('click',function(e){
  if(!ready)return;var r=cv.getBoundingClientRect();
  var x=Math.floor((e.clientX-r.left)*w/r.width),y=Math.floor((e.clientY-r.top)*h/r.height);
  if(x>=0&&y>=0&&x<w&&y<h)fill(x,y);
});
d.querySelectorAll('.sw').forEach(function(b){b.addEventListener('click',function(){
  d.querySelectorAll('.sw').forEach(function(x){x.classList.remove('on')});b.classList.add('on');color=hex(b.getAttribute('data-c'));
})});
d.getElementById('undo').addEventListener('click',function(){if(hist.length){C.set(hist.pop());render()}});
d.getElementById('clear').addEventListener('click',function(){if(ready){hist.push(new Uint8ClampedArray(C));C.fill(255);render()}});
d.getElementById('save').addEventListener('click',function(){
  if(!ready)return;cv.toBlob(function(b){var a=d.createElement('a');a.href=URL.createObjectURL(b);a.download=cv.getAttribute('data-name')+'-my-coloring.png';d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)},'image/png');
});
function show(t){
  tabs.forEach(function(x){x.classList.toggle('on',x.getAttribute('data-t')===t)});
  paper.hidden=(t==='color');studio.hidden=(t!=='color');if(t==='color')init();
}
tabs.forEach(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-t'))})});
if(location.hash==='#color')show('color');
})();
