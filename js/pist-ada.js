/* Kayıp Albüm – ada pistleri (düz veri). Ada denizin ortasındadır: orta (-1150,20); N: [x,z,yükseklik], içinden kıvrılarak geçilir.
   İkisi de batı kıyısındaki uzun düzlükte başlar (kuzeye doğru, solda kumsal). Kısa pist yanardağın çevresini döner;
   uzun pist kuzeyde esler çizip doğudaki tepeye tırmanır (deniz manzarası), firketeyle iner, güneyde yat limanının önünden kıyıya döner */
const X=-1150,Z=20,B=.875,ko=L=>L.map(p=>[p[0]*B+X,(p[1]-Z)*B+Z,p[2]*.94]);// B: çizimin ölçeği
const KISA=[[-184,150,3.4],[-187,70,3.3],[-187,-10,3.3],[-184,-80,3.6],[-158,-134,4.6],[-104,-157,6.2],[-50,-143,8.2],[-8,-104,10.2],[22,-52,11.4],[34,6,10.6],[24,64,8],[-4,112,5.4],[-22,158,3.9],[-62,196,3.3],[-118,204,3.2],[-164,190,3.3]];
const UZUN=[[-184,150,3.4],[-187,70,3.3],[-187,-10,3.3],[-184,-84,3.6],[-160,-140,4.6],[-108,-166,6],[-58,-158,7.4],[-22,-128,8.8],[18,-122,10.2],[56,-148,11.8],[104,-162,13.8],[152,-142,15.8],[184,-96,17.4],[190,-42,17.6],[172,4,15.6],[158,48,12.6],[172,92,9.8],[170,128,8.2],[142,146,7.4],[114,128,7.5],[104,86,8.2],[84,44,8.6],[52,42,8.2],[34,76,6.9],[28,122,5.2],[4,166,3.9],[-42,198,3.3],[-104,206,3.2],[-160,190,3.3]];
export const ADA={
  adaKisa:{ad:'Ada Turu',dunya:'ada',N:ko(KISA),W:7.5,D:11,bas:[X-164,20]},
  ada:{ad:'Ada Grand Prix',dunya:'ada',N:ko(UZUN),W:7,D:10.5,bas:[X-164,20]}
};
