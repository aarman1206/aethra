// Linear-light sky dome with projected drifting cloud layers.
export const skyVertex = `
varying vec3 ray;
void main(){
  ray=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const skyFragment = `
varying vec3 ray;
uniform vec3 sun;
uniform float time, cloud, daylight;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
 float n=0.,a=.52;
 for(int i=0;i<5;i++){n+=a*noise(p);p=mat2(1.66,1.2,-1.2,1.66)*p+13.4;a*=.5;}return n;
}
void main(){
 vec3 d=normalize(ray);float h=max(d.y,0.), shine=max(dot(d,sun),0.);
 vec3 horizon=mix(vec3(.62,.72,.78),vec3(1.35,.78,.42),pow(shine,5.));
 vec3 sky=mix(horizon,vec3(.09,.28,.49),pow(h,.46));
 vec2 plane=d.xz/max(.035,h+.045)*1.45+vec2(time*.008,0.);
 float n=fbm(plane+fbm(plane*.38));
 float cover=smoothstep(.62-cloud*.38,.82-cloud*.35,n)*smoothstep(0.,.09,h);
 vec3 clouds=mix(vec3(.32,.38,.43),vec3(1.42,1.36,1.19),smoothstep(.3,.65,n+.13*shine));
 sky=mix(sky,clouds,cover);
 sky+=vec3(2.,1.26,.62)*(pow(shine,75.)*.32+smoothstep(.99988,.99996,shine)*7.)*(1.-cover);
 sky=mix(vec3(.013,.022,.047)+sky*.035,sky,daylight);
 gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
