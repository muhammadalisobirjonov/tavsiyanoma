{
const $=i=>document.getElementById(i),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Tarjima: kalit — o‘zbekcha matn, qiymat — ruschasi */
const RU={
'Bo‘limlar':'Разделы','Til':'Язык','Tekshirish':'Проверить','Qo‘shish':'Добавить','Nazorat':'Контроль',
'Kunduzgi fonga o‘tish':'Включить светлый фон','Tungi fonga o‘tish':'Включить тёмный фон',
'Nomzodni tekshirish':'Проверка кандидата','Ism va tug‘ilgan sanani rezyumedagidek kiriting':'Введите имя и дату рождения, как в резюме',
'Ism va familiya':'Имя и фамилия','Tug‘ilgan sana':'Дата рождения',
'Tajribasi, yil':'Опыт, лет','Ixtiyoriy':'Необязательно','@Ixtiyoriy':'Не обяз.','Nomzod yozma rozilik bergan':'Есть письменное согласие кандидата',
'Xodim qo‘shish':'Добавить сотрудника','Yozuv nazoratchi tasdiqlagandan keyin ko‘rinadi':'Запись появится после подтверждения контролёром',
'Xodim kim?':'Кто сотрудник?','Rasm qo‘shish':'Добавить фото','Qayerda ishlagan?':'Где работал сотрудник?','Kafe yoki restoran':'Кафе или ресторан','Lavozimi':'Должность',
'Ish boshlagan sana':'Дата начала работы','Bo‘shagan sana':'Дата ухода','Nima sababdan bo‘shadi?':'Какова причина ухода?','Bo‘shash sababi':'Причина ухода',
'Qayta ishga olarmidingiz?':'Взяли бы снова на работу?','Xodim yozma rozilik bergan, hujjat menda':'Письменное согласие сотрудника есть, документ у меня',
'Nimalar qo‘lidan keladi?':'Что умеет сотрудник?','Ixtiyoriy. Faqat o‘zingiz ko‘rganini belgilang':'Необязательно. Отмечайте только то, что видели сами','Ko‘nikmalari':'Навыки','Sizda erishgan natijalari':'Результаты у вас','Qo‘lidan keladi':'Умеет','Natijalari':'Результаты',
'Kofe tayyorlash':'Приготовление кофе','Pitsa tayyorlash':'Приготовление пиццы','Issiq taomlar':'Горячие блюда','Salat va sovuq taomlar':'Салаты и холодные блюда','Mehmonlarga xizmat':'Обслуживание гостей','Kassa bilan ishlash':'Работа с кассой','Buyurtma yetkazish':'Доставка заказов','Jamoani boshqarish':'Управление командой','Tozalik va tartib':'Чистота и порядок','Yangi xodimni o‘rgatish':'Обучение новичков',
'Lavozimi oshirildi':'Повышение в должности','Oyning eng yaxshi xodimi bo‘ldi':'Лучший сотрудник месяца','Savdoni oshirdi':'Рост продаж','Mehmonlardan yaxshi baho oldi':'Хорошие отзывы гостей','Yangi xodimlarni o‘rgatdi':'Обучение новых сотрудников','Kassada kamomad bo‘lmadi':'Касса без недостач',
'Ilovani o‘rnatish':'Установить приложение','Safari’da «Ulashish», keyin «Ekranga qo‘shish» tugmasini bosing':'В Safari нажмите «Поделиться», затем «На экран „Домой“»',
'Orqaga':'Назад','Davom etish':'Продолжить','Nazoratga yuborish':'Отправить',

'Kutmoqda':'Ожидают','Tasdiqlangan':'Одобрены','Jurnal':'Журнал','Xodim yoki kafe nomi':'Имя сотрудника или кафе','Tasdiqlangan yozuvlardan qidirish':'Поиск по подтверждённым записям',

'© 2026. Barcha huquqlar himoyalangan.':'© 2026. Все права защищены.','Qaytarish':'Вернуть',
'O‘z xohishi bilan ketdi':'По собственному желанию','Mavsum yoki shartnoma tugadi':'Закончился сезон или договор','O‘qish yoki ko‘chish sababli':'Учёба или переезд','Shtat qisqardi':'Сокращение штата','Ish jadvali to‘g‘ri kelmadi':'Не подошёл график','Sinov muddatidan o‘tmadi':'Не пройден испытательный срок','Ishga ko‘p kechikdi':'Частые опоздания','Ogohlantirmasdan kelmay qo‘ydi':'Невыход на работу без предупреждения','Ish sifati talabga yetmadi':'Качество работы ниже требований','Jamoa bilan kelisha olmadi':'Не сложились отношения с командой',
'Ha, olardim':'Да','Suhbatdan keyin':'После собеседования','Boshqa lavozimga':'На другую должность','Hozircha yo‘q':'Пока нет',
'Qayta ishga olardi':'Взяли бы снова','Suhbatdan keyin olardi':'Взяли бы после собеседования','Boshqa lavozimga olardi':'Взяли бы на другую должность','Hozircha qayta olmasdi':'Пока не взяли бы снова',
'Barista':'Бариста','Pitsa ustasi':'Пиццайоло','Oshpaz':'Повар','Oshpaz yordamchisi':'Помощник повара','Ofitsiant':'Официант','Kassir':'Кассир','Kuryer':'Курьер','Administrator':'Администратор','Farrosh':'Уборщик',
'1 oydan kam':'меньше месяца','Tasdiqlangan tajriba':'Подтверждённый опыт','Rezyumeda':'В резюме','Bazada':'В базе',
'Nomzod bazaga ulanmagan joylarda ham ishlagan bo‘lishi mumkin. Farqni suhbatda so‘rang.':'Кандидат мог работать и там, где нет подключения к базе. Спросите о разнице на собеседовании.',
'2 yildan oshgani uchun sabab ko‘rsatilmaydi':'Прошло больше 2 лет, поэтому причина не показывается','Xodim javobi':'Ответ сотрудника',



'Ism va tug‘ilgan sanani to‘liq kiriting.':'Введите полное имя и дату рождения.','Avval nomzodning yozma roziligini oling.':'Сначала получите письменное согласие кандидата.',

'Yozuv topilmadi':'Запись не найдена','Bu yomon belgi emas. Nomzod a’zo kafelarda ishlamagan bo‘lishi mumkin. Ism va sanani rezyume bilan solishtirib ko‘ring.':'Это не плохой знак. Возможно, кандидат не работал в подключённых кафе. Сверьте имя и дату с резюме.',
'Hozircha bo‘sh':'Пока пусто','Rad etish':'Отклонить','Tasdiqlash':'Подтвердить','O‘chirish':'Удалить','Yangi xodim qo‘shilsa, shu yerda chiqadi.':'Новые сотрудники появятся здесь.','Bunday yozuv topilmadi.':'Такая запись не найдена.','Yana ko‘rsatish':'Показать ещё','Topildi':'Найдено','Topilmadi':'Не найдено',
'Tasdiqlandi':'Подтверждено','Rad etildi':'Отклонено','O‘chirildi':'Удалено','Nazoratga yuborildi':'Отправлено на проверку',
'Ism va tug‘ilgan sanani kiriting.':'Введите имя и дату рождения.','Tug‘ilgan sanani tekshiring.':'Проверьте дату рождения.','Kafe nomi va ikkala sanani kiriting.':'Введите название кафе и обе даты.','Bo‘shagan sana boshlagan sanadan keyin bo‘lishi kerak.':'Дата ухода должна быть позже даты начала.','Bo‘shagan sana kelajakda bo‘lmasin.':'Дата ухода не может быть в будущем.','Ish sanasi tug‘ilgan sanadan oldin bo‘lib qoldi.':'Дата работы раньше даты рождения.','Bo‘shash sababini tanlang.':'Выберите причину ухода.','Qayta ishga olish bo‘yicha javobni tanlang.':'Ответьте, взяли бы вы сотрудника снова.','Yozma roziliksiz yozuv yuborib bo‘lmaydi.':'Без письменного согласия запись отправить нельзя.',
'Jamoa':'Команда',
'Kirish':'Вход',
'Ariza yuborish':'Подать заявку',
'Kafe va restoran rahbarlari uchun yopiq tizim':'Закрытая система для руководителей кафе и ресторанов',
'Telefon raqami':'Номер телефона',
'Parol':'Пароль',
'Parol, kamida 8 ta belgi':'Пароль, не менее 8 символов','Yangi parol, kamida 8 ta belgi':'Новый пароль, не менее 8 символов',
'Ariza qabul qilindi':'Заявка принята',
'Administrator uni ko‘rib chiqib, ruxsat bergach, telefon raqamingiz va parolingiz bilan kirasiz.':'После одобрения администратором вы сможете войти по номеру телефона и паролю.',
'Kirish sahifasiga qaytish':'Вернуться ко входу',
'Parolni unutgan bo‘lsangiz, rahbaringizga murojaat qiling. Rahbarlar tizim administratoriga murojaat qiladi.':'Забыли пароль? Обратитесь к руководителю. Руководители обращаются к администратору системы.',
'Restoran yoki kafe nomi':'Название ресторана или кафе',
'Parolni almashtirish':'Сменить пароль',
'O‘z parolingizni qo‘ying':'Задайте свой пароль',
'Vaqtinchalik parolni faqat o‘zingiz biladigan parolga almashtiring':'Замените временный пароль на свой',
'Yangi parol qo‘yilgach, boshqa qurilmalardan chiqib ketasiz':'После смены пароля вы выйдете на других устройствах',
'Hozirgi parol':'Текущий пароль',
'Yangi parolni takrorlang':'Повторите новый пароль',
'Saqlash':'Сохранить',
'Chiqish':'Выйти',
'HR va menejerlarga kirish ruxsatini bering':'Дайте доступ HR и менеджерам',
'Vazifasi':'Роль',
'HR':'HR',
'Menejer':'Менеджер',
'Rahbar':'Руководитель',
'Bosh nazoratchi':'Главный администратор',
'Hali o‘z parolini qo‘ymagan':'Ещё не задал(а) свой пароль',
'Kirishi yopilgan':'Доступ закрыт',
'Yangi parol':'Новый пароль',
'Yopish':'Закрыть',
'Ochish':'Открыть',
'Kirish yopildi':'Доступ закрыт',
'Kirish ochildi':'Доступ открыт',
'Vaqtinchalik parol':'Временный пароль',
'Bu parol faqat bir marta ko‘rinadi. Uni shaxsan yetkazing, birinchi kirishda o‘zi almashtiradi.':'Пароль показывается один раз. Передайте его лично, при первом входе его нужно сменить.',
'Nusxa olish':'Скопировать',
'Tushunarli':'Понятно',
'Nusxalandi':'Скопировано',
'Restoranlar':'Рестораны',
'Restoranlarga ruxsat bering va yozuvlarni tasdiqlang':'Одобряйте рестораны и записи',
'Ruxsat kutmoqda':'Ожидает доступа',
'Ruxsat berish':'Дать доступ',
'Ruxsat berildi':'Доступ открыт',
'Foydalanuvchilar:':'Пользователей:',
'Yangi restoran ariza yuborsa, shu yerda chiqadi.':'Новые заявки ресторанов появятся здесь.',
'Kim, qachon, kimni tekshirgani shu yerda yoziladi.':'Здесь записывается, кто, когда и кого проверял.',
'Tekshirgan:':'Проверил(а):',
'Yuborgan:':'Отправил(а):',
'Parol almashtirildi':'Пароль изменён',
'To‘liq ism va familiya':'Полное имя и фамилия',
'Internet yo‘q yoki server javob bermadi.':'Нет интернета или сервер не ответил.',
'Serverda xatolik. Qayta urinib ko‘ring.':'Ошибка на сервере. Попробуйте ещё раз.',
'Yangi parollar bir xil emas.':'Новые пароли не совпадают.',
'Juda ko‘p urinish. Birozdan keyin qayta urining.':'Слишком много попыток. Повторите позже.',
'Ism va restoran nomini kiriting.':'Введите имя и название ресторана.',
'Telefon raqami noto‘g‘ri.':'Неверный номер телефона.',
'Parol kamida 8 ta belgidan iborat bo‘lsin.':'Пароль должен быть не короче 8 символов.',
'Bu raqam bilan ariza yuborilgan. Kirib ko‘ring.':'Заявка с этим номером уже есть. Попробуйте войти.',
'Telefon yoki parol noto‘g‘ri.':'Неверный телефон или пароль.',
'Arizangiz hali ko‘rib chiqilmagan.':'Ваша заявка ещё не рассмотрена.',
'Arizangiz rad etilgan.':'Ваша заявка отклонена.',
'Siz uchun kirish yopilgan.':'Доступ для вас закрыт.',
'Hozirgi parol noto‘g‘ri.':'Текущий пароль неверен.',
'Yangi parol eskisidan farq qilsin.':'Новый пароль должен отличаться от старого.',
'Ism va familiyani to‘liq kiriting.':'Введите имя и фамилию полностью.',
'Bir soatda 40 tadan ko‘p tekshirib bo‘lmaydi.':'Не более 40 проверок в час.',
'Rasm mos kelmadi. Boshqa rasm tanlang.':'Фото не подошло. Выберите другое.',
'Ismni kiriting.':'Введите имя.',
'Bu raqam allaqachon ro‘yxatda.':'Этот номер уже в списке.',
'Avval tizimga kiring.':'Сначала войдите в систему.',
'Avval parolni almashtiring.':'Сначала смените пароль.',
'Bu bo‘lim siz uchun yopiq.':'Этот раздел для вас закрыт.',
'Noto‘g‘ri so‘rov.':'Неверный запрос.',
'Lavozimni tanlang.':'Выберите должность.',
'Vazifasini tanlang.':'Выберите роль.',
'Ma’lumot juda katta.':'Слишком большой объём данных.',
'Bunday xodim topilmadi.':'Сотрудник не найден.',
'Restoran topilmadi.':'Ресторан не найден.',
'Yozuv topilmadi.':'Запись не найдена.'
};
const pref=(k,x)=>{try{if(x===undefined)return localStorage.getItem('tavsiyanoma-'+k);localStorage.setItem('tavsiyanoma-'+k,x)}catch{return null}};
let L=pref('til')==='ru'?'ru':'uz';
const t=s=>L==='ru'&&Object.hasOwn(RU,s)?RU[s]:s;
const plural=(n,a,b,c)=>n%1?b:n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const yil=n=>String(n).replace('.',',')+(L==='ru'?' '+plural(n,'год','года','лет'):' yil');
const oy=n=>n+(L==='ru'?' '+plural(n,'месяц','месяца','месяцев'):' oy');
// Sahifadagi tayyor matnlar: asl o‘zbekchasi eslab qolinadi
const fixed=[];
{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const k=n.data.trim();if(Object.hasOwn(RU,k)){const node=n,raw=n.data;fixed.push(()=>node.data=raw.replace(k,()=>t(k)))}}
$$('[placeholder],[aria-label]').forEach(e=>['placeholder','aria-label'].forEach(a=>{const k=e.getAttribute(a);if(Object.hasOwn(RU,k??''))fixed.push(()=>e.setAttribute(a,L==='ru'&&a==='placeholder'&&RU['@'+k]||t(k)))}))}
const say=(i,k)=>{$(i).dataset.k=k;$(i).textContent=t(k)};
const REASONS=['O‘z xohishi bilan ketdi','Mavsum yoki shartnoma tugadi','O‘qish yoki ko‘chish sababli','Shtat qisqardi','Ish jadvali to‘g‘ri kelmadi','Sinov muddatidan o‘tmadi','Ishga ko‘p kechikdi','Ogohlantirmasdan kelmay qo‘ydi','Ish sifati talabga yetmadi','Jamoa bilan kelisha olmadi'];
const AGAIN=['Ha, olardim','Suhbatdan keyin','Boshqa lavozimga','Hozircha yo‘q'];
const SHOWN=['Qayta ishga olardi','Suhbatdan keyin olardi','Boshqa lavozimga olardi','Hozircha qayta olmasdi'];
const ROLES=['Barista','Pitsa ustasi','Oshpaz','Oshpaz yordamchisi','Ofitsiant','Kassir','Kuryer','Administrator','Farrosh'];
const SKILLS=['Kofe tayyorlash','Pitsa tayyorlash','Issiq taomlar','Salat va sovuq taomlar','Mehmonlarga xizmat','Kassa bilan ishlash','Buyurtma yetkazish','Jamoani boshqarish','Tozalik va tartib','Yangi xodimni o‘rgatish'];
const GAINS=['Lavozimi oshirildi','Oyning eng yaxshi xodimi bo‘ldi','Savdoni oshirdi','Mehmonlardan yaxshi baho oldi','Yangi xodimlarni o‘rgatdi','Kassada kamomad bo‘lmadi'];
const v=i=>$(i).value.trim();
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fd=s=>s.split('-').reverse().join('.');
const local=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const span=m=>{const y=Math.floor(m/12),r=m%12;return[y&&yil(y),r&&oy(r)].filter(Boolean).join(' ')||t('1 oydan kam')};
const months=l=>{let ms=0,end=0;[...l].sort((a,b)=>a.f<b.f?-1:1).forEach(x=>{const a=Math.max(+D(x.f),end),b=+D(x.t);if(b>a){ms+=b-a;end=b}});return Math.round(ms/864e5/30.44)};
const av=x=>x.p?`<img class="av" src="${esc(x.p)}" alt="">`:`<span class="av">${esc(x.n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`;

