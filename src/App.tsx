import{useEffect,useMemo,useRef,useState}from'react';import{Activity,ArrowDownRight,ArrowRight,ArrowUpRight,Bell,BookOpen,CalendarDays,Check,CheckCheck,ChevronDown,ChevronLeft,ChevronRight,Cloud,Download,Filter,Flame,Grid2X2,Inbox,LayoutDashboard,LayoutGrid,Menu,MoreHorizontal,Moon,Plus,Search,Settings,ShieldCheck,Sparkles,Sun,Trash2,Upload,Wallet,WifiOff,X}from'lucide-react';import{Area,AreaChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis}from'recharts';import{createClient, type SupabaseClient}from'@supabase/supabase-js';import{download,ics,load,today,uid,nextOccurrence,type Priority,type Store,type Task}from'./data';
const API_URL = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/$/, '');
const apiEndpoint = (path: string) => `${API_URL}${path}`;
const nav=[{label:'Overview',icon:LayoutDashboard,group:'WORKSPACE'},{label:'My tasks',icon:CheckCheck},{label:'Calendar',icon:CalendarDays},{label:'Habits & goals',icon:Flame},{label:'Notes',icon:BookOpen},{label:'Finances',icon:Wallet,group:'LIFE MANAGEMENT'},{label:'Renewals & care',icon:ShieldCheck},{label:'Weekly review',icon:Activity},{label:'AI assistant',icon:Sparkles,group:'TOOLS'},{label:'Settings',icon:Settings}];
const fmt=(d:string)=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});const money=(n:number)=>'₹'+n.toLocaleString('en-IN');const week=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const supaUrl=import.meta.env.VITE_SUPABASE_URL;const supaKey=import.meta.env.VITE_SUPABASE_ANON_KEY;const supabase:SupabaseClient|null=supaUrl&&supaKey?createClient(supaUrl,supaKey):null;
export default function App(){const[store,setStore]=useState<Store>(load);const[page,setPage]=useState('Overview');const [auth, setAuth] = useState(true);
const [authReady, setAuthReady] = useState(false);
const [notificationsOpen, setNotificationsOpen] = useState(false);
const [accountMenuOpen, setAccountMenuOpen] = useState(false);

type AITaskPreview = {
  id: string;
  title: string;
  due: string;
  timeOfDay: string;
  priority: Priority;
  repeat: string;
  selected: boolean;
};

const [aiPreview, setAiPreview] = useState<AITaskPreview[]>([]);const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[signup,setSignup]=useState(false);const[authError,setAuthError]=useState('');const[user,setUser]=useState('');const[sidebar,setSidebar]=useState(false);const[modal,setModal]=useState('');const[query,setQuery]=useState('');const[filter,setFilter]=useState('all');const[board,setBoard]=useState(false);const[selected,setSelected]=useState<string[]>([]);const[undo,setUndo]=useState<Store|null>(null);const[toast,setToast]=useState('');const[busy,setBusy]=useState(false);const[aiInput,setAiInput]=useState('');const[aiOutput,setAiOutput]=useState('');const[month,setMonth]=useState(new Date());const[taskDraft,setTaskDraft]=useState({title:'',due:today()+'T18:00',priority:'medium' as Priority,category:'Personal',repeat:'none',subtasks:''});const[entryDraft,setEntryDraft]=useState({title:'',amount:'',due:today(),kind:'Bill'});const[notesDraft,setNotesDraft]=useState({title:'',body:'',kind:'Note'});const[habitDraft,setHabitDraft]=useState('');const[online,setOnline]=useState(navigator.onLine);const[cloudStatus,setCloudStatus]=useState('Local');const syncTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
useEffect(()=>{localStorage.setItem('lifeos-store',JSON.stringify(store));document.documentElement.dataset.theme=store.settings.theme},[store]);useEffect(()=>{const fn=()=>setOnline(navigator.onLine);window.addEventListener('online',fn);window.addEventListener('offline',fn);return()=>{window.removeEventListener('online',fn);window.removeEventListener('offline',fn)}},[]);

useEffect(() => {
  let active = true;

  if (!supabase) {
    setAuth(true);
    setAuthReady(true);
    return;
  }

  const applySession = (session: {
    user?: { email?: string };
  } | null) => {
    if (!active) return;

    if (session?.user) {
      setUser(session.user.email || '');
      setAuth(false);
    } else {
      setUser('');
      setAuth(true);
    }

    setAuthReady(true);
  };

  supabase.auth.getSession().then(({ data, error }) => {
    if (!active) return;

    if (error) {
      setAuthError(error.message);
      applySession(null);
    } else {
      applySession(data.session);
    }
  }).catch(() => {
    if (active) {
      setAuth(true);
      setAuthReady(true);
    }
  });

  const { data: { subscription } } =
    supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

  return () => {
    active = false;
    subscription.unsubscribe();
  };
}, []);
useEffect(()=>{if(!supabase||!user||!online)return;if(syncTimer.current)clearTimeout(syncTimer.current);syncTimer.current=setTimeout(async()=>{try{const{data:{user:u}}=await supabase.auth.getUser();if(!u)return;const{error}=await supabase.from('user_data').upsert({user_id:u.id,payload:store,updated_at:new Date().toISOString()});setCloudStatus(error?'Local only':'Synced')}catch{setCloudStatus('Local only')}},1200);return()=>{if(syncTimer.current)clearTimeout(syncTimer.current)}},[store,user,online]);
useEffect(()=>{if(!supabase||!user)return;supabase.auth.getUser().then(async({data})=>{if(!data.user)return;const{data:row}=await supabase.from('user_data').select('payload').eq('user_id',data.user.id).maybeSingle();if(row?.payload&& !localStorage.getItem('lifeos-cloud-loaded')){setStore(row.payload as Store);localStorage.setItem('lifeos-cloud-loaded','1')}})},[user]);
const notify=(s:string)=>{setToast(s);setTimeout(()=>setToast(''),4000)};const mutate=(fn:(s:Store)=>Store,message?:string)=>{setUndo(store);setStore(fn(store));if(message)notify(message)};
const overdue=store.tasks.filter(t=>!t.done&&t.due.slice(0,10)<today());const completed=store.tasks.filter(t=>t.done).length;const progress=store.tasks.length?Math.round(completed/store.tasks.length*100):0;const todays=store.tasks.filter(t=>t.due.slice(0,10)===today());const upcoming=store.tasks.filter(t=>!t.done&&t.due.slice(0,10)>=today()).sort((a,b)=>a.due.localeCompare(b.due));const subs=store.entries.filter(e=>e.kind==='Subscription').reduce((a,e)=>a+e.amount,0);const filtered=useMemo(()=>store.tasks.filter(t=>(filter==='all'||filter==='completed'&&t.done||filter==='overdue'&&!t.done&&t.due.slice(0,10)<today()||filter==='high'&&t.priority==='high'||filter==='upcoming'&&!t.done&&t.due.slice(0,10)>=today())&&t.title.toLowerCase().includes(query.toLowerCase())),[store.tasks,filter,query]);

const notificationTasks = useMemo(() => {
  const currentDate = today();

  const pending = store.tasks.filter(task => !task.done);

  return {
    overdue: pending
      .filter(task => task.due.slice(0, 10) < currentDate)
      .sort((a, b) => a.due.localeCompare(b.due)),

    dueToday: pending
      .filter(task => task.due.slice(0, 10) === currentDate)
      .sort((a, b) => a.due.localeCompare(b.due))
  };
}, [store.tasks]);

const notificationCount =
  notificationTasks.overdue.length +
  notificationTasks.dueToday.length;

const openNotificationTask = (task: Task) => {
  setPage('My tasks');
  setFilter('all');
  setQuery(task.title);
  setNotificationsOpen(false);
  setSidebar(false);
};
const toggleTask=(id:string)=>mutate(s=>{const task=s.tasks.find(t=>t.id===id);if(!task)return s;const completing=!task.done;const next=completing?nextOccurrence(task.due,task.repeat):null;return {...s,tasks:[...s.tasks.map(t=>t.id===id?{...t,done:completing}:t),...(next?[{...task,id:uid(),due:next,done:false,created:today()}]:[])]}},'Task updated · Undo available');
const toggleSubtask=(taskId:string,index:number)=>mutate(s=>({...s,tasks:s.tasks.map(t=>t.id!==taskId?t:{...t,subtasks:t.subtasks.map((item,i)=>i!==index?item:item.startsWith('✓ ')?item.slice(2):'✓ '+item)})}),'Checklist updated · Undo available');
const deleteTask=(id:string)=>mutate(s=>({...s,tasks:s.tasks.filter(t=>t.id!==id)}),'Task deleted · Undo available');const addTask=(title=taskDraft.title,due=taskDraft.due,priority=taskDraft.priority,category=taskDraft.category)=>{if(!title.trim())return notify('Enter a task title');mutate(s=>({...s,tasks:[{id:uid(),title:title.trim(),due,priority,done:false,category,subtasks:taskDraft.subtasks.split('\n').map(s=>s.trim()).filter(Boolean),repeat:taskDraft.repeat,created:today()},...s.tasks]}),'Task created');setModal('');setTaskDraft({title:'',due:today()+'T18:00',priority:'medium',category:'Personal',repeat:'none',subtasks:''})};
const bulk=(mode:'done'|'delete')=>{mutate(s=>({...s,tasks:mode==='done'?s.tasks.map(t=>selected.includes(t.id)?{...t,done:true}:t):s.tasks.filter(t=>!selected.includes(t.id))}),`${selected.length} tasks updated`);setSelected([])};


const signInWithGoogle = async () => {
  if (!supabase) {
    setAuthError('Supabase is not configured.');
    return;
  }

  setBusy(true);
  setAuthError('');

  try {
    const redirectURL = new URL(
      import.meta.env.BASE_URL,
      window.location.origin
    ).href;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectURL,
        scopes: 'email profile'
      }
    });

    if (error) {
      throw error;
    }
  } catch (error) {
    setAuthError(
      error instanceof Error
        ? error.message
        : 'Google sign-in failed.'
    );
  } finally {
    setBusy(false);
  }
};

