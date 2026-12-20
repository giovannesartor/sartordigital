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
    uniform float aspect;
    varying vec3 normal,point;
    varying vec3 detail;
    mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
    vec3 tilt(vec3 p){
      p.xz=rot(-.47+pose.x*.29+pose.w*1.03)*p.xz;
      p.yz=rot(-.23+pose.y*.24+.05*sin(pose.z*.62))*p.yz;
      p.xy=rot(.21-.28*pose.w)*p.xy;
      return p;
    }
    void main(){
      float u=profile.x, k=profile.y;
      float a=.54+1.02*sin(6.283*u+pose.z*.42+.5)+.24*cos(u*14.+pose.x)+pose.y*.38+pose.w*1.8;
      float w=1.+.10*cos(12.*u+.3);
      vec3 up=vec3(spine.zw,0.);
      vec3 across = cos(a)*up + vec3(0.,0.,sin(a));
      vec3 depth = -sin(a)*up + vec3(0.,0.,cos(a));
      vec3 p=vec3(spine.xy,.19*sin(6.283*u+.6));
      p+=across*facet.x*w+depth*facet.y;
      normal=tilt(across*facet.z+depth*facet.w);
      point=tilt(p);
      detail=vec3(u,k,profile.z);
      float scale=.635*(1.+.08*pose.w);
      gl_Position=vec4(point.x*scale/aspect,point.y*scale,-point.z*.24,1.-point.z*.137);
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
  const pose=gl.getUniformLocation(program,'pose'),aspect=gl.getUniformLocation(program,'aspect'),light=gl.getUniformLocation(program,'lightMode')
  let px=0,py=0,x=0,y=0,time=0,last=0,frame=0,visible=true,covered=false,progress=0
  function resize(){
    const d=Math.min(2,devicePixelRatio,1150/Math.max(1,canvas.clientWidth))
    canvas.width=Math.round(canvas.clientWidth*d); canvas.height=Math.round(canvas.clientHeight*d)
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform1f(aspect,canvas.width/canvas.height)
    schedule()
  }
  function schedule(){
    if(!frame && !covered && visible && !document.hidden && !gl.isContextLost())frame=requestAnimationFrame(paint)
  }
  function paint(now){
    frame=0
    if(covered||!visible)return
    const stop=document.documentElement.classList.contains('motion-paused')
    const dt=stop?0:Math.min(.064,(now-last)*.001)
    last=now; time+=dt
    x+=(px-x)*(1-Math.exp(-dt*5)); y+=(py-y)*(1-Math.exp(-dt*5))
    progress+=(Math.min(1,Math.max(0,scrollY/innerHeight))-progress)*(1-Math.exp(-dt*9))
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(pose,x,y,time,progress)
    gl.uniform1f(light,document.documentElement.dataset.theme==='light'?1:0)
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    canvas.classList.add('ready')
    if(!stop)schedule()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas)
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){px=2*e.clientX/innerWidth-1;py=2*e.clientY/innerHeight-1}
  },{passive:true})
  document.addEventListener('sd:tunnel',e=>{covered=e.detail;schedule()})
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