function count(el,to){
  if(calm||document.hidden)return;
  const t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/800),v=Math.round(to*(1-(1-k)**3));if(el.dataset.done)return;el.textContent=span(Math.max(1,v));if(k<1)requestAnimationFrame(f)};
  requestAnimationFrame(f);setTimeout(()=>{el.dataset.done=1;el.textContent=span(to)},900);
}
function show(l,say){
  const tot=months(l),sm=say*12,max=Math.max(tot,sm,1),me=l.find(x=>x.p)||l[0],can=[...new Set(l.flatMap(x=>x.s||[]))];
  $('res').innerHTML=`<div class="card rise"><div class="who">${av(me)}<div><h2>${esc(me.n)}</h2><p class="mut sm">${L==='ru'?'Дата рождения: '+fd(me.b):fd(me.b)+' da tug‘ilgan'}</p></div></div>
  <div class="ex"><div><p class="mut sm">${t('Tasdiqlangan tajriba')}</p><p class="big" id="big">${span(tot)}</p></div>
  ${say?`<div><div class="bar say"><span>${t('Rezyumeda')}</span><span>${esc(yil(say))}</span><i><u style="width:${sm/max*100}%"></u></i></div><div class="bar"><span>${t('Bazada')}</span><span>${span(tot)}</span><i><u style="width:${tot/max*100}%"></u></i></div></div>`:''}
  ${sm>tot?`<p class="tip">${t('Nomzod bazaga ulanmagan joylarda ham ishlagan bo‘lishi mumkin. Farqni suhbatda so‘rang.')}</p>`:''}</div>${can.length?`<div class="can"><p class="mut sm">${t('Qo‘lidan keladi')}</p><div class="tags">${can.map(i=>`<span class="tag">${t(SKILLS[i])}</span>`).join('')}</div></div>`:''}</div>
  <div class="card rise" style="--i:1">${[...l].sort((a,b)=>a.t<b.t?1:-1).map(x=>`<div class="job"><h3>${esc(x.k)}</h3><p class="mut sm">${esc(t(x.r))}, ${fd(x.f)} – ${fd(x.t)}</p>${x.w==null?`<p class="mut sm" style="margin-top:8px">${t('2 yildan oshgani uchun sabab ko‘rsatilmaydi')}</p>`:`<div class="tags"><span class="tag">${t(REASONS[x.w])}</span><span class="tag a">${t(SHOWN[x.h])}</span></div>`}${x.g?.length?`<p class="say2"><b>${t('Natijalari')}</b>${x.g.map(i=>t(GAINS[i])).join(', ')}</p>`:''}${x.a?`<p class="say2"><b>${t('Xodim javobi')}</b>${esc(t(x.a))}</p>`:''}</div>`).join('')}</div>`;
  count($('big'),tot);
}
/* ---- server bilan aloqa ---- */
let me=null,cnt=null;
async function api(act,body={}){
  let r,j;
  try{r=await fetch('/api/'+act,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});j=await r.json()}
  catch{throw Error('Internet yo‘q yoki server javob bermadi.')}
  if(r.status===401&&me){me=null;route()}
  if(!r.ok)throw Error(j.error||'Serverda xatolik. Qayta urinib ko‘ring.');
  return j;
}
async function busy(b,f){if(b.disabled)return;b.disabled=true;try{await f()}finally{b.disabled=false}}
const form=(id,er,f)=>$(id).onsubmit=e=>{e.preventDefault();busy(e.target.querySelector('.btn:not([type=button])'),async()=>{say(er,'');try{await f(e.target)}catch(x){say(er,x.message)}})};
const lead=()=>me&&(me.role==='owner'||me.role==='director');
const WHO={owner:'Bosh nazoratchi',director:'Rahbar',hr:'HR',manager:'Menejer'};
const tel=p=>/^998\d{9}$/.test(p)?`+998 ${p.slice(3,5)} ${p.slice(5,8)} ${p.slice(8,10)} ${p.slice(10)}`:'+'+p;
const when=(ms,time)=>{const d=new Date(ms),z=n=>String(n).padStart(2,'0');return `${z(d.getDate())}.${z(d.getMonth()+1)}.${d.getFullYear()}`+(time?`, ${z(d.getHours())}:${z(d.getMinutes())}`:'')};
const btn=(k,a,q)=>`<button type="button" class="btn s${q?' q2':''}" ${a}>${t(k)}</button>`;
const none=(h,p)=>`<div class="card none rise"><h2>${t(h)}</h2><p>${t(p)}</p></div>`;
async function sync(){const d=await api('me');me=d.user;cnt=d.counts;badge()}
function badge(){const n=cnt?cnt.orgs+cnt.pend:0;$('cnt').textContent=n;$('cnt').hidden=!n}

