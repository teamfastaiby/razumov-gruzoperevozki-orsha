(function(){
  "use strict";
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

  /* появление блоков */
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  },{threshold:.12,rootMargin:"0px 0px -8% 0px"});
  $$(".r").forEach(function(el){ io.observe(el); });

  /* прогресс прокрутки */
  var pb=$(".pbar");
  function prog(){ var h=document.documentElement; var max=h.scrollHeight-innerHeight; if(pb) pb.style.width=(max>0?(h.scrollTop/max*100):0)+"%"; }

  /* параллакс фото */
  var par=$$("[data-par]");
  function parallax(){
    if(reduce) return;
    var vh=innerHeight;
    par.forEach(function(img){
      var r=img.getBoundingClientRect();
      if(r.bottom<-200||r.top>vh+200) return;
      var k=parseFloat(img.dataset.par||"0.08");
      var off=(r.top+r.height/2-vh/2)*k;
      img.style.transform="translate3d(0,"+off.toFixed(1)+"px,0)";
    });
  }
  var tick=false;
  function onScroll(){ if(tick) return; tick=true; requestAnimationFrame(function(){ prog(); parallax(); tick=false; }); }
  addEventListener("scroll",onScroll,{passive:true}); addEventListener("resize",onScroll); prog(); parallax();

  /* мобильное меню */
  var b=$(".burger"), nav=$(".nav");
  if(b&&nav) b.addEventListener("click",function(){ nav.classList.toggle("open"); });

  /* шкала тоннажа */
  var rg=$("#tons"), dot=$("#tonsdot"), out=$("#tonsout");
  if(rg){
    var steps=[[0,"10 кг","документы и коробки"],[1,"100 кг","бытовая техника"],[2,"500 кг","мебель из квартиры"],[3,"1 тонна","переезд офиса"],[4,"3 тонны","паллеты со стройматериалами"],[5,"5 тонн","сборный груз"],[6,"10 тонн","полная загрузка фуры"]];
    function upd(){
      var v=+rg.value, s=steps[v];
      dot.style.left=(v/(steps.length-1)*100)+"%";
      if(out) out.innerHTML="<span>"+s[1]+"</span> — "+s[2];
    }
    rg.addEventListener("input",upd); upd();
  }

  /* счётчики */
  var cnt=$$("[data-count]");
  if(cnt.length){
    var io2=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        var el=e.target, to=parseFloat(el.dataset.count), dur=1100, t0=performance.now();
        (function step(t){
          var p=Math.min(1,(t-t0)/dur), v=to*(1-Math.pow(1-p,3));
          el.textContent=(to%1?v.toFixed(1):Math.round(v));
          if(p<1) requestAnimationFrame(step);
        })(t0);
        io2.unobserve(el);
      });
    },{threshold:.6});
    cnt.forEach(function(el){ io2.observe(el); });
  }

  /* форма в WhatsApp */
  var f=$("#lead");
  if(f) f.addEventListener("submit",function(e){
    e.preventDefault();
    var d=new FormData(f), L=[];
    d.forEach(function(v,k){ if(String(v).trim()) L.push(k+": "+v); });
    var txt="Здравствуйте! Заявка с сайта.%0A"+encodeURIComponent(L.join("\n"));
    location.href=(f.dataset.wa||"https://wa.me/375295010559")+"?text="+txt;
  });

  /* переход между страницами */
  if(!reduce) $$("a[href$='.html']").forEach(function(a){
    a.addEventListener("click",function(e){
      if(a.target==="_blank"||e.metaKey||e.ctrlKey) return;
      var u=a.getAttribute("href"); if(!u) return;
      e.preventDefault();
      document.body.style.transition="opacity .32s ease"; document.body.style.opacity="0";
      setTimeout(function(){ location.href=u; },300);
    });
  });
  addEventListener("pageshow",function(){ document.body.style.opacity="1"; });
})();
