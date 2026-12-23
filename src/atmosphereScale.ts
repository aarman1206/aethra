export type AtmosphereVariable = 'temperature'|'humidity'|'wind'|'clouds'|'precipitation';
export const SCALES: Record<AtmosphereVariable,{title:string;unit:string;stops:{value:number;color:string}[]}> = {
  temperature:{title:'Temperature by altitude',unit:'°C',stops:[{value:-50,color:'#3355ff'},{value:-15,color:'#4da3ff'},{value:5,color:'#7dff9c'},{value:20,color:'#ffcc33'},{value:40,color:'#ff3355'}]},
  humidity:{title:'Relative humidity by altitude',unit:'%',stops:[{value:0,color:'#0b2a3d'},{value:25,color:'#0e5b82'},{value:50,color:'#1ea3d6'},{value:75,color:'#7fd9f7'},{value:100,color:'#e6faff'}]},
  wind:{title:'Wind speed by altitude',unit:'km/h',stops:[{value:0,color:'#22cc55'},{value:30,color:'#a6dc3c'},{value:60,color:'#ffcc33'},{value:90,color:'#ff8833'},{value:120,color:'#ff3333'}]},
  clouds:{title:'Illustrative cloud proxy',unit:'%',stops:[{value:0,color:'#1a1a1a'},{value:25,color:'#4d4d4d'},{value:50,color:'#808080'},{value:75,color:'#b3b3b3'},{value:100,color:'#f2f2f2'}]},
  precipitation:{title:'Surface precipitation (not a vertical profile)',unit:'mm',stops:[{value:0,color:'#0b2a3d'},{value:3,color:'#124d75'},{value:6,color:'#1a7bb0'},{value:9,color:'#3fb8e8'},{value:12,color:'#bff2ff'}]},
};
export function atmosphereValue(level:{temperatureC:number;humidityPercent:number;windSpeedKmh:number}, variable:AtmosphereVariable, current:{cloud_cover:number;precipitation:number}) {
  switch(variable){
    case 'temperature':return level.temperatureC;
    case 'humidity':return level.humidityPercent;
    case 'wind':return level.windSpeedKmh;
    case 'clouds':return Math.max(0,Math.min(100,current.cloud_cover*(.5+.5*level.humidityPercent/100)));
    case 'precipitation':return current.precipitation;
  }
}