/* ---- kirish ---- */
let join=false;
function gate(){$('in').hidden=join;$('up').hidden=join!==true;$('sent').hidden=join!=='sent';$$('#gs2 button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(join?1:0)));$('gs2').hidden=join==='sent';slide($('gs2'),document.querySelector('#gs2 [aria-pressed=true]'))}
$('gs2').onclick=e=>{const i=$$('#gs2 button').indexOf(e.target);if(i>=0){join=i===1;gate()}};
$('sentb').onclick=()=>{join=false;gate()};
form('in','ie',async f=>{await api('login',{phone:v('ip'),pass:$('iw').value});await sync();f.reset();clear();route()});
form('up','ue',async f=>{await api('apply',{name:v('un'),org:v('uo'),phone:v('up1'),pass:$('uw').value});f.reset();join='sent';gate()});
form('pw','pe',async f=>{if($('p2').value!==$('p3').value)throw Error('Yangi parollar bir xil emas.');await api('password',{old:$('p1').value,pass:$('p2').value});f.reset();await sync();location.hash='';route();toast('Parol almashtirildi')});
$('out').onclick=()=>busy($('out'),async()=>{try{await api('logout')}catch(e){return toast(e.message)}me=cnt=null;join=false;clear();location.hash='';route()});
// Bir qurilmada boshqa odam kirsa, avvalgi natijalar ko'rinib qolmasin
function clear(){$('sf').reset();$('af0').reset();$('res').innerHTML='';draw=()=>{};photo='';pic();step=0;steps();view=()=>{};$('tl').innerHTML=$('list').innerHTML='';$('rf').value='';tab=0;shutPass();$('toast').hidden=true}

/* ---- tekshirish ---- */
let draw=()=>{};
$('sf').addEventListener('input',e=>{if(e.target.id!=='sc'&&$('res').innerHTML){$('res').innerHTML='';draw=()=>{}}say('se','')});
form('sf','se',async()=>{
  const {list}=await api('search',{name:v('sn'),birth:$('sd').value,ok:$('sc').checked}),yrs=Math.max(0,+$('sy').value||0);
  draw=()=>list.length?show(list,yrs):$('res').innerHTML=none('Yozuv topilmadi','Bu yomon belgi emas. Nomzod a’zo kafelarda ishlamagan bo‘lishi mumkin. Ism va sanani rezyume bilan solishtirib ko‘ring.');
  draw();if(innerWidth<=800)$('res').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});
});

