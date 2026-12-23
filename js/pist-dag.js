/* Kayıp Albüm – dağ yolu (düz veri). Orta (0,3000). Vadideki köyden göl kıyısı boyunca başlar, çam ormanından dört U dönüşüyle batı yamacına tırmanır, karlı geçitte biter.
   Dağ yukarı +x yönündedir: akşam güneşi (−x) yamacı karşıdan aydınlatır. [x, z, yükseklik] */
const Z=3000,
/* U dönüşü: ortası (x,z), yarıçapı r; yon −1: aşağıdan −z ucuna gelip döner, +1: +z ucuna; y0→y1 */
U=(x,z,r,yon,y0,y1)=>[0,.25,.5,.75,1].map(t=>{const a=Math.PI*t;return[x-r*Math.cos(a),z+yon*r*Math.sin(a),y0+(y1-y0)*t]}),
K=[[-222,-236,3],[-214,-180,3.2],[-196,-116,3.8],[-168,-56,5],[-160,8,7.4],[-172,72,10.4],[-158,132,14],[-112,172,18],[-66,154,22],[-50,104,26.2],[-52,56,30.2],[-42,8,34.4],
  ...U(-14,-42,23,-1,38.4,41.6),[6,10,45.6],[12,44,48.6],...U(34,84,23,1,52,55.2),[60,40,58.8],[58,-6,62.6],...U(82,-52,23,-1,66.4,69.4),[106,-4,73],[102,44,76.6],...U(126,84,23,1,80,82.6),[156,36,85.2],[150,-20,87.2],[158,-76,88.8],[190,-122,89.8],[214,-172,90.2],[210,-232,90.2]].map(p=>[p[0],p[1]+Z,p[2]]);
export const DAG={
  dagCikis:{ad:'Karlı Zirve',dunya:'dag',kapali:0,N:K,W:6.5,D:8.6,bas:46,son:66},
  dagInis:{ad:'Dağ İnişi',dunya:'dag',kapali:0,N:K,ters:1,W:6.5,D:8.6,bas:46,son:66}
};
