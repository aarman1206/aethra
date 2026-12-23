import { useEffect, useState } from 'react';
import * as THREE from 'three';

/** Camera-facing scientific labels using system fonts, with no network dependency. */
export default function SceneLabel({children,position,fontSize=.55,color='#b9e6ff',anchorX='center',anchorY='middle'}:{
  children:string; position:[number,number,number]; fontSize?:number; color?:string;
  anchorX?:'left'|'center'|'right'; anchorY?:'bottom'|'middle'|'top';
}) {
  const [label,setLabel]=useState<{texture:THREE.CanvasTexture;ratio:number}|null>(null);
  useEffect(()=>{
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const font='bold 64px sans-serif';
    ctx.font=font;
    canvas.width=Math.ceil(ctx.measureText(children).width+16);
    canvas.height=88;
    ctx.font=font;
    ctx.fillStyle=color;
    ctx.textBaseline='middle';
    ctx.fillText(children,8,44);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    setLabel({texture,ratio:canvas.width/canvas.height});
    return ()=>texture.dispose();
  },[children,color]);
  if(!label)return null;
  return <sprite position={position} center={[anchorX==='left'?0:anchorX==='right'?1:.5,anchorY==='bottom'?0:anchorY==='top'?1:.5]} scale={[fontSize*label.ratio,fontSize,1]}>
    <spriteMaterial map={label.texture} transparent depthWrite={false} toneMapped={false}/>
  </sprite>;
}
