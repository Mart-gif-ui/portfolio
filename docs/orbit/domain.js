export const STATUSES={queue:'В очереди',doing:'В работе',review:'На проверке',done:'Готово'};
export const PRIORITIES={high:'Высокий',normal:'Обычный',low:'Низкий'};
export function selectTasks(tasks,{query='',project='',status=''}={}){const needle=query.trim().toLocaleLowerCase('ru');return tasks.filter(t=>(!project||t.project_id===project)&&(!status||t.status===status)&&t.title.toLocaleLowerCase('ru').includes(needle))}
export function metrics(tasks,projects){return{projects:projects.length,tasks:tasks.filter(t=>t.status!=='done').length,done:tasks.filter(t=>t.status==='done').length,review:tasks.filter(t=>t.status==='review').length}}
export function projectProgress(tasks,id){const rows=tasks.filter(t=>t.project_id===id);return rows.length?Math.round(rows.filter(t=>t.status==='done').length/rows.length*100):0}
export function moveTask(tasks,id,status){if(!Object.hasOwn(STATUSES,status))throw new Error('Invalid status');return tasks.map(t=>t.id===id?{...t,status}:t)}
