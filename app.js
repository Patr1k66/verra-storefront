const $=s=>document.querySelector(s)
const paths={
 arrow:'M2 12h20m-7-7 7 7-7 7',down:'M5 9l7 7 7-7',menu:'M2 6h20M2 12h20M2 18h20',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5',
 heart:'M12 21 3.6 12.5C-2 6.2 6.5-.8 12 6.1 17.5-.8 26 6.2 20.4 12.5Z',
 bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
 plus:'M4 12h16M12 4v16',close:'M5 5l14 14M19 5 5 19'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
const categories=['Все','Верхняя одежда','Трикотаж','Брюки','Аксессуары']
const products=[
 ['Пуховик Alpine',24900,1,'Жемчужный'],
 ['Джемпер Mocha',8900,2,'Шоколадный'],
 ['Куртка с поясом Slalom',21900,1,'Чёрный'],
 ['Шапка Soft',3900,4,'Овсяный'],
 ['Брюки прямого кроя',10900,3,'Графит'],
 ['Свитер с косами',9900,2,'Молочный'],
 ['Пальто двубортное',29900,1,'Кэмел'],
 ['Очки Glacier',5900,4,'Чёрный']
]
const collections=['Après Ski','Chalet'], sets=[[0,2,7,5],[1,3,4,6]]
const ids=products.map((_,i)=>i), money=n=>n.toLocaleString('ru-RU')+' ₽'
let slide=0, likes=JSON.parse(localStorage.verraLikes||'[]'), cart=JSON.parse(localStorage.verraCart||'[]')
const dialog=$('dialog'), panel=$('#body')
function save(){
 localStorage.verraLikes=JSON.stringify(likes)
 localStorage.verraCart=JSON.stringify(cart)
 const n=cart.reduce((sum,c)=>sum+c.qty,0)
 $('b').hidden=!n
 $('b').textContent=n
 document.querySelectorAll('.like').forEach(el=>{
  const active=likes.includes(+el.dataset.id)
  el.classList.toggle('saved',active)
  el.setAttribute('aria-pressed',active)
 })
}
function pic(i){
 return `<span class="pic" style="--x:${-100*(i%4)}%;--y:${-100*Math.floor(i/4)}%"><img src="1.jpg" alt=""></span>`
}
function cards(list){
 return list.map((i,k)=>`<article style="--delay:${k*45}ms">
 <button class="product" data-a="detail" data-id="${i}">${pic(i)}${products[i][0]}<br><small>${money(products[i][1])}</small></button>
 <button class="like" aria-label="В избранное" data-a="like" data-id="${i}">${icon('heart')}</button></article>`).join('')
}
function catalog(cat=0,collection=-1){
 $('.heading h2').textContent=collection<0?'Новинки':collections[collection]
 $('#filters').innerHTML=categories.map((name,i)=>`<button data-a="filter" data-id="${i}" class="${cat===i&&collection<0?'on':''}">${name}</button>`).join('')
 $('#grid').innerHTML=cards(collection>=0?sets[collection]:ids.filter(i=>!cat||products[i][2]===cat))
 save()
}
function switchSlide(i){
 slide=i
 $('.hero').classList.toggle('second',!!i)
 document.querySelectorAll('.scene').forEach((el,k)=>el.classList.toggle('active',k===i))
 $('#num').textContent='0'+(i+1)
 const copy=$('.copy').cloneNode(true)
 copy.querySelector('h1').textContent=collections[i]
 $('.copy').replaceWith(copy)
}
function openPanel(title,html){
 $('#title').textContent=title
 panel.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 save()
}
function closePanel(){
 if(!dialog.open)return
 dialog.classList.add('closing')
 dialog.onanimationend=e=>{
  if(e.target!==dialog||e.animationName!=='leave')return
  dialog.close()
  dialog.classList.remove('closing')
  dialog.onanimationend=null
 }
}
const btn=(a,t,i=0,c='link')=>`<button class="${c}" data-a="${a}" data-id="${i}">${t}</button>`
const wide=(a,t,i)=>btn(a,t,i,'wide')
function detail(i){
 const [name,price,cat,color]=products[i]
 const sizes=cat===4?['Единый']:['XS','S','M','L','XL']
 openPanel(name,`<div class="detail">${pic(i)}</div><div class="price">${color}<span>${money(price)}</span></div>
 ${guide(i,sizes)}<span id="label">Размер</span><div class="sizes">${sizes.map((s,k)=>btn('size',s,k,sizes.length===1?'selected':'')).join('')}</div>
 ${wide('add','Добавить в корзину',i)}${btn('favorite',likes.includes(i)?'Убрать из избранного':'В избранное',i)}`)
}
const total=()=>money(cart.reduce((sum,c)=>sum+products[c.i][1]*c.qty,0))
function basket(){
 openPanel('Корзина',cart.length?cart.map(({i,size,qty},k)=>`<div class="row">${pic(i)}<div>${products[i][0]}<br><small>${size} · ${money(products[i][1]*qty)}</small><span class="qty">${btn('minus','−',k,'')}${qty}${btn('more','+',k,'')}</span></div>${btn('remove',icon('close'),k,'')}</div>`).join('')+`<div class="price">Итого <span>${total()}</span></div>`+wide('checkout','Оформить заказ')+btn('close','Продолжить покупки'):'<p>Корзина пока пуста.</p>'+wide('all','К новинкам'))
}
function favorites(){
 openPanel('Избранное',likes.length?'<div class="mini">'+cards(likes)+'</div>':'<p>Нажмите на сердце рядом с вещью, чтобы сохранить её здесь.</p>'+wide('all','К новинкам'))
}
dialog.oncancel=e=>{e.preventDefault();closePanel()}
document.addEventListener('click',e=>{
 if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)return closePanel()
 const el=e.target.closest('[data-a]')
 if(!el)return
 const a=el.dataset.a,i=Number(el.dataset.id||0)
 switch(a){
 case 'why':closePanel();document.querySelector('#why').scrollIntoView();break
 case 'close':closePanel();break
 case 'top':window.scrollTo(0,0);break
 case 'next':case 'prev':switchSlide(1-slide);break
 case 'menu':openPanel('Каталог',btn('all','Новинки')+categories.slice(1).map((s,k)=>btn('filter',s,k+1)).join('')+btn('collections','Коллекции')+btn('why','Почему VERRA'));break
 case 'collections':openPanel('Коллекции',collections.map((s,k)=>`<button class="banner" style="background-image:url(${k*2}.jpg)" data-a="collection" data-id="${k}">${s}</button>`).join(''));break
 case 'collection':switchSlide(i)
 case 'shop':case 'all':case 'filter':
  closePanel()
  catalog(a==='filter'?i:0,['shop','collection'].includes(a)?slide:-1)
  $('#catalog').scrollIntoView()
  break
 case 'look':openPanel(collections[slide],'<div class="mini">'+cards(slide?[1,3]:[0,7])+'</div>'+wide('shop','Вся коллекция'));break
 case 'search':
  openPanel('Поиск','<input type="search" aria-label="Поиск по каталогу" placeholder="Название, категория или цвет"><div class="mini"></div>')
  $('input').oninput=()=>{
   const q=$('input').value.trim().toLowerCase().replaceAll('ё','е')
   $('.mini').innerHTML=cards(ids.filter(j=>[...products[j],categories[products[j][2]]].join(' ').toLowerCase().replaceAll('ё','е').includes(q)))||'<p>Ничего не найдено</p>'
   save()
  }
  $('input').focus();$('input').oninput();break
 case 'detail':detail(i);break
 case 'like':case 'favorite':
  likes=likes.includes(i)?likes.filter(j=>j!==i):[...likes,i]
  save()
  if(a==='favorite')el.textContent=likes.includes(i)?'Убрать из избранного':'В избранное'
  if(dialog.open&&$('#title').textContent==='Избранное')favorites()
  break
 case 'likes':favorites();break
 case 'measure':document.querySelectorAll('.sizes button')[i].click();el.closest('details').open=false;document.querySelectorAll('.sizes button')[i].focus();break
 case 'size':$('.selected')?.classList.remove('selected');el.classList.add('selected');$('#label').textContent='Размер';break
 case 'add':{
  const size=$('.selected')?.textContent
  if(!size){$('#label').textContent='Выберите размер';break}
  const item=cart.find(c=>c.i===i&&c.size===size)
  if(item)item.qty++
  else cart.push({i,size,qty:1})
  basket();break
 }
 case 'cart':basket();break
 case 'more':case 'minus':case 'remove':
  cart[i].qty+=a==='more'?1:-1
  if(!cart[i].qty||a==='remove')cart.splice(i,1)
  basket();break
 case 'checkout':openPanel('Оформление',cart.map(c=>`<p>${products[c.i][0]} · ${c.size} × ${c.qty}</p>`).join('')+`<div class="price">Итого ${total()}</div><p>Демонстрационный заказ. Оплата и доставка не подключены.</p>`+wide('done','Подтвердить демозаказ')+btn('cart','Вернуться в корзину'));break
 case 'done':cart=[];openPanel('Демозаказ оформлен','<p>Деньги не списаны. Заказ не отправлен в магазин.</p>'+wide('close','Закрыть'));break
 }
})
let start
$('.hero').ontouchstart=e=>start=e.touches[0].clientX
$('.hero').ontouchend=e=>{if(Math.abs(e.changedTouches[0].clientX-start)>60)switchSlide(1-slide)}
catalog()