const handleAuth=async()=>{if(!supaUrl||!supaKey){setAuthError('Supabase is not configured yet. You can explore in demo mode.');return}setBusy(true);setAuthError('');const{error}=signup?await supabase!.auth.signUp({email,password}):await supabase!.auth.signInWithPassword({email,password});setBusy(false);if(error)setAuthError(error.message);else if(signup)setAuthError('Check your email to confirm your account.');else setAuth(false)};


const aiCall = async (mode: string, text = aiInput) => {
  if (!text.trim() && mode === 'parse') return;

  setBusy(true);
  setAiOutput('');
  setAiPreview([]);

  try {
    // Check that Supabase is configured.
    if (!supabase) {
      throw new Error(
        'Supabase is not configured. Please contact the administrator.'
      );
    }

    // Retrieve the currently authenticated user's session.
    const { data, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !data.session?.access_token) {
      throw new Error(
        'Your login session is missing or expired. Please sign in again.'
      );
    }

    const accessToken = data.session.access_token;

    // Send the authenticated AI request to Render.
    const response = await fetch(apiEndpoint('/api/ai'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        mode,
        text,
        tasks: mode === 'parse' ? [] : store.tasks.slice(0, 30),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      })
    });

    // Handle unexpected HTML responses gracefully.
    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      throw new Error(
        'The LifeOS AI server returned an unexpected response. ' +
        'Please try again shortly.'
      );
    }

    const result = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(
          'Your authentication could not be verified. ' +
          'Please sign out and sign in again.'
        );
      }

      throw new Error(result.error || 'AI is unavailable.');
    }

    if (mode === 'parse') {
      const tasks = Array.isArray(result.tasks)
        ? result.tasks
        : [];

      const previews: AITaskPreview[] = tasks
        .filter((task: any) =>
          typeof task.title === 'string' &&
          task.title.trim()
        )
        .slice(0, 15)
        .map((task: any) => ({
          id: uid(),
          title: task.title.trim().slice(0, 200),
          due: typeof task.due === 'string' ? task.due : '',
          timeOfDay: typeof task.timeOfDay === 'string'
            ? task.timeOfDay
            : '',
          priority: ['high', 'medium', 'low'].includes(task.priority)
            ? task.priority
            : 'medium',
          repeat: ['none', 'daily', 'weekly', 'monthly', 'yearly']
            .includes(task.repeat)
            ? task.repeat
            : 'none',
          selected: true
        }));

      setAiPreview(previews);

      setAiOutput(
        previews.length
          ? 'Review the extracted tasks before saving.'
          : 'No actionable tasks found. Try describing what you need to do.'
      );
    } else {
      setAiOutput(
        typeof result.result === 'string'
          ? result.result
          : 'No response was generated.'
      );
    }
  } catch (error) {
    setAiOutput(
      error instanceof Error
        ? error.message
        : 'Something went wrong. Please try again.'
    );
  } finally {
    setBusy(false);
  }
};


const updateAIPreview = (
  id: string,
  changes: Partial<AITaskPreview>
) => {
  setAiPreview(items =>
    items.map(item =>
      item.id === id ? { ...item, ...changes } : item
    )
  );
};

