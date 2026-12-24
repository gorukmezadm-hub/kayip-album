/* Kayıp Albüm – yarış bölümü: parkurlar, kademeler ve on üç yarış (düz veri)
   yarış: {ad, pist, tur, kural, saat (0 öğlen .. 3 gece), islak 0..1, kar 0/1, rakip:[[ad,hız oranı],..], bant (rakiplerin oyuncuyu bekleme gücü 0..1), ...}
   kural: 'tur' sıralama · 'sprint' baştan sona tek geçiş · 'zaman' süre bitmeden kapılardan geç · 'eleme' her elemede sonuncu gider · 'duello' tek rakip */
/* ZORLUK AYARI (benzetimle bulundu: v_motor_arac/sim/zorluk.js; pist değişince yeniden çalıştırılır)
   rakip hızı 1 = yarış çizgisinde kusursuz sürüş; pistin biçimi değişse de anlamı aynı kalır
   bant 0..1: rakiplerin oyuncunun temposuna uyma gücü (0: hep kendi hızında); m0 → m1: en hızlı rakibin oyuncunun temposuna oranı, yarış başında ve sonunda · kov: geride kalanın toparlanması
   on, sonL: rakibin beklemeden açabileceği fark (m), yarış başında ve sonunda · ilk: ışıklar sönünce oyuncunun temposu belli olana kadarki (ilk 4 sn) rakip hızı
   zk: zamana karşıda toplam süre / kusursuz süre · k2,k3: 2 ve 3 yıldız için artması gereken sürenin toplama oranı · elk: iki eleme arası / kusursuz tur süresi
   KOLAY: kazanılamayan her deneme için rakip yavaşlaması (yav), süre artışı (sure), en çok kaç deneme sayılır (enK) */
export const KOLAY={yav:.035,sure:.06,enK:5};
/* oyuncu düzeyi: ideal tura göre hız (acemi, orta, iyi); on/m0/m1 üçlü yazılırsa rakibin temposu bu üç düzeye ayrı ayrı uyar (ara değerler kesintisiz). sv: yarışa özel üç düzey */
export const SEVIYE=[.53,.86,.98];
import {pistYap} from './pist.js';
import {SEHIR} from './pist-sehir.js';
import {ADA} from './pist-ada.js';
import {DAG} from './pist-dag.js';
import {KANYON} from './pist-kanyon.js';
import {CADDE} from './pist-cadde.js';

export const PISTLER={...SEHIR,...ADA,...DAG,...KANYON,...CADDE};
const hazir={};/* aynı pist bir kez hesaplanır */
export const pistAl=id=>hazir[id]??=pistYap({id,...PISTLER[id]});

export const KURAL={tur:{ad:'Tur yarışı',m:'Turları rakiplerinden önce bitir.'},sprint:{ad:'Sprint',m:'Tek geçiş: bitişe ilk varan kazanır.'},zaman:{ad:'Zamana karşı',m:'Kapılardan geç, süre kazan. Süre bitmeden bitişe var.'},eleme:{ad:'Eleme',m:'Her elemede en arkadaki araba yarıştan çıkar. Sona kalma!'},duello:{ad:'Düello',m:'Tek rakip, tek şampiyon.'}};
export const RAKIP={KASIRGA:['7',['#1553c7','#7fe0ff','#0d1430'],'#2f7bff'],'RÜZGÂR':['22',['#0f8a5f','#e8ff5a','#0c2019'],'#23c27f'],KUTUP:['44',['#e9ecf2','#ff7a1a','#20242e'],'#ff8a2b'],YILDIRIM:['88',['#f2c200','#1b1b22','#5a1d86'],'#ffd21f'],'GECE':['13',['#1a1526','#b04bff','#3a0f66'],'#b04bff'],POYRAZ:['31',['#0fa9a6','#f3f7f7','#0a3540'],'#25d8d2']};

export const KADEME=[
  {ad:'Bronz Kupa',zor:'Kolay',c:'#c98a4b',y:[0,1,2,3]},
  {ad:'Gümüş Kupa',zor:'Orta',c:'#c3cbd6',y:[4,5,6,7]},
  {ad:'Altın Kupa',zor:'Zor',c:'#ffc42e',y:[8,9,10,11]},
  {ad:'Büyük Final',zor:'Şampiyonluk',c:'#e3132c',y:[12]}];
