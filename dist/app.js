const branches = {
  logam: {name:'Cabang Logam',gofood:'https://gofood.link/a/yjGuFFN',shopee:'21266276'},
  talaga: {name:'Cabang Talaga Bodas',gofood:'https://gofood.link/a/MuArrR7',shopee:'21701170'}
};
const tabs = [...document.querySelectorAll('[data-branch]')];
function selectBranch(tab){
  const branch = branches[tab.dataset.branch];
  tabs.forEach(item=>{item.setAttribute('aria-selected',String(item===tab));item.tabIndex=item===tab?0:-1;});
  document.querySelector('#branch-name').textContent=branch.name;
  document.querySelector('#branch-panel').setAttribute('aria-labelledby',tab.id);
  document.querySelector('#gofood').href=branch.gofood;
  document.querySelector('#shopeefood').href='https://shopee.co.id/universal-link/now-food/shop/'+branch.shopee+'?deep_and_deferred=1&shareChannel=whatsapp';
}
tabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>selectBranch(tab));
 tab.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
  selectBranch(tabs[next]);tabs[next].focus();
 });
});
document.querySelector('#year').textContent=new Date().getFullYear();