const saveAITasks = () => {
  const chosen = aiPreview.filter(item => item.selected);

  if (!chosen.length) {
    notify('Select at least one task.');
    return;
  }

  if (chosen.some(item => !item.title.trim())) {
    notify('Every selected task needs a title.');
    return;
  }

  const validDue = (value: string) =>
    !value ||
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(value);

  if (chosen.some(item => !validDue(item.due))) {
    notify('Please correct the task dates.');
    return;
  }

  const newTasks: Task[] = chosen.map(item => ({
    id: uid(),
    title: item.title.trim(),
    // The current Store requires a due string.
    // A date-only value does not imply a specific hour.
    due: item.due || today(),
    priority: item.priority,
    done: false,
    category: 'AI',
    subtasks: [],
    repeat: item.repeat,
    created: today()
  }));

  mutate(
    state => ({
      ...state,
      tasks: [...newTasks, ...state.tasks]
    }),
    `${newTasks.length} AI task(s) added`
  );

  setAiPreview([]);
  setAiOutput('Tasks successfully added to your workspace.');
};
const startVoice=()=>{const Speech=(window as unknown as {SpeechRecognition?:new()=>any;webkitSpeechRecognition?:new()=>any}).SpeechRecognition||(window as unknown as {webkitSpeechRecognition?:new()=>any}).webkitSpeechRecognition;if(!Speech)return notify('Voice input is not supported in this browser');const rec=new Speech();rec.lang='en-IN';rec.onresult=(e:any)=>setAiInput(v=>[v,e.results[0][0].transcript].filter(Boolean).join(' '));rec.onerror=()=>notify('Voice recognition failed');rec.start()};
const scanScreenshot=async(f?:File)=>{if(!f)return;if(!f.type.startsWith('image/')||f.size>4*1024*1024)return notify('Choose an image smaller than 4 MB');setBusy(true);try{const image=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Could not read image'));r.readAsDataURL(f)});const response=await fetch(apiEndpoint('/api/ai/image'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image})});const j=await response.json();if(!response.ok)throw Error(j.error||'Screenshot analysis failed');if(!Array.isArray(j.tasks)||!j.tasks.length){setAiOutput(j.result||'No tasks detected');return}mutate(s=>({...s,tasks:[...j.tasks.filter((t:any)=>typeof t.title==='string'&&t.title.trim()).slice(0,15).map((t:any)=>({id:uid(),title:t.title.slice(0,180),due:typeof t.due==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t.due)?t.due:today()+'T18:00',priority:['low','medium','high'].includes(t.priority)?t.priority:'medium',done:false,category:'Screenshot',subtasks:[],repeat:'none',created:today()})),...s.tasks]}),'Tasks extracted from screenshot');setAiOutput(`${j.tasks.length} tasks detected. Review their dates and priorities.`)}catch(e){setAiOutput((e as Error).message)}finally{setBusy(false)}};

const sendBrevoTest = async () => {
  if (!supabase) {
    notify('Supabase authentication is not configured.');
    return;
  }

  setBusy(true);

  try {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session?.access_token) {
      throw new Error('Please sign in before sending a test email.');
    }

    const response = await 	fetch(apiEndpoint('/api/brevo/test'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.session.access_token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || 'Could not send the test email.'
      );
    }

    notify('Test email submitted! Check your inbox.');
  } catch (error) {
    notify(
      error instanceof Error
        ? error.message
        : 'Email test failed.'
    );
  } finally {
    setBusy(false);
  }
};

const exportJSON=()=>download('lifeos-backup.json',JSON.stringify(store,null,2));const importFile=async(f?:File)=>{if(!f)return;try{const text=await f.text();const data=JSON.parse(text);if(!Array.isArray(data.tasks)||!Array.isArray(data.entries))throw Error('Invalid backup');mutate(()=>data,'Backup restored')}catch{notify('Could not read this backup')}};
const taskRow=(t:Task)=> <div className="task-row" key={t.id}><input aria-label={`Select ${t.title}`} type="checkbox" checked={selected.includes(t.id)} onChange={e=>setSelected(e.target.checked?[...selected,t.id]:selected.filter(x=>x!==t.id))}/><button className={'check-circle '+(t.done?'checked':'')} aria-label={`Complete ${t.title}`} onClick={()=>toggleTask(t.id)}>{t.done&&<Check size={13}/>}</button><div className="task-info"><span className={t.done?'struck':''}>{t.title}</span><small>{t.category} {t.subtasks.length>0&&`· ${t.subtasks.filter(x=>x.startsWith('✓ ')).length}/${t.subtasks.length} subtasks`}</small></div>{t.subtasks.length>0&&<details className="checklist"><summary>Checklist</summary>{t.subtasks.map((item,i)=><label key={i}><input type="checkbox" checked={item.startsWith('✓ ')} onChange={()=>toggleSubtask(t.id,i)}/>{item.replace(/^✓ /,'')}</label>)}</details>}<span className={'priority '+t.priority}>{t.priority}</span><span className="mono due">{fmt(t.due.slice(0,10))}</span><button className="icon-button small" aria-label="Delete task" onClick={()=>deleteTask(t.id)}><Trash2 size={15}/></button></div>;
const title=(name:string,desc:string)=> <div className="page-heading"><div><div className="eyebrow">YOUR PERSONAL COMMAND CENTER <span className="eyebrow-line"/></div><h1>{name}</h1><p>{desc}</p></div><button className="primary" onClick={()=>setModal('task')}><Plus size={17}/> Quick add</button></div>;
const chartData=Array.from({length:7},(_,i)=>({day:week[i],value:[34,52,41,76,58,88,67][i]+store.tasks.filter(t=>t.done).length*2}));
const dashboard=<>{title('Good to have you here.','A clear view of everything that matters, all in one place.')}<div className="section-top"><span className="live-dot"/> <span className="mono">{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).toUpperCase()}</span><span className="line-fill"/><span className="muted">Your day, at a glance</span></div><div className="metrics"><div className="metric"><div className="metric-label">TODAY'S PROGRESS <ArrowUpRight size={16}/></div><div className="metric-value">{todays.filter(t=>t.done).length}<span className="metric-suffix"> / {todays.length}</span></div><div className="metric-foot">Tasks completed today <span className="mint">↗ On track</span></div><div className="mini-bar"><div style={{width:`${todays.length?100*todays.filter(t=>t.done).length/todays.length:0}%`}}/></div></div><div className="metric"><div className="metric-label">OPEN TASKS <ArrowUpRight size={16}/></div><div className="metric-value">{store.tasks.length-completed}<span className="metric-suffix"> tasks</span></div><div className="metric-foot">Across your workspace <span>Stay focused</span></div><div className="metric-dashes">▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮</div></div><div className="metric"><div className="metric-label">OVERDUE ITEMS <ArrowDownRight size={16}/></div><div className="metric-value">{overdue.length}<span className="metric-suffix"> pending</span></div><div className="metric-foot">Need your attention <span className="warning">Review now →</span></div><div className="mini-bar warn"><div style={{width:`${Math.min(100,overdue.length*25)}%`}}/></div></div><div className="metric"><div className="metric-label">MONTHLY SUBSCRIPTIONS <ArrowUpRight size={16}/></div><div className="metric-value money">{money(subs)}</div><div className="metric-foot">Recurring monthly total <span>Manage ↗</span></div><div className="metric-dashes mint">▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮</div></div></div><div className="dashboard-grid"><div className="stack">{store.settings.widgets.includes('weekly')&&<section className="panel chart-panel"><div className="panel-head"><div><div className="eyebrow">PERFORMANCE / 01</div><h2>Weekly rhythm</h2><p>Your productivity, in perspective.</p></div><span className="chip">Last 7 days <ChevronDown size={13}/></span></div><div className="chart-meta"><span className="big-stat">{progress}%</span><span className="mint"><ArrowUpRight size={15}/> Completion rate</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c0dfaa" stopOpacity={.26}/><stop offset="100%" stopColor="#c0dfaa" stopOpacity={0}/></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 6"/><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{fill:'var(--muted)',fontSize:11}}/><Tooltip contentStyle={{background:'#1c2420',border:'1px solid #39433c',color:'#fff'}}/><Area type="monotone" dataKey="value" stroke="#c0dfaa" strokeWidth={2.5} fill="url(#shade)"/></AreaChart></ResponsiveContainer></div></section>}{store.settings.widgets.includes('upcoming')&&<section className="panel"><div className="panel-head"><div><div className="eyebrow">YOUR PRIORITIES / 02</div><h2>Up next</h2><p>Keep the important things moving.</p></div><button className="text-button" onClick={()=>setPage('My tasks')}>View all <ArrowRight size={14}/></button></div><div className="task-list">{upcoming.slice(0,4).map(taskRow)}{!upcoming.length&&<div className="empty">All caught up. Enjoy the breathing room.</div>}</div></section>}</div><div className="stack">{store.settings.widgets.includes('progress')&&<section className="panel focus-panel"><div className="eyebrow">TODAY'S FOCUS / 03</div><div className="focus-orb"><div><span>{progress}%</span><small>COMPLETE</small></div></div><h2>Small steps. Big momentum.</h2><p>You've completed {completed} of {store.tasks.length} tasks. Keep your focus on what matters most.</p><button className="outline wide" onClick={()=>setPage('My tasks')}>Open my tasks <ArrowRight size={15}/></button></section>}{store.settings.widgets.includes('finance')&&<section className="panel compact-panel"><div className="panel-head"><div><div className="eyebrow">LIFE ADMIN / 04</div><h2>Coming due</h2></div><button className="icon-button" onClick={()=>setPage('Finances')}><ArrowUpRight size={17}/></button></div>{store.entries.filter(e=>!e.paid).slice(0,3).map(e=><div className="due-row" key={e.id}><span className="due-icon"><Wallet size={16}/></span><div><strong>{e.title}</strong><small className="mono">{fmt(e.due)}</small></div><span className="mono">{money(e.amount)}</span></div>)}</section>}{store.settings.widgets.includes('habits')&&<section className="panel compact-panel"><div className="panel-head"><div><div className="eyebrow">CONSISTENCY / 05</div><h2>Habit pulse</h2></div><Flame size={19} className="mint"/></div>{store.habits.slice(0,2).map(h=><div className="habit-line" key={h.id}><span>{h.title}</span><div className="habit-dots">{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return <span key={i} className={h.days.includes(d.toISOString().slice(0,10))?'active':''}/>})}</div></div>)}</section>}</div></div></>;
const tasksPage=<>{title('Your tasks. In order.','A thoughtful place for every commitment, big or small.')}<div className="toolbar"><div className="tabs">{['all','upcoming','overdue','high','completed'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x==='high'?'High priority':x[0].toUpperCase()+x.slice(1)}</button>)}</div><div className="toolbar-right"><button className="outline" onClick={()=>setBoard(!board)}><LayoutGrid size={15}/>{board?'List view':'Board view'}</button><button className="outline" onClick={()=>download('lifeos-tasks.csv','title,due,priority,status\n'+store.tasks.map(t=>`"${t.title.replace(/"/g,'""')}",${t.due},${t.priority},${t.done?'done':'open'}`).join('\n'),'text/csv')}><Download size={15}/> CSV</button></div></div>{selected.length>0&&<div className="bulk"><span>{selected.length} selected</span><button onClick={()=>bulk('done')}><Check size={15}/> Complete</button><button onClick={()=>bulk('delete')}><Trash2 size={15}/> Delete</button><button onClick={()=>setSelected([])}>Clear</button></div>}{board?<div className="kanban">{(['high','medium','low']as Priority[]).map(p=><section className="kanban-col" key={p} onDragOver={e=>e.preventDefault()} onDrop={e=>{const id=e.dataTransfer.getData('task');mutate(s=>({...s,tasks:s.tasks.map(t=>t.id===id?{...t,priority:p}:t)}))}}><h3><span className={'priority '+p}>{p}</span><span>{filtered.filter(t=>t.priority===p).length}</span></h3>{filtered.filter(t=>t.priority===p).map(t=><div draggable onDragStart={e=>e.dataTransfer.setData('task',t.id)} className="kanban-card" key={t.id}><strong>{t.title}</strong><small>{t.category} · {fmt(t.due.slice(0,10))}</small><button onClick={()=>toggleTask(t.id)}>{t.done?'↶ Reopen':'✓ Complete'}</button></div>)}</section>)}</div>:<section className="panel tasks-panel"><div className="panel-head"><div><div className="eyebrow">ALL COMMITMENTS</div><h2>Task directory <span className="count">{filtered.length}</span></h2></div><Filter size={17} className="muted"/></div>{filtered.map(taskRow)}{!filtered.length&&<div className="empty"><Inbox size={27}/><h3>Nothing here yet</h3><p>Try another filter or add your first task.</p><button className="primary" onClick={()=>setModal('task')}>Add a task</button></div>}</section>}</>;
const calendarPage=()=>{const y=month.getFullYear(),m=month.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate();return <>{title('Make space for what matters.','A little structure makes room for everything else.')}<section className="panel calendar-panel"><div className="calendar-header"><h2>{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div><button className="outline" onClick={()=>setMonth(new Date())}>Today</button><button className="icon-button" onClick={()=>setMonth(new Date(y,m-1,1))}><ChevronLeft size={18}/></button><button className="icon-button" onClick={()=>setMonth(new Date(y,m+1,1))}><ChevronRight size={18}/></button><button className="outline" onClick={()=>download('lifeos-calendar.ics',ics(store.tasks),'text/calendar')}><Download size={15}/> .ics</button></div></div><div className="calendar-grid">{week.map(d=><div className="calendar-weekday" key={d}>{d}</div>)}{Array.from({length:first},(_,i)=><div className="calendar-day blank" key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const d=`${y}-${String(m+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;return <div key={d} className={'calendar-day '+(d===today()?'today':'')}><span>{i+1}</span>{store.tasks.filter(t=>t.due.startsWith(d)).slice(0,3).map(t=><div className={'cal-event '+t.priority} key={t.id} title={t.title}>{t.title}</div>)}</div>})}</div></section></>};
const financePage=<>{title('Money, made mindful.','Track expenses, bills, and subscriptions without the noise.')}<div className="metrics three"><div className="metric"><div className="metric-label">MONTHLY SUBSCRIPTIONS</div><div className="metric-value money">{money(subs)}</div><div className="metric-foot">Recurring cost per month</div></div><div className="metric"><div className="metric-label">UNPAID BILLS</div><div className="metric-value money">{money(store.entries.filter(e=>e.kind==='Bill'&&!e.paid).reduce((s,e)=>s+e.amount,0))}</div><div className="metric-foot">Outstanding payments</div></div><div className="metric"><div className="metric-label">TRACKED ITEMS</div><div className="metric-value">{store.entries.length}</div><div className="metric-foot">Across life management</div></div></div><section className="panel"><div className="panel-head"><div><div className="eyebrow">YOUR FINANCES</div><h2>Payments & subscriptions</h2></div><button className="outline" onClick={()=>setModal('entry')}><Plus size={15}/> Add entry</button></div>{store.entries.filter(e=>['Bill','Subscription','Expense'].includes(e.kind)).map(e=><div className="data-row" key={e.id}><div><strong>{e.title}</strong><small>{e.kind} · Due {fmt(e.due)}</small></div><span className="mono">{money(e.amount)}</span><button className={'chip '+(e.paid?'done':'')} onClick={()=>mutate(s=>({...s,entries:s.entries.map(x=>x.id===e.id?{...x,paid:!x.paid}:x)}))}>{e.paid?'Paid':'Mark paid'}</button><button className="icon-button" onClick={()=>mutate(s=>({...s,entries:s.entries.filter(x=>x.id!==e.id)}))}><Trash2 size={15}/></button></div>)}</section></>;
const carePage=<>{title('The details, taken care of.','Renewals, warranties, and maintenance in one calm space.')}<div className="toolbar"><button className="primary" onClick={()=>setModal('entry')}><Plus size={16}/> Add a record</button></div><section className="panel"><div className="panel-head"><div><div className="eyebrow">LIFE ADMINISTRATION</div><h2>Important dates</h2></div></div>{store.entries.filter(e=>['Renewal','Maintenance','Warranty'].includes(e.kind)).map(e=><div className="data-row" key={e.id}><div><strong>{e.title}</strong><small>{e.kind}</small></div><span className="mono">{fmt(e.due)}</span><span className="mono">{money(e.amount)}</span><button className="icon-button" onClick={()=>mutate(s=>({...s,entries:s.entries.filter(x=>x.id!==e.id)}))}><Trash2 size={15}/></button></div>)}{!store.entries.some(e=>['Renewal','Maintenance','Warranty'].includes(e.kind))&&<div className="empty">Add a renewal, maintenance date, or warranty to get started.</div>}</section></>;
const habitsPage=<>{title('Consistency is a quiet superpower.','Make progress through the little things you do each day.')}<div className="toolbar"><button className="primary" onClick={()=>setModal('habit')}><Plus size={16}/> New habit</button><button className="outline" onClick={()=>setModal('note')}><Plus size={16}/> New goal</button></div><div className="cards-grid">{store.habits.map(h=><section className="panel habit-card" key={h.id}><div className="panel-head"><h2>{h.title}</h2><Flame size={19} className="mint"/></div><div className="heatmap">{Array.from({length:35},(_,i)=>{const d=new Date();d.setDate(d.getDate()-34+i);const key=d.toISOString().slice(0,10);return <button title={key} aria-label={`Toggle ${h.title} on ${key}`} className={h.days.includes(key)?'active':''} key={key} onClick={()=>mutate(s=>({...s,habits:s.habits.map(x=>x.id===h.id?{...x,days:x.days.includes(key)?x.days.filter(v=>v!==key):[...x.days,key]}:x)}))}/>})}</div><div className="habit-footer"><span>{h.days.length} completed days</span><button className="outline" onClick={()=>mutate(s=>({...s,habits:s.habits.map(x=>x.id===h.id?{...x,days:x.days.includes(today())?x.days.filter(d=>d!==today()):[...x.days,today()]}:x)}))}>{h.days.includes(today())?'Undo today':'Mark today'}</button></div></section>)}</div><section className="panel"><div className="panel-head"><h2>Your goals</h2></div>{store.notes.filter(n=>n.kind==='Goal').map(n=><div className="data-row" key={n.id}><div><strong>{n.title}</strong><small>{n.body}</small></div><button className="icon-button" onClick={()=>mutate(s=>({...s,notes:s.notes.filter(x=>x.id!==n.id)}))}><Trash2 size={15}/></button></div>)}</section></>;
const notesPage=<>{title('A place for your thoughts.','Ideas, plans, and everything worth keeping.')}<div className="toolbar"><button className="primary" onClick={()=>setModal('note')}><Plus size={16}/> New note</button></div><div className="cards-grid">{store.notes.map(n=><section className="panel note-card" key={n.id}><div className="eyebrow">{n.kind.toUpperCase()}</div><h2>{n.title}</h2><p>{n.body}</p><button className="icon-button" aria-label="Delete note" onClick={()=>mutate(s=>({...s,notes:s.notes.filter(x=>x.id!==n.id)}))}><Trash2 size={15}/></button></section>)}</div></>;
const reviewPage=<>{title('Look back. Move forward.','A weekly reflection on progress, momentum, and balance.')}<div className="metrics three"><div className="metric"><div className="metric-label">COMPLETION RATE</div><div className="metric-value">{progress}%</div></div><div className="metric"><div className="metric-label">TASKS COMPLETED</div><div className="metric-value">{completed}</div></div><div className="metric"><div className="metric-label">HABITS TRACKED</div><div className="metric-value">{store.habits.length}</div></div></div><section className="panel"><div className="panel-head"><div><div className="eyebrow">WEEKLY REFLECTION</div><h2>What moved forward?</h2></div><button className="outline" onClick={()=>aiCall('review','Summarize my week')}>{busy?'Thinking…':'Generate AI review'} <Sparkles size={15}/></button></div><p>{completed} tasks completed, {overdue.length} overdue, and {store.habits.length} habits being tracked. Use the AI review for a more detailed reflection.</p>{aiOutput&&<div className="ai-result">{aiOutput}</div>}</section></>;
const aiPage=<>{title('A little help, right on time.','Let your assistant take the friction out of everyday planning.')}<section className="panel ai-panel"><div className="ai-star"><Sparkles size={25}/></div><div className="eyebrow">LIFEOS INTELLIGENCE</div><h2>What can I help you untangle?</h2><p>Paste an email, describe your day, or type a messy thought. Your assistant will help turn it into a plan.</p><textarea value={aiInput} onChange={e=>setAiInput(e.target.value)} placeholder="e.g. Pay rent Friday high, prepare for exam next week, and schedule a dentist appointment…" rows={5}/><div className="ai-actions"><button className="primary" disabled={busy} onClick={()=>aiCall('parse')}>{busy?'Working…':'Extract tasks'} <ArrowRight size={15}/></button><button className="outline" disabled={busy} onClick={()=>aiCall('breakdown')}>Break into steps</button><button className="outline" disabled={busy} onClick={()=>aiCall('suggest','What should I do now?')}>What next?</button><button className="outline" disabled={busy} onClick={()=>aiCall('reschedule','Reschedule overdue tasks')}>Reschedule advice</button></div>
{aiOutput && (
  <div className="ai-result">{aiOutput}</div>
)}

{aiPreview.length > 0 && (
  <div className="ai-preview">
    <div className="ai-preview-heading">
      <div>
        <span className="eyebrow">AI / TASK REVIEW</span>
        <h3>Ready when you are.</h3>
        <p>Edit, select, and confirm your extracted tasks.</p>
      </div>
      <span className="chip">{aiPreview.length} extracted</span>
    </div>

    {aiPreview.map(task => (
      <div className="ai-preview-card" key={task.id}>
        <div className="ai-preview-title">
          <input
            type="checkbox"
            checked={task.selected}
            aria-label={`Select ${task.title}`}
            onChange={event =>
              updateAIPreview(task.id, {
                selected: event.target.checked
              })
            }
          />

          <input
            type="text"
            aria-label="Task title"
            value={task.title}
            maxLength={200}
            onChange={event =>
              updateAIPreview(task.id, {
                title: event.target.value
              })
            }
          />

          <button
            className="icon-button"
            aria-label={`Remove ${task.title}`}
            onClick={() =>
              setAiPreview(items =>
                items.filter(item => item.id !== task.id)
              )
            }
          >
            <X size={16} />
          </button>
        </div>

        <div className="ai-preview-fields">
          <label>
            Due date
            <input
              type="date"
              value={task.due.slice(0, 10)}
              onChange={event =>
                updateAIPreview(task.id, {
                  due: event.target.value
                })
              }
            />
          </label>

          <label>
            Exact time (optional)
            <input
              type="time"
              value={
                task.due.includes('T')
                  ? task.due.split('T')[1].slice(0, 5)
                  : ''
              }
              onChange={event => {
                const date = task.due.slice(0, 10);

                updateAIPreview(task.id, {
                  due: date && event.target.value
                    ? `${date}T${event.target.value}`
                    : date
                });
              }}
            />
          </label>

          <label>
            Priority
            <select
              value={task.priority}
              onChange={event =>
                updateAIPreview(task.id, {
                  priority: event.target.value as Priority
                })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label>
            Repeat
            <select
              value={task.repeat}
              onChange={event =>
                updateAIPreview(task.id, {
                  repeat: event.target.value
                })
              }
            >
              <option value="none">Never</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>
        </div>

        {task.timeOfDay && !task.due.includes('T') && (
          <small className="ai-time-hint">
            AI understood: {task.timeOfDay}.
            Choose an exact time if needed.
          </small>
        )}
      </div>
    ))}

    <div className="ai-preview-actions">
      <button
        className="outline"
        onClick={() => setAiPreview([])}
      >
        Discard
      </button>

      <button className="primary" onClick={saveAITasks}>
        <Check size={16} />
        Add selected tasks
      </button>
    </div>
  </div>
)}
</section></>;
const settingsPage=<>{title('Make LifeOS yours.','A workspace that feels like your own.')}<section className="panel settings-panel"><h2>Appearance & preferences</h2><div className="setting-row"><div><strong>Color theme</strong><small>Choose the atmosphere of your workspace.</small></div><button className="outline" onClick={()=>setStore(s=>({...s,settings:{...s.settings,theme:s.settings.theme==='dark'?'light':'dark'}}))}>{store.settings.theme==='dark'?<Moon size={16}/>:<Sun size={16}/>} {store.settings.theme}</button></div><div className="setting-row"><div><strong>Week starts on</strong><small>Calendar preference</small></div><select value={store.settings.weekStart} onChange={e=>setStore(s=>({...s,settings:{...s.settings,weekStart:e.target.value}}))}><option value="monday">Monday</option><option value="sunday">Sunday</option></select></div><div className="setting-row"><div><strong>Dashboard widgets</strong><small>Choose what you want to see on your overview.</small></div><div className="widget-options">{['progress','weekly','upcoming','finance','habits'].map(w=><label key={w}><input type="checkbox" checked={store.settings.widgets.includes(w)} onChange={e=>setStore(s=>({...s,settings:{...s.settings,widgets:e.target.checked?[...s.settings.widgets,w]:s.settings.widgets.filter(x=>x!==w)}}))}/>{w}</label>)}</div></div></section><section className="panel settings-panel"><h2>Data & portability</h2><div className="setting-row"><div><strong>Backup your LifeOS</strong><small>Download all local data as JSON.</small></div><button className="outline" onClick={exportJSON}><Download size={15}/> Export JSON</button></div><div className="setting-row"><div><strong>Restore from backup</strong><small>Import a previously exported JSON file.</small></div><label className="outline file-label"><Upload size={15}/> Import JSON<input type="file" accept=".json" onChange={e=>importFile(e.target.files?.[0])}/></label></div><div className="setting-row"><div><strong>Export calendar</strong><small>Download all task dates as an .ics file.</small></div><button className="outline" onClick={()=>download('lifeos-calendar.ics',ics(store.tasks),'text/calendar')}><CalendarDays size={15}/> Export .ics</button></div><div className="setting-row"><div><strong>Notifications</strong><small>Allow browser alerts for upcoming tasks.</small></div><button className="outline" onClick={async()=>{if(!('Notification'in window))return notify('Notifications not supported');const p=await Notification.requestPermission();notify('Notification permission: '+p)}}><Bell size={15}/> Enable</button></div>
<div className="setting-row">
  <div>
    <strong>Brevo email reminders</strong>
    <small>
      Test email delivery to your registered LifeOS address.
    </small>
  </div>

  <button
    className="outline"
    disabled={busy || !user}
    onClick={sendBrevoTest}
  >
    <Bell size={15} />
    {busy ? 'Sending...' : 'Send test email'}
  </button>
</div>
<div className="setting-row"><div><strong>Gmail integration</strong><small>Requires Google OAuth and configured backend credentials.</small></div><button className="outline" onClick={()=>	window.location.href=apiEndpoint('/api/google/connect')}><Cloud size={15}/> Connect Gmail</button></div></section><section className="panel settings-panel"><h2>Account & cloud</h2><div className="setting-row"><div><strong>{user||'Demo workspace'}</strong><small>{user?'Signed in with Supabase':'Local-first demo mode. Connect Supabase for accounts.'}</small></div><button className="outline" onClick={()=>user?supabase?.auth.signOut().then(()=>{setUser('');localStorage.removeItem('lifeos-cloud-loaded')}):setAuth(true)}>{user?'Sign out':'Sign in'}</button></div></section></>;
const results=query.trim()?store.tasks.filter(t=>t.title.toLowerCase().includes(query.toLowerCase())).slice(0,5):[];
if (!authReady) {
  return (
    <div className="lifeos-loading">
      <div className="lifeos-loading-mark">L</div>
      <h2>Preparing your space.</h2>
      <p>Just a moment...</p>
    </div>
  );
}

return <div className="app-shell"><aside className={'sidebar '+(sidebar?'open':'')}><div className="brand"><div className="brand-mark"><span>L</span><i/></div><span>Life<span className="brand-os">OS</span><small>YOUR SPACE, SIMPLIFIED.</small></span><button className="mobile-close icon-button" onClick={()=>setSidebar(false)}><X size={20}/></button></div><div className="workspace-pill"><span className="workspace-icon"><Grid2X2 size={16}/></span><div><strong>Personal workspace</strong><small>Free plan · Your world</small></div><ChevronDown size={15}/></div><nav>{nav.map((n,i)=><div key={n.label}>{n.group&&<div className="nav-group">{n.group}</div>}<button className={'nav-link '+(page===n.label?'active':'')} onClick={()=>{setPage(n.label);setSidebar(false);setQuery('')}}><n.icon size={17} strokeWidth={1.8}/><span>{n.label}</span>{i===1&&<small>{store.tasks.filter(t=>!t.done).length}</small>}</button></div>)}</nav><div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-icon"><Sparkles size={18}/></div><strong>Make the most of today.</strong><p>A little clarity goes a long way.</p><button onClick={()=>setPage('AI assistant')}>Ask LifeOS <ArrowRight size={13}/></button></div><button
  className="profile"
  aria-expanded={accountMenuOpen}
  onClick={() => {
    setAccountMenuOpen(value => !value);
    setNotificationsOpen(false);
  }}
><span className="avatar">{user?user[0].toUpperCase():'L'}</span><span><strong>{user?user.split('@')[0]:'Your workspace'}</strong><small>{user?'Connected account':'Local demo mode'}</small></span><MoreHorizontal size={18}/></button></div></aside>{sidebar&&<div className="mobile-overlay" onClick={()=>setSidebar(false)}/>}<div className="main-wrap"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={()=>setSidebar(true)}><Menu size={21}/></button><span className="breadcrumb">WORKSPACE</span><ChevronRight size={13}/><span>{page}</span></div><div className="topbar-right"><div className="search-wrap"><Search size={16}/><input aria-label="Search all tasks" placeholder="Search your space..." value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){setPage('My tasks');setFilter('all')}}}/><kbd>⌘ K</kbd>{results.length>0&&page!=='My tasks'&&<div className="search-results">{results.map(t=><button key={t.id} onClick={()=>{setPage('My tasks');setQuery(t.title)}}>{t.title}</button>)}</div>}</div><span className={'connection '+(online?'':'offline')}>{online?<Cloud size={15}/>:<WifiOff size={15}/>}<span>{online?cloudStatus:'Offline'}</span></span><button className="icon-button" title="Toggle theme" onClick={()=>setStore(s=>({...s,settings:{...s.settings,theme:s.settings.theme==='dark'?'light':'dark'}}))}>{store.settings.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><button
  className="icon-button bell"
  title="Notifications"
  aria-label={`Notifications: ${notificationCount} pending`}
  aria-expanded={notificationsOpen}
  onClick={() => setNotificationsOpen(value => !value)}
>
  <Bell size={18} />
  {notificationCount > 0 && <i />}
</button><button
  type="button"
  className="top-avatar"
  title="Account menu"
  aria-label="Open account menu"
  aria-expanded={accountMenuOpen}
  onClick={() => {
    setAccountMenuOpen(value => !value);
    setNotificationsOpen(false);
  }}
>{user?user[0].toUpperCase():'L'}</button></div></header>
{notificationsOpen && (
  <>
    <button
      className="notification-backdrop"
      aria-label="Close notifications"
      onClick={() => setNotificationsOpen(false)}
    />

    <section className="notification-center" aria-label="Notifications">
      <div className="notification-header">
        <div>
          <span className="eyebrow">YOUR DAILY BRIEFING</span>
          <h2>Notifications</h2>
          <p>{notificationCount} pending items</p>
        </div>

        <button
          className="icon-button"
          aria-label="Close notifications"
          onClick={() => setNotificationsOpen(false)}
        >
          <X size={18} />
        </button>
      </div>

      <div className="notification-scroll">
        {notificationCount === 0 && (
          <div className="notification-empty">
            <CheckCheck size={30} />
            <h3>You're all caught up.</h3>
            <p>No overdue tasks or tasks due today.</p>
          </div>
        )}

        {([
          {
            label: 'OVERDUE',
            items: notificationTasks.overdue,
            className: 'overdue'
          },
          {
            label: 'DUE TODAY',
            items: notificationTasks.dueToday,
            className: 'today'
          }
        ]).map(group => (
          group.items.length > 0 && (
            <div key={group.label} className="notification-group">
              <div className="notification-group-title">
                <span>{group.label}</span>
                <span>{group.items.length}</span>
              </div>

              {group.items.map(task => (
                <div
                  key={task.id}
                  className={`notification-item ${group.className}`}
                >
                  <button
                    className="notification-item-main"
                    onClick={() => openNotificationTask(task)}
                  >
                    <span className="notification-dot" />

                    <span className="notification-item-text">
                      <strong>{task.title}</strong>
                      <small>
                        {task.due
                          ? new Date(
                              task.due.length === 10
                                ? task.due + 'T12:00'
                                : task.due
                            ).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              ...(task.due.includes('T')
                                ? { timeStyle: 'short' as const }
                                : {})
                            })
                          : 'No due date'}
                        {' · '}{task.priority} priority
                      </small>
                    </span>

                    <ChevronRight size={16} />
                  </button>

                  <button
                    className="notification-complete"
                    title={`Complete ${task.title}`}
                    aria-label={`Complete ${task.title}`}
                    onClick={() => toggleTask(task.id)}
                  >
                    <Check size={15} />
                  </button>
                </div>
              ))}
            </div>
          )
        ))}
      </div>

      <button
        className="notification-footer"
        onClick={() => {
          setPage('My tasks');
          setFilter('all');
          setQuery('');
          setNotificationsOpen(false);
        }}
      >
        View all tasks <ArrowRight size={15} />
      </button>
    </section>
  </>
)}

{accountMenuOpen && (
  <>
    <button
      type="button"
      className="account-menu-backdrop"
      aria-label="Close account menu"
      onClick={() => setAccountMenuOpen(false)}
    />

    <div className="account-menu">
      <div className="account-menu-header">
        <span className="account-menu-avatar">
          {user ? user[0].toUpperCase() : 'L'}
        </span>

        <div>
          <strong>
            {user ? user.split('@')[0] : 'LifeOS account'}
          </strong>
          <small>{user || 'Not signed in'}</small>
        </div>
      </div>

      <div className="account-menu-divider" />

      <button
        type="button"
        className="account-menu-item"
        onClick={() => {
          setPage('Settings');
          setAccountMenuOpen(false);
          setSidebar(false);
        }}
      >
        <Settings size={17} />
        My account & settings
        <ChevronRight size={15} />
      </button>

      <div className="account-menu-divider" />

      <button
        type="button"
        className="account-menu-item account-menu-signout"
        onClick={async () => {
          if (!supabase) return;

          setAccountMenuOpen(false);

          const { error } = await supabase.auth.signOut();

          if (error) {
            notify(error.message);
            return;
          }

          localStorage.removeItem('lifeos-cloud-loaded');
          setUser('');
          setAuth(true);
          setPage('Overview');
        }}
      >
        <ArrowRight size={17} />
        Sign out
      </button>
    </div>
  </>
)}

<main className="content">{page==='Overview'?dashboard:page==='My tasks'?tasksPage:page==='Calendar'?calendarPage():page==='Finances'?financePage:page==='Renewals & care'?carePage:page==='Habits & goals'?habitsPage:page==='Notes'?notesPage:page==='Weekly review'?reviewPage:page==='AI assistant'?aiPage:settingsPage}<footer><span>LifeOS / A little more room to live.</span><span>MADE FOR THE EVERYDAY · V1.0</span></footer></main></div>{toast&&<div className="toast"><Check size={16}/>{toast}{undo&&<button onClick={()=>{setStore(undo);setUndo(null);setToast('Undone')}}>Undo</button>}<button onClick={()=>setToast('')}><X size={14}/></button></div>}{modal&&<div className="modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="modal"><div className="modal-head"><div className="eyebrow">LIFEOS / QUICK CREATE</div><button className="icon-button" onClick={()=>setModal('')}><X size={19}/></button></div><h2>{modal==='task'?'Make it happen.':modal==='entry'?'Add a life record.':modal==='habit'?'Build a new habit.':'Capture a thought.'}</h2>{modal==='task'?<form onSubmit={e=>{e.preventDefault();addTask()}}><label>Task name<input required autoFocus value={taskDraft.title} onChange={e=>setTaskDraft({...taskDraft,title:e.target.value})} placeholder="What needs to get done?"/></label><div className="form-grid"><label>Due date & time<input type="datetime-local" value={taskDraft.due} onChange={e=>setTaskDraft({...taskDraft,due:e.target.value})}/></label><label>Priority<select value={taskDraft.priority} onChange={e=>setTaskDraft({...taskDraft,priority:e.target.value as Priority})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div><div className="form-grid"><label>Category<input value={taskDraft.category} onChange={e=>setTaskDraft({...taskDraft,category:e.target.value})}/></label><label>Repeat<select value={taskDraft.repeat} onChange={e=>setTaskDraft({...taskDraft,repeat:e.target.value})}><option value="none">Never</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label></div><label>Subtasks (one per line)<textarea rows={3} value={taskDraft.subtasks} onChange={e=>setTaskDraft({...taskDraft,subtasks:e.target.value})} placeholder="Optional checklist..."/></label><button className="primary wide" type="submit">Create task <ArrowRight size={16}/></button></form>:modal==='entry'?<form onSubmit={e=>{e.preventDefault();mutate(s=>({...s,entries:[...s.entries,{...entryDraft,id:uid(),amount:Number(entryDraft.amount)}]}),'Record added');setModal('')}}><label>Name<input required value={entryDraft.title} onChange={e=>setEntryDraft({...entryDraft,title:e.target.value})}/></label><div className="form-grid"><label>Amount (₹)<input type="number" min="0" value={entryDraft.amount} onChange={e=>setEntryDraft({...entryDraft,amount:e.target.value})}/></label><label>Due date<input type="date" value={entryDraft.due} onChange={e=>setEntryDraft({...entryDraft,due:e.target.value})}/></label></div><label>Type<select value={entryDraft.kind} onChange={e=>setEntryDraft({...entryDraft,kind:e.target.value})}>{['Bill','Expense','Subscription','Renewal','Maintenance','Warranty'].map(x=><option key={x}>{x}</option>)}</select></label><button className="primary wide">Save record</button></form>:modal==='habit'?<form onSubmit={e=>{e.preventDefault();if(!habitDraft.trim())return;mutate(s=>({...s,habits:[...s.habits,{id:uid(),title:habitDraft,days:[]}]}));setModal('');setHabitDraft('')}}><label>Habit name<input required autoFocus value={habitDraft} onChange={e=>setHabitDraft(e.target.value)} placeholder="e.g. Read every day"/></label><button className="primary wide">Create habit</button></form>:<form onSubmit={e=>{e.preventDefault();if(!notesDraft.title.trim())return;mutate(s=>({...s,notes:[...s.notes,{id:uid(),...notesDraft}]}));setModal('');setNotesDraft({title:'',body:'',kind:'Note'})}}><label>Title<input required value={notesDraft.title} onChange={e=>setNotesDraft({...notesDraft,title:e.target.value})}/></label><label>Type<select value={notesDraft.kind} onChange={e=>setNotesDraft({...notesDraft,kind:e.target.value})}><option>Note</option><option>Goal</option></select></label><label>Details<textarea rows={5} value={notesDraft.body} onChange={e=>setNotesDraft({...notesDraft,body:e.target.value})}/></label><button className="primary wide">Save</button></form>}</div></div>}{auth&&<div className="auth-screen"><div className="auth-art"><div className="auth-logo"><span className="brand-mark">L</span> LifeOS</div><div className="auth-message"><div className="eyebrow">YOUR LIFE, BEAUTIFULLY ORGANIZED.</div><h1>Make room<br/>for <em>living.</em></h1><p>One calm place for your plans, priorities, and everything in between.</p><div className="auth-benefits">
  <span>
    <Check size={14} />
    Stay focused
  </span>
  <span>
    <CalendarDays size={14} />
    Plan better
  </span>
</div></div><div className="auth-bottom">LIFEOS — A MORE INTENTIONAL EVERYDAY</div></div><div className="auth-form"><div className="auth-form-inner"><div className="eyebrow">WELCOME TO LIFEOS</div><h2>{signup?'Begin your next chapter.':'Welcome back.'}</h2><p>{signup?'Create your account to bring a little order to everyday life.':'Sign in to pick up right where you left off.'}</p><form onSubmit={e=>{e.preventDefault();handleAuth()}}><label>Email address<input type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength={6} placeholder="At least 6 characters" value={password} onChange={e=>setPassword(e.target.value)}/></label>{authError&&<div className="auth-error">{authError}</div>}<button className="primary wide" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'} <ArrowRight size={16}/></button></form><p className="auth-switch">{signup?'Already have an account?':'New to LifeOS?'} <button onClick={()=>{setSignup(!signup);setAuthError('')}}>{signup?'Sign in':'Create an account'}</button></p><div className="auth-divider">OR</div><button
  className="outline wide"
  type="button"
  disabled={busy}
  onClick={signInWithGoogle}
>
  <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.81 7.18l7.73 6C44.37 38.03 46.98 31.88 46.98 24.55z"/>
    <path fill="#FBBC05" d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.89 23.89 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.92-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
  Continue with Google
</button></div></div></div>}</div>}