/* ---- xodim qo'shish ---- */
$('ar').innerHTML=ROLES.map(x=>`<option value="${x}" data-k="${x}">${x}</option>`).join('');
const chips=(n,l,k='radio')=>l.map((x,i)=>`<label><input type="${k}" name="${n}" id="${n}${i}" value="${i}"><span data-k="${x}">${x}</span></label>`).join('');
$('rs').innerHTML=chips('w',REASONS);$('hs').innerHTML=chips('h',AGAIN);
$('ks').innerHTML=chips('k',SKILLS,'checkbox');$('gs').innerHTML=chips('g',GAINS,'checkbox');
const many=n=>$$(`[name=${n}]:checked`).map(e=>+e.value),pick=n=>document.querySelector(`[name=${n}]:checked`);
let photo='',step=0;
// Rasm serverga kichraytirilib yuboriladi
$('ap').onchange=()=>{const f=$('ap').files[0];if(!f)return;const u=URL.createObjectURL(f),m=new Image();m.onload=()=>{const c=document.createElement('canvas'),z=Math.min(m.width,m.height);c.width=c.height=256;c.getContext('2d').drawImage(m,(m.width-z)/2,(m.height-z)/2,z,z,0,0,256,256);photo=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(u);pic()};m.onerror=()=>{URL.revokeObjectURL(u);say('ae','Rasm mos kelmadi. Boshqa rasm tanlang.')};m.src=u};
function pic(){$('pv').textContent=photo?'':'+';$('pv').style.background=photo?`center/cover url("${photo}")`:''}
function steps(){
  $$('.step').forEach((s,i)=>s.hidden=i!==step);$$('.prog i').forEach((s,i)=>s.classList.toggle('on',i<=step));
  $('back').hidden=!step;say('next',step===3?'Nazoratga yuborish':'Davom etish');say('ae','');
  if(me){const o=me.role==='owner';$('ak').readOnly=!o;if(!o)$('ak').value=me.org}
}
const check=[
()=>!v('an')||!v('ad')?'Ism va tug‘ilgan sanani kiriting.':v('an').split(/\s+/).length<2?'Ism va familiyani to‘liq kiriting.':v('ad')>=local()?'Tug‘ilgan sanani tekshiring.':'',
()=>!v('ak')||!v('af')||!v('at')?'Kafe nomi va ikkala sanani kiriting.':v('at')<=v('af')?'Bo‘shagan sana boshlagan sanadan keyin bo‘lishi kerak.':v('at')>local()?'Bo‘shagan sana kelajakda bo‘lmasin.':v('ad')>=v('af')?'Ish sanasi tug‘ilgan sanadan oldin bo‘lib qoldi.':'',
()=>'',
()=>!pick('w')?'Bo‘shash sababini tanlang.':!pick('h')?'Qayta ishga olish bo‘yicha javobni tanlang.':!$('ac').checked?'Yozma roziliksiz yozuv yuborib bo‘lmaydi.':''];
$('back').onclick=()=>{step--;steps()};
form('af0','ae',async f=>{
  const er=check[step]();if(er)throw Error(er);if(step<3){step++;return steps()}
  await api('add',{n:v('an'),b:v('ad'),k:v('ak'),r:v('ar'),f:v('af'),t:v('at'),w:+pick('w').value,h:+pick('h').value,s:many('k'),g:many('g'),p:photo,ok:true});
  f.reset();photo='';pic();step=0;steps();toast('Nazoratga yuborildi');
  if(me.role==='owner'){tab=1;await sync();location.hash='nazorat'}else scrollTo(0,0);
});

