const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./PhysicsLayers-B0rLzoHT.js","./index-C9aO29Vy.js","./index-nYT9BUc0.css"])))=>i.map(i=>d[i]);
import{A as e,B as t,D as n,E as r,F as i,G as a,H as o,I as s,L as c,M as l,O as u,P as d,R as f,S as p,T as m,U as h,V as g,_,a as ee,c as te,d as ne,f as re,h as ie,i as ae,j as oe,k as se,l as ce,m as le,n as ue,o as de,p as v,r as y,s as et,t as tt,u as nt,v as b,x,z as S}from"./index-C9aO29Vy.js";var C=parseInt(`184`.replace(/\D+/g,``)),w=C>=125?`uv1`:`uv2`,T=new b,E=new t,D=class extends r{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new m([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new m([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let r=new n(t,6,1);return this.setAttribute(`instanceStart`,new u(r,3,0)),this.setAttribute(`instanceEnd`,new u(r,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e,t=3){let r;e instanceof Float32Array?r=e:Array.isArray(e)&&(r=new Float32Array(e));let i=new n(r,t*2,1);return this.setAttribute(`instanceColorStart`,new u(i,t,0)),this.setAttribute(`instanceColorEnd`,new u(i,t,t)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new o(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new b);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),T.setFromBufferAttribute(t),this.boundingBox.union(T))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new c),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)E.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(E)),E.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(E));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}applyMatrix(e){return console.warn(`THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4().`),this.applyMatrix4(e)}},O=class extends D{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e,t=3){let n=e.length-t,r=new Float32Array(2*n);if(t===3)for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5];else for(let i=0;i<n;i+=t)r[2*i]=e[i],r[2*i+1]=e[i+1],r[2*i+2]=e[i+2],r[2*i+3]=e[i+3],r[2*i+4]=e[i+4],r[2*i+5]=e[i+5],r[2*i+6]=e[i+6],r[2*i+7]=e[i+7];return super.setColors(r,t),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},k=class extends s{constructor(e){super({type:`LineMaterial`,uniforms:f.clone(f.merge([_.common,_.fog,{worldUnits:{value:1},linewidth:{value:1},resolution:{value:new S(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}}])),vertexShader:`
				#include <common>
				#include <fog_pars_vertex>
				#include <logdepthbuf_pars_vertex>
				#include <clipping_planes_pars_vertex>

				uniform float linewidth;
				uniform vec2 resolution;

				attribute vec3 instanceStart;
				attribute vec3 instanceEnd;

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
						attribute vec4 instanceColorStart;
						attribute vec4 instanceColorEnd;
					#else
						varying vec3 vLineColor;
						attribute vec3 instanceColorStart;
						attribute vec3 instanceColorEnd;
					#endif
				#endif

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#ifdef USE_DASH

					uniform float dashScale;
					attribute float instanceDistanceStart;
					attribute float instanceDistanceEnd;
					varying float vLineDistance;

				#endif

				void trimSegment( const in vec4 start, inout vec4 end ) {

					// trim end segment so it terminates between the camera plane and the near plane

					// conservative estimate of the near plane
					float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
					float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
					float nearEstimate = - 0.5 * b / a;

					float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

					end.xyz = mix( start.xyz, end.xyz, alpha );

				}

				void main() {

					#ifdef USE_COLOR

						vLineColor = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

					#endif

					#ifdef USE_DASH

						vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
						vUv = uv;

					#endif

					float aspect = resolution.x / resolution.y;

					// camera space
					vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
					vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

					#ifdef WORLD_UNITS

						worldStart = start.xyz;
						worldEnd = end.xyz;

					#else

						vUv = uv;

					#endif

					// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
					// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
					// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
					// perhaps there is a more elegant solution -- WestLangley

					bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

					if ( perspective ) {

						if ( start.z < 0.0 && end.z >= 0.0 ) {

							trimSegment( start, end );

						} else if ( end.z < 0.0 && start.z >= 0.0 ) {

							trimSegment( end, start );

						}

					}

					// clip space
					vec4 clipStart = projectionMatrix * start;
					vec4 clipEnd = projectionMatrix * end;

					// ndc space
					vec3 ndcStart = clipStart.xyz / clipStart.w;
					vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

					// direction
					vec2 dir = ndcEnd.xy - ndcStart.xy;

					// account for clip-space aspect ratio
					dir.x *= aspect;
					dir = normalize( dir );

					#ifdef WORLD_UNITS

						// get the offset direction as perpendicular to the view vector
						vec3 worldDir = normalize( end.xyz - start.xyz );
						vec3 offset;
						if ( position.y < 0.5 ) {

							offset = normalize( cross( start.xyz, worldDir ) );

						} else {

							offset = normalize( cross( end.xyz, worldDir ) );

						}

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						float forwardOffset = dot( worldDir, vec3( 0.0, 0.0, 1.0 ) );

						// don't extend the line if we're rendering dashes because we
						// won't be rendering the endcaps
						#ifndef USE_DASH

							// extend the line bounds to encompass  endcaps
							start.xyz += - worldDir * linewidth * 0.5;
							end.xyz += worldDir * linewidth * 0.5;

							// shift the position of the quad so it hugs the forward edge of the line
							offset.xy -= dir * forwardOffset;
							offset.z += 0.5;

						#endif

						// endcaps
						if ( position.y > 1.0 || position.y < 0.0 ) {

							offset.xy += dir * 2.0 * forwardOffset;

						}

						// adjust for linewidth
						offset *= linewidth * 0.5;

						// set the world position
						worldPos = ( position.y < 0.5 ) ? start : end;
						worldPos.xyz += offset;

						// project the worldpos
						vec4 clip = projectionMatrix * worldPos;

						// shift the depth of the projected points so the line
						// segments overlap neatly
						vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
						clip.z = clipPose.z * clip.w;

					#else

						vec2 offset = vec2( dir.y, - dir.x );
						// undo aspect ratio adjustment
						dir.x /= aspect;
						offset.x /= aspect;

						// sign flip
						if ( position.x < 0.0 ) offset *= - 1.0;

						// endcaps
						if ( position.y < 0.0 ) {

							offset += - dir;

						} else if ( position.y > 1.0 ) {

							offset += dir;

						}

						// adjust for linewidth
						offset *= linewidth;

						// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
						offset /= resolution.y;

						// select end
						vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

						// back to clip space
						offset *= clip.w;

						clip.xy += offset;

					#endif

					gl_Position = clip;

					vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

					#include <logdepthbuf_vertex>
					#include <clipping_planes_vertex>
					#include <fog_vertex>

				}
			`,fragmentShader:`
				uniform vec3 diffuse;
				uniform float opacity;
				uniform float linewidth;

				#ifdef USE_DASH

					uniform float dashOffset;
					uniform float dashSize;
					uniform float gapSize;

				#endif

				varying float vLineDistance;

				#ifdef WORLD_UNITS

					varying vec4 worldPos;
					varying vec3 worldStart;
					varying vec3 worldEnd;

					#ifdef USE_DASH

						varying vec2 vUv;

					#endif

				#else

					varying vec2 vUv;

				#endif

				#include <common>
				#include <fog_pars_fragment>
				#include <logdepthbuf_pars_fragment>
				#include <clipping_planes_pars_fragment>

				#ifdef USE_COLOR
					#ifdef USE_LINE_COLOR_ALPHA
						varying vec4 vLineColor;
					#else
						varying vec3 vLineColor;
					#endif
				#endif

				vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

					float mua;
					float mub;

					vec3 p13 = p1 - p3;
					vec3 p43 = p4 - p3;

					vec3 p21 = p2 - p1;

					float d1343 = dot( p13, p43 );
					float d4321 = dot( p43, p21 );
					float d1321 = dot( p13, p21 );
					float d4343 = dot( p43, p43 );
					float d2121 = dot( p21, p21 );

					float denom = d2121 * d4343 - d4321 * d4321;

					float numer = d1343 * d4321 - d1321 * d4343;

					mua = numer / denom;
					mua = clamp( mua, 0.0, 1.0 );
					mub = ( d1343 + d4321 * ( mua ) ) / d4343;
					mub = clamp( mub, 0.0, 1.0 );

					return vec2( mua, mub );

				}

				void main() {

					#include <clipping_planes_fragment>

					#ifdef USE_DASH

						if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

						if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

					#endif

					float alpha = opacity;

					#ifdef WORLD_UNITS

						// Find the closest points on the view ray and the line segment
						vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
						vec3 lineDir = worldEnd - worldStart;
						vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

						vec3 p1 = worldStart + lineDir * params.x;
						vec3 p2 = rayEnd * params.y;
						vec3 delta = p1 - p2;
						float len = length( delta );
						float norm = len / linewidth;

						#ifndef USE_DASH

							#ifdef USE_ALPHA_TO_COVERAGE

								float dnorm = fwidth( norm );
								alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

							#else

								if ( norm > 0.5 ) {

									discard;

								}

							#endif

						#endif

					#else

						#ifdef USE_ALPHA_TO_COVERAGE

							// artifacts appear on some hardware if a derivative is taken within a conditional
							float a = vUv.x;
							float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
							float len2 = a * a + b * b;
							float dlen = fwidth( len2 );

							if ( abs( vUv.y ) > 1.0 ) {

								alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

							}

						#else

							if ( abs( vUv.y ) > 1.0 ) {

								float a = vUv.x;
								float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
								float len2 = a * a + b * b;

								if ( len2 > 1.0 ) discard;

							}

						#endif

					#endif

					vec4 diffuseColor = vec4( diffuse, alpha );
					#ifdef USE_COLOR
						#ifdef USE_LINE_COLOR_ALPHA
							diffuseColor *= vLineColor;
						#else
							diffuseColor.rgb *= vLineColor;
						#endif
					#endif

					#include <logdepthbuf_fragment>

					gl_FragColor = diffuseColor;

					#include <tonemapping_fragment>
					#include <${C>=154?`colorspace_fragment`:`encodings_fragment`}>
					#include <fog_fragment>
					#include <premultiplied_alpha_fragment>

				}
			`,clipping:!0}),this.isLineMaterial=!0,this.onBeforeCompile=function(){this.transparent?this.defines.USE_LINE_COLOR_ALPHA=`1`:delete this.defines.USE_LINE_COLOR_ALPHA},Object.defineProperties(this,{color:{enumerable:!0,get:function(){return this.uniforms.diffuse.value},set:function(e){this.uniforms.diffuse.value=e}},worldUnits:{enumerable:!0,get:function(){return`WORLD_UNITS`in this.defines},set:function(e){e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}},linewidth:{enumerable:!0,get:function(){return this.uniforms.linewidth.value},set:function(e){this.uniforms.linewidth.value=e}},dashed:{enumerable:!0,get:function(){return`USE_DASH`in this.defines},set(e){!!e!=`USE_DASH`in this.defines&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}},dashScale:{enumerable:!0,get:function(){return this.uniforms.dashScale.value},set:function(e){this.uniforms.dashScale.value=e}},dashSize:{enumerable:!0,get:function(){return this.uniforms.dashSize.value},set:function(e){this.uniforms.dashSize.value=e}},dashOffset:{enumerable:!0,get:function(){return this.uniforms.dashOffset.value},set:function(e){this.uniforms.dashOffset.value=e}},gapSize:{enumerable:!0,get:function(){return this.uniforms.gapSize.value},set:function(e){this.uniforms.gapSize.value=e}},opacity:{enumerable:!0,get:function(){return this.uniforms.opacity.value},set:function(e){this.uniforms.opacity.value=e}},resolution:{enumerable:!0,get:function(){return this.uniforms.resolution.value},set:function(e){this.uniforms.resolution.value.copy(e)}},alphaToCoverage:{enumerable:!0,get:function(){return`USE_ALPHA_TO_COVERAGE`in this.defines},set:function(e){!!e!=`USE_ALPHA_TO_COVERAGE`in this.defines&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE=``,this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1)}}}),this.setValues(e)}},A=new g,j=new t,M=new t,N=new g,P=new g,F=new g,I=new t,L=new oe,R=new se,rt=new t,z=new b,B=new c,V=new g,H,U;function it(e,t,n){return V.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),V.multiplyScalar(1/V.w),V.x=U/n.width,V.y=U/n.height,V.applyMatrix4(e.projectionMatrixInverse),V.multiplyScalar(1/V.w),Math.abs(Math.max(V.x,V.y))}function at(e,n){let r=e.matrixWorld,i=e.geometry,a=i.attributes.instanceStart,o=i.attributes.instanceEnd,s=Math.min(i.instanceCount,a.count);for(let i=0,c=s;i<c;i++){R.start.fromBufferAttribute(a,i),R.end.fromBufferAttribute(o,i),R.applyMatrix4(r);let s=new t,c=new t;H.distanceSqToSegment(R.start,R.end,c,s),c.distanceTo(s)<U*.5&&n.push({point:c,pointOnLine:s,distance:H.origin.distanceTo(c),object:e,face:null,faceIndex:i,uv:null,[w]:null})}}function ot(n,r,i){let a=r.projectionMatrix,o=n.material.resolution,s=n.matrixWorld,c=n.geometry,l=c.attributes.instanceStart,u=c.attributes.instanceEnd,d=Math.min(c.instanceCount,l.count),f=-r.near;H.at(1,F),F.w=1,F.applyMatrix4(r.matrixWorldInverse),F.applyMatrix4(a),F.multiplyScalar(1/F.w),F.x*=o.x/2,F.y*=o.y/2,F.z=0,I.copy(F),L.multiplyMatrices(r.matrixWorldInverse,s);for(let r=0,c=d;r<c;r++){if(N.fromBufferAttribute(l,r),P.fromBufferAttribute(u,r),N.w=1,P.w=1,N.applyMatrix4(L),P.applyMatrix4(L),N.z>f&&P.z>f)continue;if(N.z>f){let e=N.z-P.z,t=(N.z-f)/e;N.lerp(P,t)}else if(P.z>f){let e=P.z-N.z,t=(P.z-f)/e;P.lerp(N,t)}N.applyMatrix4(a),P.applyMatrix4(a),N.multiplyScalar(1/N.w),P.multiplyScalar(1/P.w),N.x*=o.x/2,N.y*=o.y/2,P.x*=o.x/2,P.y*=o.y/2,R.start.copy(N),R.start.z=0,R.end.copy(P),R.end.z=0;let c=R.closestPointToPointParameter(I,!0);R.at(c,rt);let d=e.lerp(N.z,P.z,c),p=d>=-1&&d<=1,m=I.distanceTo(rt)<U*.5;if(p&&m){R.start.fromBufferAttribute(l,r),R.end.fromBufferAttribute(u,r),R.start.applyMatrix4(s),R.end.applyMatrix4(s);let e=new t,a=new t;H.distanceSqToSegment(R.start,R.end,a,e),i.push({point:a,pointOnLine:e,distance:H.origin.distanceTo(a),object:n,face:null,faceIndex:r,uv:null,[w]:null})}}}var st=class extends l{constructor(e=new D,t=new k({color:Math.random()*0xffffff})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,r=e.attributes.instanceEnd,i=new Float32Array(2*t.count);for(let e=0,n=0,a=t.count;e<a;e++,n+=2)j.fromBufferAttribute(t,e),M.fromBufferAttribute(r,e),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+j.distanceTo(M);let a=new n(i,2,1);return e.setAttribute(`instanceDistanceStart`,new u(a,1,0)),e.setAttribute(`instanceDistanceEnd`,new u(a,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`);let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;H=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material,c,l;U=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),B.copy(o.boundingSphere).applyMatrix4(a),c=n?U*.5:it(r,Math.max(r.near,B.distanceToPoint(H.origin)),s.resolution),B.radius+=c,H.intersectsSphere(B)!==!1&&(o.boundingBox===null&&o.computeBoundingBox(),z.copy(o.boundingBox).applyMatrix4(a),l=n?U*.5:it(r,Math.max(r.near,z.distanceToPoint(H.origin)),s.resolution),z.expandByScalar(l),H.intersectsBox(z)!==!1&&(n?at(this,t):ot(this,r,t)))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(A),this.material.uniforms.resolution.value.set(A.z,A.w))}},ct=class extends st{constructor(e=new O,t=new k({color:Math.random()*0xffffff})){super(e,t),this.isLine2=!0,this.type=`Line2`}},W=a(h()),G=a(h(),1),K=W.forwardRef(function({points:e,color:n=0xffffff,vertexColors:r,linewidth:i,lineWidth:a,segments:o,dashed:s,...c},l){var u;let d=le(e=>e.size),f=W.useMemo(()=>o?new st:new ct,[o]),[m]=W.useState(()=>new k),h=(r==null||(u=r[0])==null?void 0:u.length)===4?4:3,_=W.useMemo(()=>{let i=o?new D:new O,a=e.map(e=>{let n=Array.isArray(e);return e instanceof t||e instanceof g?[e.x,e.y,e.z]:e instanceof S?[e.x,e.y,0]:n&&e.length===3?[e[0],e[1],e[2]]:n&&e.length===2?[e[0],e[1],0]:e});if(i.setPositions(a.flat()),r){n=0xffffff;let e=r.map(e=>e instanceof p?e.toArray():e);i.setColors(e.flat(),h)}return i},[e,o,r,h]);return W.useLayoutEffect(()=>{f.computeLineDistances()},[e,f]),W.useLayoutEffect(()=>{s?m.defines.USE_DASH=``:delete m.defines.USE_DASH,m.needsUpdate=!0},[s,m]),W.useEffect(()=>()=>{_.dispose(),m.dispose()},[_]),W.createElement(`primitive`,re({object:f,ref:l},c),W.createElement(`primitive`,{object:_,attach:`geometry`}),W.createElement(`primitive`,re({object:m,attach:`material`,color:n,vertexColors:!!r,resolution:[d.width,d.height],linewidth:i??a??1,dashed:s,transparent:h===4},c)))}),lt=85.05112878;function ut(e,t,n){let r=2**n,i=Math.max(-85.05112878,Math.min(lt,e))*Math.PI/180;return{x:((t+180)/360*r+r)%r,y:Math.min(r-1e-8,Math.max(0,(1-Math.asinh(Math.tan(i))/Math.PI)/2*r))}}var q=ie(),J=3,Y=256,X=44;async function dt(e,t){let n=new AbortController,r=()=>n.abort();t.aborted?r():t.addEventListener(`abort`,r,{once:!0});let i=setTimeout(r,8e3);try{let r=await fetch(e,{signal:n.signal});if(!r.ok)throw Error(`Map imagery unavailable`);let i=await createImageBitmap(await r.blob());if(t.aborted)throw i.close(),Error(`Cancelled`);return i}finally{clearTimeout(i),t.removeEventListener(`abort`,r)}}function en({weatherData:e,mapCenter:t,mapZoom:n=12,basemap:r=`streets`,onSatelliteStatusChange:a}){let[o,s]=G.useState(null),c=t?.lat??e.latitude,l=t?.lon??e.longitude,u=r===`satellite`?Math.min(n,8):n,d=ut(c,l,u),f=Math.floor(d.x),p=Math.floor(d.y),m=G.useMemo(()=>Array.from({length:9},(e,t)=>({x:function(e,t){let n=2**t;return(e%n+n)%n}(f+t%J-1,u),y:function(e,t){return Math.min(2**t-1,Math.max(0,e))}(p+Math.floor(t/J)-1,u)})),[f,p,u]);G.useEffect(()=>{let e=new AbortController,t=e.signal,n=null;s(null);async function o(e){let n=await Promise.allSettled(m.map(({x:n,y:r})=>dt(e(n,r),t))),r=document.createElement(`canvas`);r.width=J*Y,r.height=J*Y;let a=r.getContext(`2d`);try{if(t.aborted||!a||n[4].status!==`fulfilled`)return null;a.fillStyle=`#0b1726`,a.fillRect(0,0,r.width,r.height),n.forEach((e,t)=>{e.status===`fulfilled`&&a.drawImage(e.value,t%J*Y,Math.floor(t/J)*Y,Y,Y)});let e=new x(r);return e.colorSpace=i,e}finally{n.forEach(e=>{e.status===`fulfilled`&&e.value.close()})}}let c=e=>{t.aborted?e?.dispose():(n?.dispose(),n=e,s(e))};return async function(){if(r===`satellite`){a?.({loading:!0,date:null,failed:!1});for(let e=1;e<=3;e++){let n=new Date;n.setUTCDate(n.getUTCDate()-e);let r=n.toISOString().slice(0,10),i=await o((e,t)=>`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${r}/GoogleMapsCompatible_Level9/${u}/${t}/${e}.jpg`);if(t.aborted){i?.dispose();return}if(i){c(i),a?.({loading:!1,date:r,failed:!1});return}}if(t.aborted)return;a?.({loading:!1,date:null,failed:!0})}else a?.({loading:!1,date:null,failed:!1});c(await o((e,t)=>`https://tile.openstreetmap.org/${u}/${e}/${t}.png`))}().catch(()=>{t.aborted||(c(null),a?.({loading:!1,date:null,failed:r===`satellite`}))}),()=>{e.abort(),n?.dispose()}},[r,m,u,a]);let h=(d.x-f-.5)*X/J,g=(d.y-p-.5)*X/J;return q.jsxs(`group`,{children:[q.jsxs(`mesh`,{rotation:[-Math.PI/2,0,0],position:[0,-.02,0],children:[q.jsx(`planeGeometry`,{args:[X,X]}),q.jsx(`meshBasicMaterial`,{map:o,color:o?`#ffffff`:`#0b1726`,toneMapped:!1})]}),q.jsxs(`mesh`,{position:[h,.36,g],children:[q.jsx(`sphereGeometry`,{args:[.32,16,16]}),q.jsx(`meshBasicMaterial`,{color:`#00e5ff`})]}),q.jsx(`gridHelper`,{args:[X,12,`#1b82ad`,`#173445`],position:[0,.025,0]})]})}function Z({children:e,position:t,fontSize:n=.55,color:r=`#b9e6ff`,anchorX:a=`center`,anchorY:o=`middle`}){let[s,c]=G.useState(null);return G.useEffect(()=>{let t=document.createElement(`canvas`),n=t.getContext(`2d`);if(!n)return;let a=`bold 64px sans-serif`;n.font=a,t.width=Math.ceil(n.measureText(e).width+16),t.height=88,n.font=a,n.fillStyle=r,n.textBaseline=`middle`,n.fillText(e,8,44);let o=new x(t);return o.colorSpace=i,c({texture:o,ratio:t.width/t.height}),()=>o.dispose()},[e,r]),s?q.jsx(`sprite`,{position:t,center:[a===`left`?0:a===`right`?1:.5,o===`bottom`?0:o===`top`?1:.5],scale:[n*s.ratio,n,1],children:q.jsx(`spriteMaterial`,{map:s.texture,transparent:!0,depthWrite:!1,toneMapped:!1})}):null}var tn=400,nn=44;function rn(e,t){let n=tt[t].stops;if(e<=n[0].value)return new p(n[0].color);for(let t=1;t<n.length;t++)if(e<=n[t].value){let r=n[t-1],i=n[t];return new p(r.color).lerp(new p(i.color),(e-r.value)/(i.value-r.value))}return new p(n.at(-1).color)}function an({weatherData:e,variable:n=`temperature`}){let r=G.useMemo(()=>e.atmosphere.map(r=>{let i=Math.max(.3,(r.altitudeMeters-(e.modelElevationMeters??0))/tn),a=ue(r,n,e.current),o=rn(a,n),s=r.windDirectionDeg*Math.PI/180,c=Math.min(r.windSpeedKmh/15,8),l=new t(0,i,0),u=new t(-Math.sin(s)*c,i,Math.cos(s)*c),f=u.clone().sub(l);return{level:r,y:i,value:a,color:o,start:l,end:u,quaternion:c>0?new d().setFromUnitVectors(new t(0,1,0),f.normalize()):new d,length:c}}),[e,n]);return q.jsx(`group`,{children:r.map(({level:e,y:t,value:r,color:i,start:a,end:o,quaternion:s,length:c},l)=>q.jsxs(`group`,{children:[q.jsxs(`mesh`,{position:[0,t,0],rotation:[-Math.PI/2,0,0],children:[q.jsx(`planeGeometry`,{args:[nn,nn]}),q.jsx(`meshBasicMaterial`,{color:i,transparent:!0,opacity:Math.max(.07,.22-l*.025),side:2,depthWrite:!1})]}),c>0&&q.jsxs(q.Fragment,{children:[q.jsx(K,{points:[a,o],color:`#e0f2fe`,lineWidth:1.5}),q.jsxs(`mesh`,{position:o,quaternion:s,children:[q.jsx(`coneGeometry`,{args:[.25,.7,10]}),q.jsx(`meshBasicMaterial`,{color:`#e0f2fe`})]})]}),q.jsx(Z,{position:[-21,t+.3,-21],fontSize:.55,color:`#b9e6ff`,anchorX:`left`,anchorY:`bottom`,children:`${e.pressureHPa} hPa · ${(e.altitudeMeters/1e3).toFixed(1)} km ASL · ${r.toFixed(1)} ${tt[n].unit}`})]},e.pressureHPa))})}var Q=14,on=9,$=20;function sn({weatherData:e}){let t=G.useRef(null),{cloud_cover:n,wind_direction_10m:r,wind_speed_10m:i}=e.current,a=G.useMemo(()=>Array.from({length:Q},(e,t)=>{let n=t/Q*Math.PI*2,r=6+t*7%9;return{position:[Math.cos(n)*r,t*3%4*.6,Math.sin(n)*r],scale:2.2+t*5%6*.35}}),[]),o=Math.round(n/100*Q),s=.15+Math.min(n/100,1)*.45;return v((e,n)=>{let a=t.current;if(!a)return;let o=r*Math.PI/180,s=Math.min(i/40,1)*n*.6;a.position.x+=-Math.sin(o)*s,a.position.z+=Math.cos(o)*s,a.position.x>$&&(a.position.x=-20),a.position.x<-20&&(a.position.x=$),a.position.z>$&&(a.position.z=-20),a.position.z<-20&&(a.position.z=$)}),n<10?null:q.jsx(`group`,{ref:t,position:[0,on,0],children:a.slice(0,o).map((e,t)=>q.jsxs(`mesh`,{position:e.position,scale:e.scale,children:[q.jsx(`sphereGeometry`,{args:[1,12,10]}),q.jsx(`meshStandardMaterial`,{color:`#dfe6ee`,transparent:!0,opacity:s,roughness:1,depthWrite:!1})]},t))})}var cn=`
  uniform float time;
  uniform float windSpeed;
  uniform float windDirection;
  uniform float fallSpeedBase;
  uniform float pointSize;

  attribute float randomSeed;

  varying float vAlpha;

  void main() {
    float angle = radians(windDirection);
    vec2 windVec = vec2(-sin(angle), cos(angle)) * windSpeed * 0.04;

    vec3 pos = position;
    float speed = fallSpeedBase + randomSeed * 3.0;
    pos.y -= mod(time * speed + randomSeed * 100.0, 20.0);
    pos.x += windVec.x * (20.0 - pos.y) * 0.1;
    pos.z += windVec.y * (20.0 - pos.y) * 0.1;

    pos.x = mod(pos.x + 20.0, 40.0) - 20.0;
    pos.z = mod(pos.z + 20.0, 40.0) - 20.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = pointSize * (30.0 / -mvPosition.z);

    float edgeFade = 1.0 - smoothstep(10.0, 20.0, max(abs(pos.x), abs(pos.z)));
    float heightFade = smoothstep(0.0, 2.0, pos.y);
    vAlpha = edgeFade * heightFade * (0.2 + randomSeed * 0.4);

    gl_Position = projectionMatrix * mvPosition;
  }
`,ln=`
  uniform vec3 color;
  varying float vAlpha;

  void main() {
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if (ll > 0.5) discard;
    float glow = (0.5 - ll) * 2.0;
    gl_FragColor = vec4(color, vAlpha * glow);
  }
`;function un(e){switch(e){case`drizzle`:return{color:`#8fd6ff`,pointSize:.9,fallSpeedBase:3.5};case`freezing-rain`:return{color:`#bfe8ff`,pointSize:1.3,fallSpeedBase:5};default:return{color:`#00ccff`,pointSize:1.35,fallSpeedBase:6}}}function dn({weatherData:e,quality:t}){let n=G.useRef(null),{precipitation:r,wind_direction_10m:i,wind_speed_10m:a,weather_code:o}=e.current,{category:s}=y(o),c=G.useMemo(()=>!de(s)&&!te(s)||r<=.02?0:Math.floor(Math.min(350+r*450,t===`low`?600:t===`balanced`?2e3:4500)),[s,r,t]),[l,u]=G.useMemo(()=>{let e=new Float32Array(Math.max(c,1)*3),t=new Float32Array(Math.max(c,1));for(let n=0;n<c;n++)e[n*3]=(Math.random()-.5)*40,e[n*3+1]=Math.random()*20,e[n*3+2]=(Math.random()-.5)*40,t[n]=Math.random();return[e,t]},[c]),d=un(s),f=G.useMemo(()=>({time:{value:0},windSpeed:{value:a},windDirection:{value:i},fallSpeedBase:{value:d.fallSpeedBase},pointSize:{value:d.pointSize},color:{value:new p(d.color)}}),[a,i,d.fallSpeedBase,d.pointSize,d.color]);return v(e=>{n.current&&(n.current.uniforms.time.value=e.clock.elapsedTime)}),c===0?null:q.jsxs(`points`,{children:[q.jsxs(`bufferGeometry`,{children:[q.jsx(`bufferAttribute`,{attach:`attributes-position`,args:[l,3]}),q.jsx(`bufferAttribute`,{attach:`attributes-randomSeed`,args:[u,1]})]}),q.jsx(`shaderMaterial`,{ref:n,vertexShader:cn,fragmentShader:ln,uniforms:f,transparent:!0,depthWrite:!1,blending:2})]})}var er=`
  uniform float time;
  uniform float windSpeed;
  uniform float windDirection;

  attribute float randomSeed;

  varying float vAlpha;

  void main() {
    float angle = radians(windDirection);
    vec2 windVec = vec2(-sin(angle), cos(angle)) * windSpeed * 0.03;

    vec3 pos = position;
    float fallSpeed = 1.2 + randomSeed * 1.3;
    pos.y -= mod(time * fallSpeed + randomSeed * 100.0, 20.0);

    // Snow sways side to side as it falls, drifting with real wind.
    pos.x += sin(time * 0.6 + randomSeed * 20.0) * 0.6 + windVec.x * (20.0 - pos.y) * 0.08;
    pos.z += cos(time * 0.5 + randomSeed * 20.0) * 0.6 + windVec.y * (20.0 - pos.y) * 0.08;

    pos.x = mod(pos.x + 20.0, 40.0) - 20.0;
    pos.z = mod(pos.z + 20.0, 40.0) - 20.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = 3.2 * (30.0 / -mvPosition.z);

    float edgeFade = 1.0 - smoothstep(10.0, 20.0, max(abs(pos.x), abs(pos.z)));
    float heightFade = smoothstep(0.0, 2.0, pos.y);
    vAlpha = edgeFade * heightFade * (0.5 + randomSeed * 0.5);

    gl_Position = projectionMatrix * mvPosition;
  }
`,tr=`
  varying float vAlpha;

  void main() {
    vec2 xy = gl_PointCoord.xy - vec2(0.5);
    float ll = length(xy);
    if (ll > 0.5) discard;
    float glow = (0.5 - ll) * 2.0;
    gl_FragColor = vec4(1.0, 1.0, 1.0, vAlpha * glow);
  }
`;function nr({weatherData:e,quality:t}){let n=G.useRef(null),{precipitation:r,wind_direction_10m:i,wind_speed_10m:a,weather_code:o}=e.current,{category:s}=y(o),c=G.useMemo(()=>et(s)?Math.floor(Math.min(600+r*500,t===`low`?600:t===`balanced`?2e3:5e3)):0,[s,r,t]),[l,u]=G.useMemo(()=>{let e=new Float32Array(Math.max(c,1)*3),t=new Float32Array(Math.max(c,1));for(let n=0;n<c;n++)e[n*3]=(Math.random()-.5)*40,e[n*3+1]=Math.random()*20,e[n*3+2]=(Math.random()-.5)*40,t[n]=Math.random();return[e,t]},[c]),d=G.useMemo(()=>({time:{value:0},windSpeed:{value:a},windDirection:{value:i}}),[a,i]);return v(e=>{n.current&&(n.current.uniforms.time.value=e.clock.elapsedTime)}),c===0?null:q.jsxs(`points`,{children:[q.jsxs(`bufferGeometry`,{children:[q.jsx(`bufferAttribute`,{attach:`attributes-position`,args:[l,3]}),q.jsx(`bufferAttribute`,{attach:`attributes-randomSeed`,args:[u,1]})]}),q.jsx(`shaderMaterial`,{ref:n,vertexShader:er,fragmentShader:tr,uniforms:d,transparent:!0,depthWrite:!1})]})}function rr({weatherData:e}){let{weather_code:t,relative_humidity_2m:n}=e.current,{category:r}=y(t);if(!ee(r))return null;let i=.012+Math.min(n/100,1)*.028;return q.jsx(`fogExp2`,{attach:`fog`,args:[`#93a5b8`,i]})}function ir({weatherData:e}){let{weather_code:t,is_day:n}=e.current,{category:r}=y(t);if(!ae(r))return null;let i=n===1,a=i?[26,34,-26]:[-26,34,26];return q.jsxs(`group`,{children:[q.jsxs(`mesh`,{position:a,children:[q.jsx(`sphereGeometry`,{args:[2,24,24]}),q.jsx(`meshBasicMaterial`,{color:i?`#fff4d6`:`#cbd5e1`})]}),q.jsx(`pointLight`,{position:a,intensity:i?1.2:.35,color:i?`#fff4d6`:`#93c5fd`,distance:140}),!i&&q.jsx(ce,{radius:80,depth:40,count:2200,factor:2,fade:!0,speed:.5})]})}var ar=`
  uniform float time;
  uniform float windSpeed;
  uniform float windDirection;
  
  attribute vec3 offset;
  attribute float randOffset;
  
  varying vec3 vColor;
  
  void main() {
    // Basic wind vector from data
    float angle = radians(windDirection);
    vec3 baseDir = vec3(-sin(angle), 0.0, cos(angle));
    
    // Add only light turbulence so vectors still read as wind direction
    float noise = sin(offset.x * 0.25 + time * 0.4) * cos(offset.z * 0.25 + time * 0.4) * 0.12;
    vec3 turbulentDir = normalize(baseDir + vec3(noise, 0.05 * sin(time + randOffset), noise));
    
    // Rotate the cone to point in the turbulent direction
    // Default cone points UP (0,1,0). We need to rotate it to turbulentDir
    vec3 up = vec3(0.0, 1.0, 0.0);
    vec3 axis = cross(up, turbulentDir);
    float dotProduct = dot(up, turbulentDir);
    
    vec3 transformed = position;
    
    if (abs(dotProduct) < 0.999) {
      float angleRot = acos(dotProduct);
      axis = normalize(axis);
      
      // Rodrigues' rotation formula
      transformed = position * cos(angleRot) + 
                    cross(axis, position) * sin(angleRot) + 
                    axis * dot(axis, position) * (1.0 - cos(angleRot));
    }
    
    // Scale by wind speed
    transformed *= (0.45 + windSpeed * 0.025);
    
    // Animate position slightly to look like flow
    vec3 finalPos = offset;
    finalPos.y += sin(time * 0.8 + randOffset) * 0.18;
    
    // Determine color based on height and speed
    float heightMix = smoothstep(0.0, 15.0, finalPos.y);
    vec3 colorLow = vec3(0.0, 0.5, 1.0); // Blue
    vec3 colorHigh = vec3(1.0, 0.0, 0.2); // Red
    
    vColor = mix(colorLow, colorHigh, clamp(heightMix + (windSpeed / 50.0), 0.0, 1.0));
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos + transformed, 1.0);
  }
`,or=`
  varying vec3 vColor;
  void main() {
    // Add some rim lighting to the cone
    gl_FragColor = vec4(vColor * 0.9, 0.42);
  }
`;function sr({weatherData:e}){let t=G.useRef(null),[n,r]=G.useMemo(()=>{let e=new Float32Array(486),t=new Float32Array(162),n=0;for(let r=0;r<9;r++)for(let i=0;i<9;i++)for(let a=0;a<2;a++)e[n*3]=(r/8-.5)*28,e[n*3+1]=1.3+a*3,e[n*3+2]=(i/8-.5)*28,t[n]=n*37%100,n++;return[e,t]},[162]);return v(e=>{t.current&&(t.current.uniforms.time.value=e.clock.elapsedTime)}),q.jsxs(`instancedMesh`,{args:[void 0,void 0,162],children:[q.jsxs(`coneGeometry`,{args:[.12,.85,8],children:[q.jsx(`instancedBufferAttribute`,{attach:`attributes-offset`,args:[n,3]}),q.jsx(`instancedBufferAttribute`,{attach:`attributes-randOffset`,args:[r,1]})]}),q.jsx(`shaderMaterial`,{ref:t,vertexShader:ar,fragmentShader:or,uniforms:{time:{value:0},windSpeed:{value:e.current.wind_speed_10m},windDirection:{value:e.current.wind_direction_10m}},transparent:!0,depthWrite:!1,blending:1})]})}var cr=`
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  uniform float time;
  uniform float intensity;

  // Simple 3D noise function for vertex displacement
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  
  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 = v - i + dot(i, C.xxx) ;
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
    i = mod(i, 289.0 ); 
    vec4 p = permute( permute( permute( 
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                  dot(p2,x2), dot(p3,x3) ) );
  }

  void main() {
    vUv = uv;
    vNormal = normal;
    
    // Animate turbulence
    float noise = snoise(position * 0.5 + time * 0.5) * intensity;
    
    // Taper bottom, wider at top (like anvil cloud)
    float heightTaper = smoothstep(-5.0, 5.0, position.y);
    float displacementAmount = noise * (1.0 + heightTaper * 2.0);
    
    vec3 displaced = position + normal * displacementAmount;
    vPosition = displaced;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`,lr=`
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  uniform float time;
  uniform float intensity;
  uniform vec3 colorCenter;
  uniform vec3 colorEdge;

  void main() {
    // Edge detection for rim lighting
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float rim = 1.0 - max(dot(viewDir, normalize(vNormal)), 0.0);
    rim = smoothstep(0.4, 1.0, rim);
    
    // Internal lightning effect
    float flash = step(0.98, fract(sin(time * 10.0 + vPosition.y) * 43758.5453)) * intensity;
    
    // Core cloud color
    float heightMix = smoothstep(-5.0, 5.0, vPosition.y);
    vec3 baseColor = mix(colorCenter, colorEdge, heightMix);
    
    // Add rim lighting and flash
    vec3 finalColor = baseColor + (vec3(1.0, 1.0, 1.0) * rim * 0.5) + (vec3(0.8, 0.9, 1.0) * flash);
    
    // Transparency based on rim and height (softer edges)
    float alpha = (0.3 + rim * 0.7) * (0.8 + intensity * 0.2);
    
    // Fade out at extreme top/bottom
    alpha *= smoothstep(-6.0, -4.0, vPosition.y) * (1.0 - smoothstep(4.0, 6.0, vPosition.y));
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;function ur({weatherData:e}){let t=G.useRef(null),n=G.useRef(null);v(e=>{t.current&&(t.current.uniforms.time.value=e.clock.elapsedTime),n.current&&(n.current.rotation.y=e.clock.elapsedTime*.1)});let{category:r}=y(e.current.weather_code);if(!te(r))return null;let i=Math.max(.4,Math.min(e.current.precipitation/5,1.5)),a=new p(e.current.precipitation>2?`#161622`:`#2c313d`),o=new p(`#4a5568`);return q.jsx(`group`,{position:[0,8,0],children:q.jsxs(`mesh`,{ref:n,children:[q.jsx(`cylinderGeometry`,{args:[6,2,10,64,32,!0]}),q.jsx(`shaderMaterial`,{ref:t,vertexShader:cr,fragmentShader:lr,uniforms:{time:{value:0},intensity:{value:i},colorCenter:{value:a},colorEdge:{value:o}},transparent:!0,side:2,depthWrite:!1,blending:1})]})})}function dr(){let e=new p(`#00e5ff`),n=[[-22,0,-22],[22,0,-22],[22,0,-22],[22,0,22],[22,0,22],[-22,0,22],[-22,0,22],[-22,0,-22],[-22,25,-22],[22,25,-22],[22,25,-22],[22,25,22],[22,25,22],[-22,25,22],[-22,25,22],[-22,25,-22],[-22,0,-22],[-22,25,-22],[22,0,-22],[22,25,-22],[22,0,22],[22,25,22],[-22,0,22],[-22,25,22]].map(e=>new t(...e)),r=[];for(let e=0;e<=25;e+=5)r.push([new t(-22,e,-22),new t(-21.25,e,-22)]),r.push([new t(22,e,22),new t(21.25,e,22)]);return q.jsxs(`group`,{children:[q.jsx(K,{points:n,color:e,segments:!0,lineWidth:1,transparent:!0,opacity:.18}),r.map((t,n)=>q.jsx(K,{points:t,color:e,lineWidth:1,transparent:!0,opacity:.28},n)),q.jsx(Z,{position:[-23,25,-22],fontSize:.55,color:`#00e5ff`,anchorX:`right`,anchorY:`middle`,children:`ALTITUDE (+Y)`}),q.jsx(Z,{position:[23,0,22],fontSize:.55,color:`#00e5ff`,anchorX:`left`,anchorY:`middle`,children:`+X / +Z`}),q.jsx(Z,{position:[-22,25.5,-22],fontSize:.55,color:`#00e5ff`,anchorX:`center`,anchorY:`bottom`,children:`ATMOS MODEL`})]})}var ei=G.lazy(()=>nt(()=>import(`./PhysicsLayers-B0rLzoHT.js`).then(e=>e.t),__vite__mapDeps([0,1,2]),import.meta.url));function ti(e){let{weatherData:t,quality:n,reducedMotion:r,recenter:i,mapCenter:a,mapZoom:o,basemap:s,showAtmosphere:c,showPhysics:l,atmosphereVariable:u,onSatelliteStatusChange:d}=e,f=le(e=>e.camera);return G.useEffect(()=>{f.position.set(34,34,50),f.lookAt(0,8,0),f.updateProjectionMatrix()},[f,i,a?.lat,a?.lon]),q.jsxs(q.Fragment,{children:[q.jsx(`ambientLight`,{intensity:.85}),q.jsx(`directionalLight`,{position:[20,50,30],intensity:1.8}),q.jsx(rr,{weatherData:t}),q.jsxs(`group`,{children:[q.jsx(en,{weatherData:t,mapCenter:a,mapZoom:o,basemap:s,onSatelliteStatusChange:d}),c&&q.jsxs(q.Fragment,{children:[q.jsx(an,{weatherData:t,variable:u}),q.jsx(dr,{})]}),q.jsx(ir,{weatherData:t}),(!r||n!==`low`)&&q.jsx(sn,{weatherData:t}),!r&&q.jsxs(q.Fragment,{children:[q.jsx(dn,{weatherData:t,quality:n}),q.jsx(nr,{weatherData:t,quality:n}),n!==`low`&&q.jsx(sr,{weatherData:t}),n!==`low`&&q.jsx(ur,{weatherData:t}),l&&q.jsx(G.Suspense,{fallback:null,children:q.jsx(ei,{weatherData:t})})]})]}),q.jsx(ne,{makeDefault:!0,target:[0,8,0],minDistance:18,maxDistance:150,enableDamping:!r})]})}export{ti as default};