/* Kayıp Albüm – şehir ve sahil parkurları (düz veri: yol noktaları, pist.js okur)
   Caddeler x,z = -180 -108 -36 36 108 180 üzerindedir; kumsal x -199..-232, iskele z=36 (x -196..-318), dönme dolap iskelenin ucunda.
   bar: [[x,z,yön,boy,ok?],..] köşe bariyerlerine ek setler; yön 0: x boyunca, 1: z boyunca uzanır; ok 1/-1: üstünde sağı/solu gösteren ok levhası (yüzü: okB radyan)
   dal: [[s0,s1],..] iki yanına yol çubukları dikilen açık arazi parçaları (kumsal) */
export const SEHIR={
  gp:{ad:'Sahil Grand Prix',dunya:'sehir',KO:[[-180,180],[-180,-108],[-36,-108],[-36,-36],[36,-36],[36,180]],R:17,bas:[-180,86]},
  /* kolay: dört geniş köşe, uzun düzlükler; park, meydan ve sokak arası */
  meydan:{ad:'Meydan Turu',dunya:'sehir',KO:[[-108,108],[-108,-108],[36,-108],[36,108]],R:21,bas:[-108,52]},
  gokdelen:{ad:'Gökdelenler',dunya:'sehir',KO:[[-108,180],[-108,36],[-36,36],[-36,-36],[-108,-36],[-108,-108],[36,-108],[36,-36],[108,-36],[108,108],[36,108],[36,180]],R:17,bas:[-108,130]},
  /* doğudan iskelenin ucuna: tek geçiş; bitişten sonra dönme dolaba kadar 65 m durma payı */
  iskele:{ad:'İskele Sprinti',dunya:'sehir',kapali:0,KO:[[48,180],[180,180],[180,-180],[36,-180],[36,36],[-36,36],[-36,108],[-108,108],[-108,36],[-296,36]],R:18,bas:46,son:66,W:5.4,
    bar:[[46,180,1,17],[-192.6,22.6,0,7],[-192.6,49.4,0,7]]},
  /* kumsal: su kenarından kuzeye şemsiyelerin arasından, iskelenin önünden; kuzeyde dönüp palmiye altından ve bulvardan geri */
  kumsal:{ad:'Kumsal Kapıları',dunya:'sehir',N:[[-222,-150],[-222,-130],[-225.6,-113],[-229.6,-98],[-228.4,-87],[-221,-74],[-213,-60],[-212.6,-48],[-219.5,-37],[-228.6,-26],[-229.4,-12],[-227,1],[-220,12],[-209.5,19.6],[-197.3,23.4],[-190,30],[-188.4,36.5],[-190,43],[-197.3,49.6],[-206.5,57.5],[-210.6,70],[-214.5,86],[-225.5,103],[-229.6,122],[-229.8,146],[-228,164],[-224.4,175.5],[-216.5,181.5],[-208.6,177],[-205,165],[-204.8,150],[-206,127],[-205.4,116.5],[-202,110.4],[-196,108],[-187.4,105.6],[-181,97],[-178.4,80],[-177,58],[-176.4,36],[-178,10],[-180,-20],[-180,-76],[-181,-94],[-187.4,-106],[-197,-108.6],[-204,-115],[-206,-130],[-205.4,-150],[-204.8,-166],[-205.4,-176],[-208.6,-184],[-214,-187.4],[-219.2,-184.6],[-222,-177],[-222.3,-164]],W:4.6,bas:[-222,-146],tut:.84,vm:36,
    yer:{kum:{vm:37,tut:.88},su:{vm:24,tut:.8}},
    bar:[[-182.6,30,1,30],[-166.5,108,1,17],[-180,121.6,0,21.8],[-195.2,121.6,0,2.4],[-166.5,36,1,17],[-166.5,-36,1,17],[-166.5,-108,1,17],[-180,-121.6,0,21.8],[-195.2,-121.6,0,2.4]]},
  /* büyük final: bulvar, kuzey sırtı, stat, doğu yakası, evin önü, liman */
  buyuk:{ad:'Büyük Şehir Turu',dunya:'sehir',KO:[[-180,180],[-180,-180],[108,-180],[108,-108],[180,-108],[180,108],[36,108],[36,180]],R:19,bas:[-180,60]}
};
