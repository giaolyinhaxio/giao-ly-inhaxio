"use strict";
const GioiThieu = (() => {

  const defaults = {
    'bau-cu': ['Bầu cử Ban Đại diện', 'Mỗi lá phiếu là một lời tín nhiệm dành cho những anh chị sẽ đồng hành và phục vụ Ban Giáo lý Inhaxio.\n\nMời bạn xem danh sách ứng cử viên và cầu nguyện trước khi lựa chọn. Khi cuộc bầu cử mở, hãy chọn đúng số người được yêu cầu và kiểm tra lại trước khi gửi phiếu.']
  };
  const rows = new Map(), cards = new Map();
  const pageFor = k => document.getElementById('page-bau-cu');
  const node = (tag, cls, label='') => {
    const el=document.createElement(tag);
    el.className=cls; el.textContent=label; return el;
  };
  const titleFor = k => rows.get(k)?.title || defaults[k][0];
  const textFor = k => rows.get(k)?.content || defaults[k][1];
  const detailKey = path => path.startsWith('tieu-su-') && Object.hasOwn(defaults,path.slice(8)) ? path.slice(8) : '';
  let current='', detail='', draft=null, loading=true, saving=false;
  for (const [key,[title]] of Object.entries(defaults)) {
    const card=node('a','ban-about bio-card');
    card.href='#tieu-su-'+key;
    card.setAttribute('aria-label','Đọc toàn bộ giới thiệu · '+title);
    card.append(node('h2','',title), node('p','',textFor(key)));
    cards.set(key,card);
    pageFor(key).querySelector('.page-intro').after(card);
  }
  const back=node('button','', '←');
  back.id='app-parent';back.type='button';back.title='Quay lại';back.setAttribute('aria-label','Quay lại');
  document.querySelector('main').before(back);
  const screen=node('section','page content-page bio-screen');
  screen.id='page-tieu-su'; screen.hidden=true;
  const heading=node('h1',''), article=node('article','bio-full'), copy=node('p','');
  const edit=node('button','secondary-button','Chỉnh sửa');
  const form=node('form','bio-editor'), field=node('textarea','');
  const titleInput=node('input',''), titleLabel=node('label','','Tiêu đề giới thiệu');
  titleInput.id='intro-title';titleInput.type='text';titleInput.required=true;titleInput.maxLength=120;
  titleLabel.htmlFor=titleInput.id;
  field.required=true;field.maxLength=6000;field.rows=12;field.id='intro-text';
  const label=node('label','','Nội dung giới thiệu công khai');label.htmlFor=field.id;
  const save=node('button','primary-button','Lưu'), cancel=node('button','secondary-button','Hủy');
  cancel.type='button';
  const actions=node('div','bio-actions'); actions.append(cancel,save);
  form.append(titleLabel,titleInput,label,field,actions);
  const status=node('p','bio-status');status.setAttribute('role','status');
  article.append(copy,edit,form,status);screen.append(heading,article);
  document.querySelector('main').append(screen);
  const admin=()=>state.user?.role==='admin';
  function draw() {
    for(const [key,card] of cards) {
      card.hidden = key!==current || !!detail;
      card.querySelector('h2').textContent=titleFor(key);
      card.setAttribute('aria-label','Đọc toàn bộ giới thiệu · '+titleFor(key));
      card.querySelector('p').textContent=textFor(key);
    }
    screen.hidden=!detail;
    back.hidden=current==='trang-chu';
    if (!detail) return;
    pageFor(detail).hidden=true;
    heading.textContent=titleFor(detail);
    copy.textContent=textFor(detail);
    form.hidden=!draft;
    copy.hidden=!!draft;
    edit.hidden=!admin() || !!draft || !rows.has(detail);
    if(!draft) status.textContent=loading?'Đang tải…':!rows.has(detail)?'Đang hiển thị bản giới thiệu có sẵn. Hãy tải lại để xem bản cập nhật.':'';
  }
  function show(path,key) {
    current=path;
    if(detail!==key || !admin()) {draft=null; field.value='';}
    detail=key;
    draw();
  }
  edit.onclick=()=>{
    if(!admin()||!rows.has(detail))return;
    draft={key:detail,revision:rows.get(detail).revision};
    titleInput.value=titleFor(detail);field.value=textFor(detail);draw();titleInput.focus();
  };
  cancel.onclick=()=>{ draft=null;draw(); };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!admin()||saving||!draft)return;
    const title=titleInput.value.trim();
    if(!title){status.textContent='Hãy nhập tiêu đề.';titleInput.focus();return;}
    const content=field.value.trim(), item=draft;
    if(!content){status.textContent='Hãy nhập nội dung giới thiệu.';return;}
    saving=save.disabled=cancel.disabled=titleInput.disabled=field.disabled=true;
    status.textContent='Đang lưu…';
    try {
      const row=await request('/api/intro','PUT',{title,content,revision:item.revision});

      if(row.slug!==item.key||row.title!==title||!row.content)throw Error('Chưa xác nhận được thay đổi.');
      rows.set(item.key,row);
      if(item===draft){draft=null;notify('Đã lưu giới thiệu.');}
      draw();
    } catch(err){ if(item===draft)status.textContent=err.message; }
    finally {saving=save.disabled=cancel.disabled=titleInput.disabled=field.disabled=false;}
  };
  back.onclick=()=>{
    if (location.hash === '#ma-qr') { location.hash = 'bau-cu'; return; }
    if(detail){location.hash=detail;return;}
    if (location.hash === '#bo-phieu' && $('#election-ballot').hidden) {
      electionAdminView = 'home';
      location.hash = 'bau-cu';
      return;
    }
    {
      if(!$('#election-ballot').hidden && !$('#election-public').hidden) return $('#election-cancel-vote').click();
      if(admin() && electionAdminView!=='home'){
        if(electionAdminView==='history' && electionHistoryBack) electionHistoryBack();
        else setElectionView('home');
        return;
      }
      location.assign('https://giaolyinhaxio.github.io/ban-giao-ly-inhaxio/#trang-chu');
      return;
    }
  };
  async function load(){
    try{
      const data=[await request('/api/intro')];
      for(const row of data)if(Object.hasOwn(defaults,row.slug)) rows.set(row.slug,row);
    }catch{ /* Nội dung mặc định vẫn đọc được khi không có mạng. */ }
    finally{loading=false;draw();}
  }
  load();
  return {show,detailKey};
})();
