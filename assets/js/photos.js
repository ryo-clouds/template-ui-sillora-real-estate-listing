/* Sillora demo photos embedded as data URIs for the GitHub edition.
   Originals: Pexels, credits in assets/img/SOURCES.md. The Gumroad
   package ships these as separate JPG files under assets/img/.
   Per-photo data lives in assets/js/photos/*.js, loaded before this file. */
(function(){var P=window.SILLORA_PHOTOS||{};
function swap(v){return P[v]||v;}
if(window.SILLORA){
 (window.SILLORA.properties||[]).forEach(function(p){p.img=swap(p.img);});
 (window.SILLORA.agents||[]).forEach(function(a){a.photo=swap(a.photo);});
 (window.SILLORA.gallery||[]).forEach(function(g){g.src=swap(g.src);});}
document.querySelectorAll('img[src^="assets/img/"]').forEach(function(i){i.src=swap(i.getAttribute('src'));});
})();