export const YARISLAR=[
  {ad:'Meydan Turu',pist:'meydan',tur:2,kural:'tur',saat:.3,rakip:[['KASIRGA',.96],['RÜZGÂR',.91],['KUTUP',.83]],bant:1,m1:[.88,.89,.93]},
  {ad:'Kumsal Kapıları',pist:'kumsal',tur:1,kural:'zaman',saat:.5,zk:2.8,k3:.36,k2:.18,y3:28,y2:14,kapi:7},
  {ad:'Ada Turu',pist:'adaKisa',tur:3,kural:'tur',saat:.4,rakip:[['YILDIRIM',.96],['RÜZGÂR',.9],['KUTUP',.83]],bant:1,m1:[.86,.91,.96],sv:[.7,1,1.04]},
  {ad:'İskele Sprinti',pist:'iskele',tur:1,kural:'sprint',saat:1,rakip:[['KASIRGA',.96],['RÜZGÂR',.88],['KUTUP',.78]],bant:1,m0:1,m1:[.66,.78,.86]},
  {ad:'Kızıl Kanyon',pist:'kanyon',tur:2,kural:'tur',saat:.6,rakip:[['YILDIRIM',.97],['KASIRGA',.93],['RÜZGÂR',.87]],bant:1,m1:[.9,.88,.89],sv:[.7,.98,1.04]},
  {ad:'Sahilde Eleme',pist:'gp',tur:3,kural:'eleme',saat:1.5,rakip:[['KASIRGA',.96],['RÜZGÂR',.88],['KUTUP',.74]],bant:1,ilk:.5,on:[-4,10,10],m0:[.55,.98,.98],m1:[.78,1.12,1],elk:.8},
  {ad:'Dağ İnişi',pist:'dagInis',tur:1,kural:'zaman',saat:.8,zk:1.56,k3:.29,k2:.15,y3:20,y2:10,kapi:9},
  {ad:'Ada Grand Prix',pist:'ada',tur:2,kural:'tur',saat:1.2,rakip:[['YILDIRIM',.98],['KASIRGA',.94],['POYRAZ',.9],['RÜZGÂR',.84]],bant:1,m1:[1.02,1.04,.955],sv:[.64,.88,1]},
  {ad:'Gökdelenler',pist:'gokdelen',tur:2,kural:'tur',saat:3,islak:.9,rakip:[['GECE',.97],['KASIRGA',.91],['RÜZGÂR',.82]],bant:.92,m1:[.92,.972,.94],sv:[.52,.75,.91]},
  {ad:'Kanyonda Eleme',pist:'kanyonTers',tur:4,kural:'eleme',saat:1.4,rakip:[['GECE',.99],['YILDIRIM',.96],['KASIRGA',.92],['POYRAZ',.87],['KUTUP',.8]],bant:.85,ilk:.9,on:[2,12,14],m0:[.7,1,1.05],m1:[.89,1.038,1.012],elk:.6,sv:[.7,.97,1.04]},
  {ad:'Karlı Zirve',pist:'dagCikis',tur:1,kural:'sprint',saat:2,kar:1,rakip:[['KUTUP',.97],['GECE',.92],['YILDIRIM',.84]],bant:.9,m1:[1.08,.872,.857],sv:[.73,.91,.97]},
  {ad:'Yağmurda Ada',pist:'ada',tur:3,kural:'tur',saat:1.8,islak:1,rakip:[['GECE',.98],['YILDIRIM',.93],['KASIRGA',.87],['POYRAZ',.8]],bant:.92,m1:[1,1.05,.95],sv:[.67,.86,.96]},
  {ad:'Büyük Final',pist:'buyuk',tur:2,kural:'duello',saat:3,rakip:[['GECE',.98]],bant:.95,m1:[.97,1.025,.985],sv:[.54,.89,.97]}];
/* mahalle haritasının kendi yarışı: kupalara sayılmaz (mahalle.js) */
export const MAHALLE={ad:'Mahalle Yarışı',pist:'cadde',tur:1,kural:'sprint',saat:.45,rakip:[['KASIRGA',.96],['RÜZGÂR',.9],['KUTUP',.82]],bant:1,m0:1,m1:[.82,.91,.965]};
/* yıldız: birinci 3, ikinci 2, üçüncü 1; zamana karşıda artan süreye göre */
export const yildiz=(y,D)=>y.kural==='zaman'?(D.kaldi?0:D.kalan>(y.y3??8)?3:D.kalan>(y.y2??4)?2:1):y.kural==='duello'?(D.yer===1?3:0):Math.max(0,4-D.yer);