/* ---- jamoa ---- */
let view=()=>{};
const fail=e=>toast(e.message);
function pass(name,p){$('np').hidden=false;$('npn').textContent=name;$('npp').textContent=p;$('np').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}
function shutPass(){$('np').hidden=true;$('npp').textContent=''}
$('npb').onclick=shutPass;
$('npc').onclick=async()=>{try{await navigator.clipboard.writeText($('npp').textContent);toast('Nusxalandi')}catch{getSelection().selectAllChildren($('npp'))}};
async function team(){
  try{const {list}=await api('team');
  view=()=>$('tl').innerHTML=list.map((x,i)=>`<div class="card it rise" style="--i:${i}">${av({n:x.name})}<div><h3>${esc(x.name)}</h3><p class="mut sm">${t(WHO[x.role])}, <span class="nb">${esc(tel(x.phone))}</span></p>${x.active?x.temp?`<p class="mut sm">${t('Hali o‘z parolini qo‘ymagan')}</p>`:'':`<p class="sm">${t('Kirishi yopilgan')}</p>`}</div>${x.role==='hr'||x.role==='manager'?`<div class="acts">${x.active?btn('Yangi parol',`data-tr="${x.id}" data-n="${esc(x.name)}"`,1)+btn('Yopish',`data-tc="${x.id}"`,1):btn('Ochish',`data-to="${x.id}"`)}</div>`:''}</div>`).join('');view()}catch(e){fail(e)}
}
form('tf','te',async f=>{const n=v('tn'),{pass:p}=await api('teamAdd',{name:n,phone:v('tp'),role:v('tr')});f.reset();pass(n,p);team()});
$('tl').onclick=e=>{const d=e.target.dataset;if(!d.tr&&!d.tc&&!d.to)return;busy(e.target,async()=>{try{const r=await api('teamSet',{id:d.tr||d.tc||d.to,do:d.tr?'reset':d.tc?'close':'open'});if(d.tr)pass(d.n,r.pass);else toast(d.tc?'Kirish yopildi':'Kirish ochildi');team()}catch(x){fail(x)}})};

