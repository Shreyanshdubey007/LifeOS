export type Priority='high'|'medium'|'low';
export type Task={id:string;title:string;due:string;priority:Priority;done:boolean;category:string;subtasks:string[];repeat:string;created:string};
export type Entry={id:string;title:string;amount:number;due:string;kind:string;paid?:boolean};
export type Habit={id:string;title:string;days:string[]};
export type Note={id:string;title:string;body:string;kind:string};
export type Store={tasks:Task[];entries:Entry[];habits:Habit[];notes:Note[];settings:{theme:'dark'|'light';widgets:string[];weekStart:string;dateFormat:string};};
const day=(offset:number)=>{const d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)};
export const seed:Store={tasks:[
{id:'t1',title:'Review project milestones',due:day(0)+'T10:30',priority:'high',done:false,category:'Work',subtasks:['Review outstanding items','Send update'],repeat:'none',created:day(-2)},
{id:'t2',title:'Pay electricity bill',due:day(0)+'T18:00',priority:'high',done:false,category:'Finance',subtasks:[],repeat:'monthly',created:day(-3)},
{id:'t3',title:'Morning movement',due:day(0)+'T07:30',priority:'medium',done:true,category:'Personal',subtasks:[],repeat:'daily',created:day(-1)},
{id:'t4',title:'Book annual health check',due:day(2)+'T11:00',priority:'medium',done:false,category:'Personal',subtasks:[],repeat:'yearly',created:day(-4)},
{id:'t5',title:'Renew domain subscription',due:day(-2)+'T12:00',priority:'high',done:false,category:'Renewals',subtasks:[],repeat:'yearly',created:day(-8)},
{id:'t6',title:'Organize study notes',due:day(3)+'T16:00',priority:'low',done:false,category:'Learning',subtasks:['Sort chapters','Create summaries'],repeat:'none',created:day(-2)}
],entries:[{id:'e1',title:'Electricity',amount:1840,due:day(0),kind:'Bill'},{id:'e2',title:'Music subscription',amount:119,due:day(5),kind:'Subscription'},{id:'e3',title:'Cloud storage',amount:130,due:day(8),kind:'Subscription'},{id:'e4',title:'Vehicle service',amount:2500,due:day(15),kind:'Maintenance'},{id:'e5',title:'Passport renewal',amount:1500,due:day(60),kind:'Renewal'},{id:'e6',title:'Laptop warranty',amount:0,due:day(90),kind:'Warranty'}],habits:[{id:'h1',title:'Read 20 minutes',days:[day(-4),day(-3),day(-2),day(-1)]},{id:'h2',title:'Drink enough water',days:[day(-5),day(-4),day(-2),day(-1),day(0)]},{id:'h3',title:'Daily reflection',days:[day(-3),day(-1)]}],notes:[{id:'n1',title:'A little more intentional',body:'Focus on what matters today. Keep the small promises to yourself.',kind:'Note'},{id:'n2',title:'Quarterly goals',body:'Finish the project, establish a consistent routine, and review monthly expenses.',kind:'Goal'}],settings:{theme:'dark',widgets:['progress','weekly','upcoming','finance','habits'],weekStart:'monday',dateFormat:'dd MMM yyyy'}};
export const uid=()=>crypto.randomUUID();
export const today=()=>new Date().toISOString().slice(0,10);
export function load():Store{try{const s=localStorage.getItem('lifeos-store');return s?JSON.parse(s):seed}catch{return seed}}
export function download(name:string,content:string,type='application/json'){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
export function ics(tasks:Task[]){const escape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//LifeOS//EN\r\n'+tasks.map(t=>`BEGIN:VEVENT\r\nUID:${t.id}@lifeos\r\nDTSTART:${t.due.replace(/[-:]/g,'').replace('T','T')}00\r\nSUMMARY:${escape(t.title)}\r\nEND:VEVENT\r\n`).join('')+'END:VCALENDAR\r\n'}

/** Advance a repeating task only after its current occurrence is completed. */
export function nextOccurrence(due:string,repeat:string):string|null{
 if(!['daily','weekly','monthly','yearly'].includes(repeat))return null;
 const [date,time='18:00']=due.split('T');const [y,m,day]=date.split('-').map(Number);
 if(!y||!m||!day)return null;
 const d=new Date(y,m-1,day);
 if(repeat==='daily')d.setDate(d.getDate()+1);
 if(repeat==='weekly')d.setDate(d.getDate()+7);
 if(repeat==='monthly'){const target=m;d.setDate(1);d.setMonth(target);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));}
 if(repeat==='yearly'){d.setDate(1);d.setFullYear(y+1);d.setMonth(m-1);d.setDate(Math.min(day,new Date(y+1,m,0).getDate()));}
 const pad=(n:number)=>String(n).padStart(2,'0');return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${time}`;
}
