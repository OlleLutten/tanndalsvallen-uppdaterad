// Web Mercator (EPSG:3857); normalize the coordinates to the tile world.
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export type Point={x:number;y:number};
export function project(lat:number,lon:number):Point{
 const radians=clamp(lat,-85.05112878,85.05112878)*Math.PI/180;
 return {x:(lon+180)/360,y:(1-Math.asinh(Math.tan(radians))/Math.PI)/2};
}
export function fitMap(points:Point[],width:number,height:number){
 const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x));
 const minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
 const usableW=Math.max(100,width-150),usableH=Math.max(100,height-132);
 const z=Math.min(Math.log2(usableW/(256*Math.max(maxX-minX,1e-8))),Math.log2(usableH/(256*Math.max(maxY-minY,1e-8))));
 return {center:{x:(minX+maxX)/2,y:(minY+maxY)/2},zoom:clamp(Math.floor(z),3,14)};
}
export const worldSize=(zoom:number)=>256*2**zoom;
export function visibleTiles(center:Point,zoom:number,width:number,height:number){
 const world=worldSize(zoom),count=2**zoom;
 const left=center.x*world-width/2,top=center.y*world-height/2;
 const result:{id:string;x:number;y:number;left:number;top:number}[]=[];
 for(let y=Math.max(0,Math.floor(top/256));y<=Math.min(count-1,Math.floor((top+height-1)/256));y++)
 for(let x=Math.floor(left/256);x<=Math.floor((left+width-1)/256);x++){
  result.push({id:`${zoom}/${x}/${y}`,x:((x%count)+count)%count,y,left:x*256-left,top:y*256-top});
 }
 return result;
}
