export const MAX_MERCATOR_LATITUDE = 85.05112878;
export function wrapTileX(x:number, zoom:number) {
  const n=2**zoom;
  return ((x%n)+n)%n;
}
export function clampTileY(y:number, zoom:number) {
  return Math.min(2**zoom-1,Math.max(0,y));
}
export function fractionalTile(lat:number,lon:number,zoom:number) {
  const n=2**zoom;
  const clamped=Math.max(-MAX_MERCATOR_LATITUDE,Math.min(MAX_MERCATOR_LATITUDE,lat));
  const r=clamped*Math.PI/180;
  return {x:((lon+180)/360*n + n)%n,y:Math.min(n-1e-8,Math.max(0,(1-Math.asinh(Math.tan(r))/Math.PI)/2*n))};
}
export function lon2tile(lon:number,zoom:number) { return Math.floor(fractionalTile(0,lon,zoom).x); }
export function lat2tile(lat:number,zoom:number) { return Math.floor(fractionalTile(lat,0,zoom).y); }
