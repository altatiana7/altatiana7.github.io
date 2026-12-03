/* Боковое меню разделов (#nav) показывается как выпадающий список в верхней полосе.
   Сами кнопки меню остаются (скрыты): выбор в списке нажимает нужную кнопку. */
(function(){
  function init(){
    var nav=document.getElementById("nav"),top=document.querySelector("header.top");
    if(!nav||!top||top.querySelector(".secsel"))return;
    var sel=document.createElement("select");sel.className="secsel";sel.setAttribute("aria-label","Section");
    var first=top.querySelector("a,.btn");
    if(first&&first.nextSibling)top.insertBefore(sel,first.nextSibling);else top.insertBefore(sel,top.firstChild);
    var btns=[];
    function label(b){
      var t=b.querySelector("b"),s=b.querySelector("span");
      var x=(t?t.textContent:b.textContent).trim(),y=s?s.textContent.trim():"";
      return y?x+" · "+y:x;
    }
    function build(){
      btns=[].slice.call(nav.querySelectorAll("button"));
      if(nav.hidden||!btns.length){sel.hidden=true;return;}
      sel.hidden=false;
      var frag=document.createDocumentFragment(),grp=null,cur=-1;
      [].forEach.call(nav.children,function(c){
        if(c.classList&&c.classList.contains("grp")){grp=document.createElement("optgroup");grp.label=c.textContent;frag.appendChild(grp);return;}
        if(c.tagName==="HR"){grp=null;return;}
        if(c.tagName!=="BUTTON")return;
        var i=btns.indexOf(c),o=document.createElement("option");o.value=String(i);o.textContent=(grp?grp.label+" — ":"")+label(c);
        if(c.classList.contains("active"))cur=i;
        (grp||frag).appendChild(o);
      });
      sel.replaceChildren(frag);
      if(cur<0){var o=document.createElement("option");o.value="";o.textContent="Choose a section";o.disabled=true;sel.insertBefore(o,sel.firstChild);sel.value="";}
      else sel.value=String(cur);
    }
    sel.addEventListener("change",function(){var b=btns[+sel.value];if(b)b.click();});
    var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(build,30);})
      .observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"],characterData:true});
    build();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  addEventListener("load",init);
})();