/* ---- nazorat ---- */
let tab=0,cap=12,turn=0;
const row=(x,a,i)=>`<div class="card it rise" style="--i:${i}">${av(x)}<div><h3>${esc(x.n)}</h3><p class="mut sm">${esc(x.k)}, ${esc(t(x.r).toLowerCase())}, ${span(months([x]))}</p><p class="sm">${t(REASONS[x.w])}, ${t(SHOWN[x.h]).toLowerCase()}</p>${tab===1&&(x.s.length||x.g.length)?`<p class="mut sm">${[...x.s.map(i=>t(SKILLS[i])),...x.g.map(i=>t(GAINS[i]))].join(', ')}</p>`:''}${x.by?`<p class="mut sm">${t('Yuborgan:')} ${esc(x.by)}</p>`:''}</div><div class="acts">${a}</div></div>`;
async function lists(){
  $('rq').hidden=tab!==2;$$('#seg button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));slide($('seg'),$$('#seg button')[tab]);$$('#seg button')[tab].scrollIntoView({block:'nearest',inline:'nearest'});
  const my=++turn;
  try{
    const d=await api(['orgs','pend','records','log'][tab],tab===2?{q:v('rf'),n:cap}:{});if(my!==turn)return;const l=d.list;
    view=()=>$('list').innerHTML=!l.length?none(tab===2?'Yozuv topilmadi':'Hozircha bo‘sh',['Yangi restoran ariza yuborsa, shu yerda chiqadi.','Yangi xodim qo‘shilsa, shu yerda chiqadi.','Bunday yozuv topilmadi.','Kim, qachon, kimni tekshirgani shu yerda yoziladi.'][tab])
    :tab===0?l.map((x,i)=>`<div class="card it rise" style="--i:${i}">${av({n:x.name})}<div><h3>${esc(x.name)}</h3><p class="mut sm">${esc(x.person)}, <span class="nb">${esc(tel(x.phone))}</span></p><p class="sm">${x.status==='pending'?t('Ruxsat kutmoqda')+', '+when(x.created):x.status==='closed'?t('Kirishi yopilgan'):`${t('Foydalanuvchilar:')} ${x.people}`}</p></div><div class="acts">${x.status==='pending'?btn('Rad etish',`data-o="reject" data-id="${x.id}"`,1)+btn('Ruxsat berish',`data-o="approve" data-id="${x.id}"`):x.status==='active'?btn('Yangi parol',`data-o="reset" data-id="${x.id}" data-n="${esc(x.person)}"`,1)+btn('Yopish',`data-o="close" data-id="${x.id}"`,1):btn('Ochish',`data-o="open" data-id="${x.id}"`)}</div></div>`).join('')
    :tab===1?l.map((x,i)=>row(x,btn('Rad etish',`data-s="rejected" data-id="${x.id}"`,1)+btn('Tasdiqlash',`data-s="approved" data-id="${x.id}"`),i)).join('')
    :tab===2?l.map((x,i)=>row(x,btn('O‘chirish',`data-s="deleted" data-id="${x.id}"`,1),i%12)).join('')+(d.total>l.length?`<button type="button" class="btn q2 more" data-more="1">${t('Yana ko‘rsatish')} (${d.total-l.length})</button>`:'')
    :`<div class="card rise">${l.map(x=>`<div class="log"><div><h3>${esc(x.n)}</h3><p class="mut sm">${t('Tekshirgan:')} ${esc(x.who)}, ${esc(x.place)}</p><p class="mut sm">${when(x.at,1)}</p></div><span class="sm mut">${t(x.ok?'Topildi':'Topilmadi')}</span></div>`).join('')}</div>`;
    view();
  }catch(e){fail(e)}
}
const redo=async(act,b)=>{try{await api(act,b);await sync();lists()}catch(e){fail(e)}};
$('list').onclick=e=>{
  const d=e.target.dataset;if(d.more){cap+=12;return lists()}if(!d.id)return;
  busy(e.target,async()=>{try{
    if(d.o){const r=await api('orgSet',{id:d.id,do:d.o});if(d.o==='reset')return pass(d.n,r.pass);toast({approve:'Ruxsat berildi',reject:'Rad etildi',close:'Kirish yopildi',open:'Kirish ochildi'}[d.o],d.o==='reject'?()=>redo('orgSet',{id:d.id,do:'undo'}):null)}
    else{await api('recordSet',{id:d.id,status:d.s});toast({approved:'Tasdiqlandi',rejected:'Rad etildi',deleted:'O‘chirildi'}[d.s],()=>redo('recordSet',{id:d.id,status:d.s==='deleted'?'approved':'pending'}))}
    await sync();lists();
  }catch(x){fail(x)}});
};
$('seg').onclick=e=>{const i=$$('#seg button').indexOf(e.target);if(i>=0){tab=i;cap=12;$('list').innerHTML='';lists()}};
let wait;$('rf').oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>{cap=12;lists()},250)};

