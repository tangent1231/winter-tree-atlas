const filters=document.querySelectorAll('[data-filter]');
const cards=document.querySelectorAll('.print');
function selectFilter(key) {
  const known=Array.from(filters).some(button=>button.dataset.filter===key);
  const filter=known?key:'all';
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
  let count=0;
  for(const card of cards){
    card.hidden=filter!=='all' && card.dataset.group!==filter && card.dataset.edition!==filter;
    if(!card.hidden)count++;
  }
  document.querySelector('.collection-count').textContent=count+' 款作品';
}
for(const button of filters)button.addEventListener('click',()=>{
  const key=button.dataset.filter;
  selectFilter(key);
  history.replaceState(null,'',key==='all'?location.pathname+location.search:'#'+encodeURIComponent(key));
});
function readFilter(){selectFilter(decodeURIComponent(location.hash.slice(1)));}
window.addEventListener('hashchange',readFilter);
readFilter();
const sources=document.querySelector('#sources');
document.querySelector('[data-open="sources"]').addEventListener('click',()=>sources.showModal());
sources.querySelector('[data-close]').addEventListener('click',()=>sources.close());
