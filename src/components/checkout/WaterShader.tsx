import { useEffect, useRef, useState } from "react";

// Water shader adapted from Nimbus UI "Tidepool" (guglielmogiannattasio.it), recoloured to the store's slate + silver palette.
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform float uLevel;uniform float uSlope;uniform float uBub;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float caus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.1+t),cos(q.x*1.3-t*.7))*.6;c+=1./(1.+16.*abs(sin(q.x)*sin(q.y)));}return c/3.;}
float surfY(float x){return uRes.y*(1.-uLevel)+uSlope*(x-uRes.x*.5)+1.6*sin(x*.045+uTime*2.2)+.9*sin(x*.11-uTime*1.5);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
 vec2 uv=p/uRes;
 vec3 A=vec3(.18,.23,.34),B=vec3(.09,.12,.2),W=vec3(.6,.7,.86);
 vec3 col=mix(A,B,clamp(uv.y*.75+uv.x*.4,0.,1.));
 float s=surfY(p.x);float sd=p.y-s;
 float under=smoothstep(-.8,.8,sd);
 float depth=clamp(sd/uRes.y,0.,1.);
 vec3 wc=mix(W,W*vec3(.4,.55,.8),depth*1.3);
 float cs=caus(p*.042+vec2(uSlope*3.,uTime*.05),uTime*.9);
 wc+=vec3(.85,.92,1.)*smoothstep(.55,1.,cs)*.3*(1.-depth*.7);
 float bub=0.;
 for(int i=0;i<6;i++){float fi=float(i);float bx=uRes.x*(.1+.8*hash(vec2(fi,3.1)));float sp=26.+34.*hash(vec2(fi,7.7));
  float by=uRes.y-mod(uTime*sp+hash(vec2(fi,1.3))*uRes.y,uRes.y*1.2);float br=1.2+2.*hash(vec2(fi,9.1));
  float bd=length(p-vec2(bx+sin(uTime*2.+fi)*3.,by))-br;
  bub+=(smoothstep(.8,-.8,bd)*.25+smoothstep(.8,0.,abs(bd))*.5)*step(s+br,by);}
 wc+=vec3(1.)*bub*uBub;
 col=mix(col,mix(col,wc,.55),under);
 col+=vec3(.9,.95,1.)*(exp(-pow(sd+1.,2.)/2.)*.6+exp(-pow(sd-3.5,2.)/12.)*.12);
 gl_FragColor=vec4(col,1.);
}`;

/** Live WebGL water that fills its parent. Falls back to nothing (the parent keeps its CSS water) if WebGL is missing. */
export function WaterShader({ slopeRef, level = 0.45, busy = false, reduced = false, onFail }: { slopeRef: { current: number }; level?: number; busy?: boolean; reduced?: boolean; onFail?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ level, busy });
  live.current = { level, busy };
  const [ok, setOk] = useState(true);
  const fail = () => { setOk(false); onFail?.(); };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return fail();
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    if (!vs || !fs) return fail();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uTime = U("uTime"), uLevel = U("uLevel"), uSlope = U("uSlope"), uBub = U("uBub");

    let w = 1, h = 1, raf = 0, visible = true, lvl = live.current.level, sl = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth || 1;
      h = canvas.clientHeight || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    io.observe(canvas);
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const L = live.current;
      lvl += (L.level - lvl) * 0.06;
      sl += (slopeRef.current - sl) * 0.12;
      gl.uniform2f(uRes, canvas.width, canvas.height); // device pixels, like gl_FragCoord
      gl.uniform1f(uTime, reduced ? 0 : (now - t0) / 1000);
      gl.uniform1f(uLevel, lvl);
      gl.uniform1f(uSlope, reduced ? 0 : sl);
      gl.uniform1f(uBub, L.busy && !reduced ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduced]);

  if (!ok) return null;
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