/* ---- umumiy ---- */
let undo=null,tm;
function toast(m,u){const b=$('toast');undo=u||null;b.hidden=true;void b.offsetWidth;b.hidden=false;b.firstChild.textContent=t(m);b.lastChild.hidden=!u;clearTimeout(tm);tm=setTimeout(()=>b.hidden=true,6000)}
$('toast').lastChild.onclick=()=>{$('toast').hidden=true;undo?.()};
function slide(box,el){const p=box.querySelector('.pill');if(!el||!el.offsetWidth)return;p.style.width=el.offsetWidth+'px';p.style.transform=`translateX(${el.offsetLeft}px)`}
function route(){
  const can=!me?[]:me.temp?[]:['tekshirish','qoshish',...(lead()?['jamoa']:[]),...(me.role==='owner'?['nazorat']:[])];
  const want=location.hash.slice(1),h=!me?'kirish':me.temp||want==='parol'?'parol':can.includes(want)?want:'tekshirish';
  $('nav').hidden=!can.length;$$('nav a').forEach(a=>a.hidden=!can.includes(a.hash.slice(1)));$('nav').classList.toggle('four',can.length>3);
  for(const s of $$('main>section'))s.hidden=s.id!=='v-'+h;
  for(const a of $$('nav a')){if(a.hash==='#'+h){a.setAttribute('aria-current','page');slide($('nav'),a)}else a.removeAttribute('aria-current')}
  $('acc').hidden=!me;if(me){$('accn').textContent=me.name+', '+me.org;$('accp').hidden=me.temp}
  $('ph1').hidden=!me?.temp;$('ph2').hidden=!!me?.temp;
  if(h!=='jamoa')shutPass();view=()=>{};
  if(h==='kirish')gate();if(h==='qoshish')steps();if(h==='jamoa')team();if(h==='nazorat')lists();scrollTo(0,0);
}
const fit=()=>{slide($('nav'),document.querySelector('nav [aria-current]'));slide($('seg'),$$('#seg button')[tab]);slide($('gs2'),document.querySelector('#gs2 [aria-pressed=true]'));slide($('lang'),document.querySelector('#lang [aria-pressed=true]'))};
const dark=()=>document.documentElement.dataset.theme!=='light';
const themeName=()=>{const n=t(dark()?'Kunduzgi fonga o‘tish':'Tungi fonga o‘tish');$('theme').setAttribute('aria-label',n);$('theme').title=n};
$('theme').onclick=()=>{const x=dark()?'light':'dark';document.documentElement.dataset.theme=x;document.querySelector('[name=theme-color]').content=x==='dark'?'#000000':'#ffffff';pref('fon',x);themeName()};
function words(){
  document.documentElement.lang=L;fixed.forEach(f=>f());$$('main [data-k]').forEach(e=>e.textContent=t(e.dataset.k));
  $$('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));themeName();
}
$('lang').onclick=e=>{const l=e.target.dataset.l;if(!l||l===L)return;L=l;pref('til',l);words();if($('res').innerHTML)draw();view();$('toast').hidden=true;fit()};
let ask=null;const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),inApp=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('app').hidden=false});
addEventListener('appinstalled',()=>$('app').hidden=true);
if(ios&&!inApp)$('app').hidden=false;
$('app').onclick=()=>{if(ask){ask.prompt();ask=null;$('app').hidden=true}else toast('Safari’da «Ulashish», keyin «Ekranga qo‘shish» tugmasini bosing')};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const down=()=>document.querySelector('header').classList.toggle('down',scrollY>4);addEventListener('scroll',down,{passive:true});down();
addEventListener('hashchange',route);addEventListener('resize',fit);document.fonts?.ready.then(fit);
words();steps();
sync().catch(fail).then(()=>{document.body.classList.add('ready');route();fit()});
}
