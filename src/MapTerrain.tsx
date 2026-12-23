import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { WeatherData } from './api';
import { fractionalTile, wrapTileX, clampTileY } from './tileMath';

export type BasemapMode = 'streets' | 'satellite';
interface MapTerrainProps {
  weatherData:WeatherData; mapCenter?:{lat:number;lon:number}|null; mapZoom?:number; basemap?:BasemapMode;
  onSatelliteStatusChange?:(s:{loading:boolean;date:string|null;failed:boolean})=>void;
}
const GRID=3, SIZE=256, PLANE=44;
async function loadImage(url:string, parent:AbortSignal):Promise<ImageBitmap> {
  const controller=new AbortController();
  const stop=()=>controller.abort();
  if(parent.aborted)stop();else parent.addEventListener('abort',stop,{once:true});
  const timeout=setTimeout(stop,8000);
  try {
    const response=await fetch(url,{signal:controller.signal});
    if(!response.ok)throw new Error('Map imagery unavailable');
    const bitmap=await createImageBitmap(await response.blob());
    if(parent.aborted){bitmap.close();throw new Error('Cancelled');}
    return bitmap;
  } finally {clearTimeout(timeout);parent.removeEventListener('abort',stop);}
}
export default function MapTerrain({weatherData,mapCenter,mapZoom=12,basemap='streets',onSatelliteStatusChange}:MapTerrainProps) {
  const [texture,setTexture]=useState<THREE.CanvasTexture|null>(null);
  const lat=mapCenter?.lat??weatherData.latitude,lon=mapCenter?.lon??weatherData.longitude;
  const zoom=basemap==='satellite'?Math.min(mapZoom,8):mapZoom;
  const fractional=fractionalTile(lat,lon,zoom),cx=Math.floor(fractional.x),cy=Math.floor(fractional.y);
  const grid=useMemo(()=>Array.from({length:GRID*GRID},(_,i)=>({
    x:wrapTileX(cx+i%GRID-1,zoom),y:clampTileY(cy+Math.floor(i/GRID)-1,zoom),
  })),[cx,cy,zoom]);
  useEffect(()=>{
    const controller=new AbortController(),signal=controller.signal;
    let activeTexture:THREE.CanvasTexture|null=null;
    setTexture(null);
    async function composite(urlFor:(x:number,y:number)=>string) {
      const images=await Promise.allSettled(grid.map(({x,y})=>loadImage(urlFor(x,y),signal)));
      const canvas=document.createElement('canvas');canvas.width=GRID*SIZE;canvas.height=GRID*SIZE;
      const ctx=canvas.getContext('2d');
      try {
        if(signal.aborted||!ctx||images[4].status!=='fulfilled')return null;
        ctx.fillStyle='#0b1726';ctx.fillRect(0,0,canvas.width,canvas.height);
        images.forEach((item,i)=>{if(item.status==='fulfilled')ctx.drawImage(item.value,i%GRID*SIZE,Math.floor(i/GRID)*SIZE,SIZE,SIZE);});
        const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
        return tex;
      } finally {images.forEach(item=>{if(item.status==='fulfilled')item.value.close();});}
    }
    const install=(tex:THREE.CanvasTexture|null)=>{if(signal.aborted){tex?.dispose();return;}activeTexture?.dispose();activeTexture=tex;setTexture(tex);};
    async function load(){
      if(basemap==='satellite'){
        onSatelliteStatusChange?.({loading:true,date:null,failed:false});
        // Try at most three recent dates; a missing central tile triggers the next date.
        for(let i=1;i<=3;i++){
          const date=new Date();date.setUTCDate(date.getUTCDate()-i);
          const stamp=date.toISOString().slice(0,10);
          const tex=await composite((x,y)=>`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/${stamp}/GoogleMapsCompatible_Level9/${zoom}/${y}/${x}.jpg`);
          if(signal.aborted){tex?.dispose();return;}
          if(tex){install(tex);onSatelliteStatusChange?.({loading:false,date:stamp,failed:false});return;}
        }
        if(signal.aborted)return;
        onSatelliteStatusChange?.({loading:false,date:null,failed:true});
      } else onSatelliteStatusChange?.({loading:false,date:null,failed:false});
      install(await composite((x,y)=>`https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`));
    }
    void load().catch(()=>{if(!signal.aborted){install(null);onSatelliteStatusChange?.({loading:false,date:null,failed:basemap==='satellite'});}});
    return ()=>{controller.abort();activeTexture?.dispose();};
  },[basemap,grid,zoom,onSatelliteStatusChange]);
  const markerX=(fractional.x-cx-0.5)*PLANE/GRID,markerZ=(fractional.y-cy-0.5)*PLANE/GRID;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.02,0]}>
      <planeGeometry args={[PLANE,PLANE]}/>
      <meshBasicMaterial map={texture} color={texture?'#ffffff':'#0b1726'} toneMapped={false}/>
    </mesh>
    <mesh position={[markerX,0.36,markerZ]}><sphereGeometry args={[0.32,16,16]}/><meshBasicMaterial color="#00e5ff"/></mesh>
    <gridHelper args={[PLANE,12,'#1b82ad','#173445']} position={[0,0.025,0]}/>
  </group>;
}
