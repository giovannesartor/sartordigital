// Parametric swept, bevelled ribbons. Coordinates follow the centreline of the mark.
function sculpture(canvas) {
  const gl = canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'})
  if (!gl) return ()=>{}
  const vert=`
    precision highp float;
    attribute vec4 spine;
    attribute vec4 facet;
    attribute vec3 profile;
    uniform vec4 pose;
    uniform vec4 framing;
    uniform vec2 lens;
    varying vec3 normal,point;
    varying vec3 detail;
    mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
    vec3 tilt(vec3 p){
      p.xz=rot(mix(-.47+pose.x*.29,.05,pose.w))*p.xz;
      p.yz=rot(mix(-.23+pose.y*.24+.05*sin(pose.z*.62),0.,pose.w))*p.yz;
      p.xy=rot(.21*(1.-pose.w))*p.xy;
      return p;
    }
    void main(){
      float u=profile.x, k=profile.y;
      float a=.54+1.02*sin(6.283*u+pose.z*.42+.5)+.24*cos(u*14.+pose.x)+pose.y*.38;
      // Turn the ribbons edge-on to open the upper bend for the camera.
      a=mix(a,1.33+.16*sin(6.283*u),pose.w);
      float w=1.+.10*cos(12.*u+.3);
      vec3 up=vec3(spine.zw,0.);
      vec3 across = cos(a)*up + vec3(0.,0.,sin(a));
      vec3 depth = -sin(a)*up + vec3(0.,0.,cos(a));
      vec3 p=vec3(spine.xy,.19*sin(6.283*u+.6));
      p+=across*facet.x*w+depth*facet.y;
      normal=tilt(across*facet.z+depth*facet.w);
      point=tilt(p);
      detail=vec3(u,k,profile.z);
      vec2 target=vec2(-.26,.48)*lens.x;
      float clipW=1.-point.z*lens.y;
      vec2 projected=(point.xy-target)*framing.zw+framing.xy*clipW;
      gl_Position=vec4(projected,-point.z*.24,clipW);
    }`
  const frag=`
    precision highp float;
    varying vec3 normal,point,detail;
    uniform vec4 pose;
    uniform float lightMode;
    float soft(float x,float width){return exp(-x*x/(width*width));}
    void main(){
      vec3 n=normalize(normal), v=normalize(vec3(0.,0.,7.3)-point);
      vec3 r=reflect(-v,n);
      float q=detail.x, k=detail.y;
      float f=pow(1.-abs(dot(v,n)),3.);
      float sky=clamp(.42+.46*r.y+.15*r.z,0.,1.);
      float sweep=.16*sin(.49*pose.z)+.11*pose.x;
      float streak=r.x+.36*r.y+.23*point.y+.14*point.x-sweep;
      float highlight=soft(streak-.17,.19)+.43*soft(streak+.11,.065)+.9*soft(streak+.84,.085);
      float rim=soft(dot(r,vec3(.39,-.82,.21))+.22,.05);
      vec3 pine=vec3(.015,.091,.074),lime=vec3(.72,1.,.40),silver=vec3(.88,1.,.96);
      vec3 c=mix(pine,vec3(.25,.58,.46),sky*sky);
      c+=mix(vec3(.24,.75,.60),lime,.5+.5*sin(q*13.+k*.75))*pow(sky,4.)*.7;
      c+=silver*(highlight*.82+rim*.58);
      c+=lime*(.05+f*.68)*(.55+.45*cos(10.*q));
      c+=vec3(.12,.4,.35)*soft(r.y-.7,.21);
      c*=.67+.33*smoothstep(-1.,1.,k);
      c+=lime*.42*soft(abs(k)-1.,.05);
      c*=.58+.42*detail.z;
      c=mix(c,c*vec3(.68,.72,.69)+vec3(.01,.042,.014),lightMode);
      gl_FragColor=vec4(c,1.);
    }`
  function shader(type,code){
    const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const program=gl.createProgram()
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vert))
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag))
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const curve=[], xy=[], indices=[]
  function line(ax,ay,bx,by,count){
    let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)
    for(let i=0;i<count;i++)curve.push([ax+dx*i/count,ay+dy*i/count,-dy/d,dx/d])
  }
  function arc(sign){
    for(let j=0;j<66;j++){
      const a=Math.PI*(.5+j/66),x=Math.cos(a)*sign,y=Math.sin(a)
      curve.push([-.37*sign+.48*x,.48*sign+.48*y,-sign*x,-sign*y])
    }
  }
  line(.94,.96,-.37,.96,42);arc(1);line(-.37,0,.37,0,24);arc(-1);line(.37,-.96,-.94,-.96,42)
  curve.push([-.94,-.96,0,-1])
  const cross=[[-1,.68,-1,0],[-.78,1,-.4,.92],[.78,1,.4,.92],[1,.68,1,0],[1,-.68,1,0],[.78,-1,.4,-.92],[-.78,-1,-.4,-.92],[-1,-.68,-1,0]]
  for(let layer=0;layer<25;layer++){
    const k=(layer-12)/12,base=xy.length/11
    for(let i=0;i<curve.length;i++){
      const a=base+i*8
      for(let j=0;j<8;j++){
        const [x,y,nx,ny]=cross[j], b=a+j,c=a+(j+1)%8
        xy.push(...curve[i],k*.37+x*.0135,y*.058+.085*k*k,nx,ny,i/(curve.length-1),k,Math.abs(ny))
        if(i)indices.push(b-8,c-8,b,b,c-8,c)
        if((!i||i===curve.length-1)&&j>0&&j<7)indices.push(a,b,c)
      }
    }
  }
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(xy),gl.STATIC_DRAW)
  for(const [name,offset,size] of [['spine',0,4],['facet',4,4],['profile',8,3]]){
    const attr=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.FLOAT,false,44,4*offset)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  gl.enable(gl.DEPTH_TEST)
  const pose=gl.getUniformLocation(program,'pose'),framing=gl.getUniformLocation(program,'framing'),lens=gl.getUniformLocation(program,'lens'),light=gl.getUniformLocation(program,'lightMode')
  const art=canvas.parentElement, pin=canvas.closest('.immersive-pin')
  const screen=pin.querySelector('.immersive-screen')
  let px=0,py=0,x=0,y=0,time=0,last=0,frame=0,visible=true,flight=0
  let originX,originY,destinationY,scaleX,scaleY,maxZoom
  function resize(){
    // Draw in the whole pinned area so the edges of the mark can leave the viewport.
    // The original .art box still determines the exact resting pose on every breakpoint.
    const box=art.getBoundingClientRect(), bounds=pin.getBoundingClientRect()
    const {width,height}=bounds
    if(!width||!height||!box.width)return
    const left=box.left-bounds.left, top=box.top-bounds.top
    Object.assign(canvas.style,{left:-left+'px',top:-top+'px',width:width+'px',height:height+'px'})
    const d=Math.min(2,devicePixelRatio,2048/Math.max(width,height),Math.sqrt(2400000/(width*height)))
    canvas.width=Math.round(width*d); canvas.height=Math.round(height*d)
    gl.viewport(0,0,canvas.width,canvas.height)
    originX=(2*left+box.width)/width-1
    originY=1-(2*top+box.height)/height
    const viewHeight=screen.clientHeight||height
    destinationY=viewHeight/height-1
    scaleX=.635*box.width/width
    scaleY=.635*box.width/height
    maxZoom=Math.max(8,5.8*Math.max(width,viewHeight)/box.width)
    schedule()
  }
  function ease(t){
    const v=Math.min(1,Math.max(0,t))
    return v*v*(3-2*v)
  }
  function schedule(){
    if(!frame && flight<1 && visible && !document.hidden && !gl.isContextLost())frame=requestAnimationFrame(paint)
  }
  function paint(now){
    frame=0
    if(flight>=1||!visible)return
    const stop=document.documentElement.classList.contains('motion-paused')
    const dt=stop?0:Math.max(0,Math.min(.064,(now-last)*.001))
    last=now; time+=dt
    x+=(px-x)*(1-Math.exp(-dt*5)); y+=(py-y)*(1-Math.exp(-dt*5))
    const center=ease(flight/.60), align=ease(flight/.78)
    const zoom=Math.pow(maxZoom,flight*flight)
    gl.uniform4f(framing,originX*(1-center),originY+(destinationY-originY)*center,scaleX*zoom,scaleY*zoom)
    gl.uniform2f(lens,ease((flight-.18)/.56),.137+.38*flight*flight)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(pose,x,y,time,align)
    gl.uniform1f(light,document.documentElement.dataset.theme==='light'?1:0)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    canvas.classList.add('ready')
    if(!stop&&!flight)schedule()
  }
  const observer=new ResizeObserver(resize)
  for(const element of [pin,art,screen])observer.observe(element)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas)
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){px=2*e.clientX/innerWidth-1;py=2*e.clientY/innerHeight-1}
  },{passive:true})
  document.addEventListener('sd:tunnel',e=>{
    // During the zoom draw both scenes on the same frame, even on quick reversals.
    flight=e.detail
    cancelAnimationFrame(frame)
    if(!gl.isContextLost())paint(performance.now())
  })
  document.addEventListener('visibilitychange',schedule)
  canvas.addEventListener('webglcontextlost',()=>{visible=false;canvas.classList.remove('ready')})
  resize()
  return schedule
}

try {
  const updateMark = sculpture(document.querySelector('.art canvas'))
  document.addEventListener('sd:display', updateMark)
} catch (error) {
  // The SVG mark remains visible on machines without shader support.
  console.warn('WebGL',error)
}
