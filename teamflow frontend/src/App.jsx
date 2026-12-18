import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertCircle, ArrowUpRight, Bell, BriefcaseBusiness, Check, ChevronDown, CircleHelp, ClipboardList, FolderKanban, LayoutDashboard, LogOut, Menu, Plus, Search, Settings, Shield, Users, X, Pencil, Trash2, RefreshCw, CalendarDays, UserRound, LockKeyhole } from "lucide-react";
import { request, unwrap } from "./api.js";

const KEY = "teamflow-session";
const NAV = [
  ["Dashboard", LayoutDashboard], ["Projects", FolderKanban], ["Tasks", ClipboardList],
  ["Team", Users], ["Activity", Activity], ["Profile / Settings", Settings]
];
const today = () => new Date().toISOString().slice(0,10);
const blankProject = { projectName:"", description:"", startDate:today(), originalDeadline:"", currentDeadline:"", status:"Not Started" };
const blankTask = { title:"", description:"", assignedTo:"", priority:"Medium", status:"To Do", originalDeadline:"", currentDeadline:"", projectId:"" };
const blankUser = { name:"", email:"", password:"", role:"Team Member", designation:"" };
const idOf = (x) => String(x?._id || x?.id || "");
const nameOf = (x) => typeof x === "string" ? x : x?.name || x?.title || "—";
const dateText = (d) => d ? new Date(d).toLocaleDateString() : "—";
const statusClass = (s="") => s.toLowerCase().replaceAll(" ","-");
const initialSession = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } };

function Modal({ title, onClose, children }) {
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="modal"><header><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={18}/></button></header>{children}</section></div>;
}
function Field({ label, children }) { return <label className="field"><span>{label}</span>{children}</label>; }
function Stat({ label, value, icon:Icon, tone="violet" }) { return <article className="stat"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div><span>{label}</span><strong>{value}</strong></div></article>; }
function Empty({ text }) { return <div className="empty"><FolderKanban size={28}/><b>{text}</b><span>When data is added, it will appear here.</span></div>; }

export default function App() {
  const [session,setSession] = useState(initialSession);
  const [authForm,setAuthForm] = useState({email:"",password:""});
  const [page,setPage] = useState("Dashboard");
  const [mobileNav,setMobileNav] = useState(false);
  const [users,setUsers] = useState([]);
  const [projects,setProjects] = useState([]);
  const [tasks,setTasks] = useState([]);
  const [logs,setLogs] = useState([]);
  const [members,setMembers] = useState([]);
  const [myMemberships,setMyMemberships] = useState([]);
  const [comments,setComments] = useState([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [query,setQuery] = useState("");
  const [modal,setModal] = useState(null);
  const [form,setForm] = useState({});
  const [saving,setSaving] = useState(false);
  const [selectedProject,setSelectedProject] = useState("");
  const [profileForm,setProfileForm] = useState({name:"",email:"",designation:""});
  const [passwordForm,setPasswordForm] = useState({currentPassword:"",newPassword:""});
  const token = session?.token;
  const user = session?.user || {};
  const role = user.role || "Team Member";
  const isAdmin = role === "Admin";
  const isPM = role === "Project Manager";
  const canManage = isPM;

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [p,t,l] = await Promise.all([
        request("/api/projects",{token}), request("/api/tasks",{token}),
        request("/api/activity-logs",{token}).catch(()=>({data:[]})),
      ]);
      setProjects(unwrap(p)); setTasks(unwrap(t)); setLogs(unwrap(l));
      const u=await request("/api/users");
      const activeUsers=unwrap(u).filter(x=>x.isActive!==false);
      setUsers(activeUsers);
      if (role === "Team Member") {
        const membershipResponse=await request(`/api/project-members/member/${idOf(user)}`).catch(()=>({data:[]}));
        setMyMemberships(unwrap(membershipResponse).filter(m=>m.isActive!==false));
      } else setMyMemberships([]);
      setProfileForm({name:user.name||"",email:user.email||"",designation:user.designation||""});
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  },[token,role,user._id,user.id,user.name,user.email,user.designation]);

  useEffect(()=>{load()},[load]);
  useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(t)}},[notice]);

  const visibleProjects = useMemo(()=>projects.filter(p=>{
    if (isPM) return idOf(p.projectManager)===idOf(user) || p.projectManager?.email===user.email;
    if (role === "Team Member") return myMemberships.some(m=>idOf(m.projectId)===idOf(p));
    return true;
  }),[projects,isPM,role,user,myMemberships]);
  const visibleTasks = useMemo(()=>{
    let list=tasks;
    if(isPM) list=list.filter(t=>visibleProjects.some(p=>idOf(p)===idOf(t.projectId)));
    if(role === "Team Member") list=list.filter(t=>idOf(t.assignedTo)===idOf(user));
    const q=query.toLowerCase();
    return list.filter(t=>!q || [t.title,t.description,t.status,t.priority].some(v=>String(v||"").toLowerCase().includes(q)));
  },[tasks,isPM,role,user,visibleProjects,query]);
  const visibleUsers = useMemo(()=>users.filter(u=>u.isActive!==false && u.role!=="Admin"),[users]);
  const stats = {projects:visibleProjects.length,tasks:visibleTasks.length,completed:visibleTasks.filter(t=>t.status==="Completed").length,overdue:visibleTasks.filter(t=>t.status!=="Completed"&&t.currentDeadline&&new Date(t.currentDeadline)<new Date()).length};

  async function login(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const r=await request("/api/users");
      const account=unwrap(r).find(x=>x.email.toLowerCase()===authForm.email.toLowerCase() && x.isActive!==false);
      if(!account) throw new Error("No active account found for this email. Create an account through the backend first.");
      const next={token:null,user:account}; localStorage.setItem(KEY,JSON.stringify(next)); setSession(next); setNotice("Preview session started. The current backend does not verify passwords.");
    } catch(e){setError(e.message)} finally{setSaving(false)}
  }
  function logout(){localStorage.removeItem(KEY);setSession(null);setPage("Dashboard");}
  async function saveEntity(e) {
    e.preventDefault(); setSaving(true);
    try {
      const cfg={token,method:modal.id?"PUT":"POST",body:JSON.stringify(modal.type==="project"?{...form,projectManager:idOf(user)}:modal.type==="task"?{...form,createdBy:idOf(user)}:form)};
      if(modal.type==="project") await request(`/api/projects${modal.id?"/"+modal.id:""}`,cfg);
      if(modal.type==="task") await request(`/api/tasks${modal.id?"/"+modal.id:""}`,cfg);
      if(modal.type==="user") await request("/api/users",cfg);
      if(modal.type==="member") await request("/api/project-members",cfg);
      setModal(null); setNotice("Changes saved."); await load();
    } catch(e){setNotice(e.message)} finally{setSaving(false)}
  }
  async function remove(type,id) {
    if(!window.confirm("Are you sure you want to continue?")) return;
    try { await request(`/api/${type}/${id}`,{method:"DELETE",token}); setNotice("Item removed."); await load(); }
    catch(e){setNotice(e.message)}
  }
  async function openProject(p) {
    setSelectedProject(idOf(p));
    try { const r=await request(`/api/project-members/${idOf(p)}`,{token}); setMembers(unwrap(r)); } catch {setMembers([])}
    setPage("Project details");
  }
  async function loadComments(task) {
    try { const r=await request(`/api/task-comments/${idOf(task)}`,{token}); setComments(unwrap(r)); setModal({type:"comments",task}); }
    catch(e){setNotice(e.message)}
  }
  async function addComment(e) {
    e.preventDefault();
    try { await request("/api/task-comments",{method:"POST",token,body:JSON.stringify({taskId:modal.task._id,userId:idOf(user),comment:form.comment})}); setForm({}); await loadComments(modal.task); setNotice("Comment added."); }
    catch(e){setNotice(e.message)}
  }
  async function changePassword(e) {
    e.preventDefault();
    try { await Promise.reject(new Error("Password change is not available: the current backend has no authentication/password endpoint.")); setPasswordForm({currentPassword:"",newPassword:""}); setNotice("Password updated."); }
    catch(e){setNotice(e.message)}
  }
  async function saveProfile(e) {
    e.preventDefault();
    try { await Promise.reject(new Error("Profile editing is not enabled here because the current API has no authenticated self-profile permission.")); setNotice("Profile update submitted. If the API restricts this route to Admin, ask the backend owner to add a self-profile endpoint."); }
    catch(e){setNotice(e.message)}
  }
  function create(type, defaults) { setForm(defaults); setModal({type}); }
  function edit(type,item) { setForm({...item,projectId:idOf(item.projectId),assignedTo:idOf(item.assignedTo),projectManager:idOf(item.projectManager)}); setModal({type,id:idOf(item)}); }

  if(!session) return <div className="login-screen"><div className="login-card"><div className="brand-mark"><FolderKanban/></div><p className="eyebrow">TEAM WORKSPACE</p><h1>Welcome to TeamFlow</h1><p className="muted">Choose your existing account to preview the workspace. Password verification is not available in the current backend.</p>{error&&<div className="alert"><AlertCircle size={17}/>{error}</div>}<form onSubmit={login}><Field label="Email"><input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/></Field><button className="primary full" disabled={saving}>{saving?"Signing in…":"Open workspace"}</button></form><p className="tiny">Preview only: this does not authenticate or protect API access.</p></div></div>;

  const title = page==="Dashboard"?"Dashboard":page;
  const activeProject=projects.find(p=>idOf(p)===selectedProject);
  return <div className="shell">
    <aside className={`sidebar ${mobileNav?"show":""}`}><div className="brand"><div className="brand-mark small"><FolderKanban size={20}/></div><span>team<span>flow</span></span><button className="mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div><div className="workspace-label">WORKSPACE</div><nav>{NAV.filter(([n])=>n!=="Team"||isAdmin||isPM).map(([n,Icon])=><button key={n} className={page===n?"active":""} onClick={()=>{setPage(n);setMobileNav(false)}}><Icon size={18}/>{n}</button>)}</nav><div className="sidebar-bottom"><div className="help"><CircleHelp size={17}/><span>Need help?<small>Manage your workspace</small></span></div><button className="logout" onClick={logout}><LogOut size={17}/>Sign out</button></div></aside>
    {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main"><header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{title}</b></div><div className="top-actions"><button className="icon-btn" title="Refresh" onClick={load}><RefreshCw size={18}/></button><div className="user-chip"><div className="avatar">{(user.name||"U").slice(0,1).toUpperCase()}</div><span>{user.name}<small>{role}</small></span><ChevronDown size={15}/></div></div></header>
      <div className="content"><div className="page-heading"><div><p className="eyebrow">{role.toUpperCase()} WORKSPACE</p><h1>{page==="Dashboard"?"Welcome, "+(user.name||"") : title}</h1><p className="muted">{page==="Dashboard"?"Here’s an overview of your work today.":"Manage your workspace and keep work moving."}</p></div>{canManage&&page==="Projects"&&<button className="primary" onClick={()=>create("project",blankProject)}><Plus size={17}/>New project</button>}{canManage&&page==="Tasks"&&<button className="primary" onClick={()=>create("task",blankTask)}><Plus size={17}/>New task</button>}{isAdmin&&page==="Team"&&<button className="primary" onClick={()=>create("user",blankUser)}><Plus size={17}/>Add member</button>}</div>
      {error&&<div className="alert"><AlertCircle size={17}/>{error}<button onClick={load}>Retry</button></div>}
      {loading&&<div className="loading"><span className="spinner"/>Loading workspace…</div>}
      {!loading&&page==="Dashboard"&&<><div className="stats-grid"><Stat label="Projects" value={stats.projects} icon={BriefcaseBusiness}/><Stat label="Total tasks" value={stats.tasks} icon={ClipboardList} tone="blue"/><Stat label="Completed tasks" value={stats.completed} icon={Check} tone="green"/><Stat label="Overdue tasks" value={stats.overdue} icon={AlertCircle} tone="orange"/></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h2>Recent projects</h2><p>Your active project workspace</p></div><button className="text-btn" onClick={()=>setPage("Projects")}>View all <ArrowUpRight size={15}/></button></div>{visibleProjects.slice(0,5).map(p=><button className="project-row" key={idOf(p)} onClick={()=>openProject(p)}><div className="project-icon"><FolderKanban size={18}/></div><div className="grow"><b>{p.projectName}</b><small>{dateText(p.currentDeadline)} deadline</small></div><span className={`pill ${statusClass(p.status)}`}>{p.status}</span></button>)}{!visibleProjects.length&&<Empty text="No projects yet"/>}</section><section className="panel"><div className="panel-head"><div><h2>My task list</h2><p>Tasks that need your attention</p></div><button className="text-btn" onClick={()=>setPage("Tasks")}>View all <ArrowUpRight size={15}/></button></div>{visibleTasks.slice(0,5).map(t=><div className="task-row" key={idOf(t)}><div className="task-dot"/><div className="grow"><b>{t.title}</b><small>{nameOf(t.projectId)} · Due {dateText(t.currentDeadline)}</small></div><span className={`pill ${statusClass(t.status)}`}>{t.status}</span></div>)}{!visibleTasks.length&&<Empty text="No tasks assigned"/>}</section></div></>}
      {!loading&&page==="Projects"&&<section className="panel"><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="Search projects…" value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="project-grid">{visibleProjects.filter(p=>!query||p.projectName?.toLowerCase().includes(query.toLowerCase())).map(p=><article className="project-card" key={idOf(p)}><div className="card-top"><div className="project-icon"><FolderKanban/></div><span className={`pill ${statusClass(p.status)}`}>{p.status}</span></div><h3>{p.projectName}</h3><p>{p.description||"No description provided."}</p><div className="project-meta"><span><CalendarDays size={14}/>Due {dateText(p.currentDeadline)}</span><span><UserRound size={14}/>{nameOf(p.projectManager)}</span></div><div className="card-actions"><button className="secondary" onClick={()=>openProject(p)}>Open project</button>{canManage&&<><button className="icon-btn" onClick={()=>edit("project",p)}><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>remove("projects",idOf(p))}><Trash2 size={16}/></button></>}</div></article>)}{!visibleProjects.length&&<Empty text="No projects found"/>}</div></section>}
      {!loading&&page==="Tasks"&&<section className="panel"><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="Search tasks…" value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="table-wrap"><table><thead><tr><th>Task</th><th>Project</th><th>Assignee</th><th>Priority</th><th>Status</th><th>Deadline</th><th>Actions</th></tr></thead><tbody>{visibleTasks.map(t=><tr key={idOf(t)}><td><b>{t.title}</b><small>{t.description}</small></td><td>{nameOf(t.projectId)}</td><td>{nameOf(t.assignedTo)}</td><td><span className={`priority ${statusClass(t.priority)}`}>{t.priority}</span></td><td><select value={t.status} onChange={async e=>{try{await request(`/api/tasks/${idOf(t)}`,{method:"PUT",token,body:JSON.stringify({status:e.target.value})});await load()}catch(err){setNotice(err.message)}}}><option>To Do</option><option>In Progress</option><option>Completed</option></select></td><td>{dateText(t.currentDeadline)}</td><td className="actions"><button className="icon-btn" title="Comments" onClick={()=>loadComments(t)}><Activity size={16}/></button>{canManage&&<><button className="icon-btn" onClick={()=>edit("task",t)}><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>remove("tasks",idOf(t))}><Trash2 size={16}/></button></>}</td></tr>)}</tbody></table>{!visibleTasks.length&&<Empty text="No tasks found"/>}</div></section>}
      {!loading&&page==="Team"&&<section className="panel"><div className="panel-head"><div><h2>Team members</h2><p>Active accounts in your workspace</p></div></div><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Designation</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visibleUsers.map(u=><tr key={idOf(u)}><td><b>{u.name}</b></td><td>{u.email}</td><td>{u.role}</td><td>{u.designation||"—"}</td><td><span className="pill completed">Active</span></td><td><button className="icon-btn danger" onClick={()=>remove("users",idOf(u))}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{!visibleUsers.length&&<Empty text="No team members loaded"/>}</div></section>}
      {!loading&&page==="Project details"&&activeProject&&<><button className="text-btn back" onClick={()=>setPage("Projects")}>← Back to projects</button><section className="panel detail-head"><div><span className={`pill ${statusClass(activeProject.status)}`}>{activeProject.status}</span><h2>{activeProject.projectName}</h2><p>{activeProject.description}</p></div>{canManage&&<button className="primary" onClick={()=>create("task",{...blankTask,projectId:selectedProject})}><Plus size={16}/>Add task</button>}</section><div className="detail-grid"><section className="panel"><div className="panel-head"><h2>Project tasks</h2></div>{tasks.filter(t=>idOf(t.projectId)===selectedProject).map(t=><div className="task-row"><div className="grow"><b>{t.title}</b><small>{nameOf(t.assignedTo)} · {dateText(t.currentDeadline)}</small></div><span className={`pill ${statusClass(t.status)}`}>{t.status}</span><button className="icon-btn" onClick={()=>loadComments(t)}><Activity size={16}/></button></div>)}</section><section className="panel"><div className="panel-head"><h2>Project team</h2>{canManage&&<button className="icon-btn" onClick={()=>create("member",{projectId:selectedProject,userId:""})}><Plus size={16}/></button>}</div>{members.map(m=><div className="member-row"><div className="avatar">{nameOf(m.userId).slice(0,1)}</div><span>{nameOf(m.userId)}</span></div>)}{!members.length&&<Empty text="No members added"/>}</section></div></>}
      {!loading&&page==="Activity"&&<section className="panel"><div className="panel-head"><h2>Recent activity</h2></div>{logs.map((l,i)=><div className="activity-row" key={idOf(l)||i}><div className="activity-icon"><Activity size={16}/></div><div className="grow"><b>{l.action||l.description||"Workspace activity"}</b><small>{nameOf(l.userId)} · {dateText(l.createdAt)}</small></div></div>)}{!logs.length&&<Empty text="No activity recorded"/>}</section>}
      {!loading&&page==="Profile / Settings"&&<div className="settings-grid"><section className="panel"><div className="panel-head"><h2>Personal profile</h2></div><form onSubmit={saveProfile}><Field label="Full name"><input value={profileForm.name} onChange={e=>setProfileForm({...profileForm,name:e.target.value})}/></Field><Field label="Email address"><input value={profileForm.email} disabled/></Field><Field label="Designation"><input value={profileForm.designation} onChange={e=>setProfileForm({...profileForm,designation:e.target.value})}/></Field><button className="primary">Save profile</button></form></section><section className="panel"><div className="panel-head"><h2>Change password</h2></div><form onSubmit={changePassword}><Field label="Current password"><input type="password" required value={passwordForm.currentPassword} onChange={e=>setPasswordForm({...passwordForm,currentPassword:e.target.value})}/></Field><Field label="New password"><input type="password" minLength="8" required value={passwordForm.newPassword} onChange={e=>setPasswordForm({...passwordForm,newPassword:e.target.value})}/></Field><button className="primary"><LockKeyhole size={16}/>Update password</button></form></section></div>}
      </div>
    </main>
    {notice&&<div className="toast"><Check size={17}/>{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    {modal&&<Modal title={modal.type==="comments"?"Task discussion":modal.id?"Edit "+modal.type:"Create "+modal.type} onClose={()=>setModal(null)}>
      {modal.type==="comments"?<><div className="comment-list">{comments.map(c=><div className="comment"><b>{nameOf(c.userId)}</b><p>{c.comment}</p><small>{dateText(c.createdAt)}</small></div>)}{!comments.length&&<Empty text="No comments yet"/>}</div><form onSubmit={addComment}><Field label="Add a comment"><textarea required value={form.comment||""} onChange={e=>setForm({...form,comment:e.target.value})}/></Field><button className="primary">Post comment</button></form></>:<form onSubmit={saveEntity}>
      {modal.type==="project"&&<><Field label="Project name"><input required value={form.projectName||""} onChange={e=>setForm({...form,projectName:e.target.value})}/></Field><Field label="Description"><textarea value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})}/></Field><div className="form-grid"><Field label="Start date"><input type="date" value={String(form.startDate||"").slice(0,10)} onChange={e=>setForm({...form,startDate:e.target.value})}/></Field><Field label="Deadline"><input type="date" required value={String(form.originalDeadline||"").slice(0,10)} onChange={e=>setForm({...form,originalDeadline:e.target.value,currentDeadline:e.target.value})}/></Field></div><Field label="Status"><select value={form.status||"Not Started"} onChange={e=>setForm({...form,status:e.target.value})}><option>Not Started</option><option>In Progress</option><option>Completed</option></select></Field></>}
      {modal.type==="task"&&<><Field label="Task title"><input required value={form.title||""} onChange={e=>setForm({...form,title:e.target.value})}/></Field><Field label="Description"><textarea value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})}/></Field><Field label="Project"><select required value={form.projectId||""} onChange={e=>setForm({...form,projectId:e.target.value})}><option value="">Select project</option>{visibleProjects.map(p=><option value={idOf(p)}>{p.projectName}</option>)}</select></Field><Field label="Assign to"><select required value={form.assignedTo||""} onChange={e=>setForm({...form,assignedTo:e.target.value})}><option value="">Select team member</option>{users.filter(u=>u.role==="Team Member"&&u.isActive!==false).map(u=><option value={idOf(u)}>{u.name}</option>)}</select></Field><div className="form-grid"><Field label="Priority"><select value={form.priority||"Medium"} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></Field><Field label="Status"><select value={form.status||"To Do"} onChange={e=>setForm({...form,status:e.target.value})}><option>To Do</option><option>In Progress</option><option>Completed</option></select></Field></div><Field label="Deadline"><input type="date" value={String(form.originalDeadline||"").slice(0,10)} onChange={e=>setForm({...form,originalDeadline:e.target.value,currentDeadline:e.target.value})}/></Field></>}
      {modal.type==="user"&&<><Field label="Full name"><input required value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></Field><Field label="Email"><input type="email" required value={form.email||""} onChange={e=>setForm({...form,email:e.target.value})}/></Field><Field label="Initial password"><input type="password" required minLength="8" value={form.password||""} onChange={e=>setForm({...form,password:e.target.value})}/></Field><Field label="Role"><select value={form.role||"Team Member"} onChange={e=>setForm({...form,role:e.target.value})}><option>Project Manager</option><option>Team Member</option></select></Field><Field label="Designation"><input value={form.designation||""} onChange={e=>setForm({...form,designation:e.target.value})}/></Field></>}
      {modal.type==="member"&&<><Field label="Team member"><select required value={form.userId||""} onChange={e=>setForm({...form,userId:e.target.value})}><option value="">Select member</option>{users.filter(u=>u.role==="Team Member"&&u.isActive!==false).map(u=><option value={idOf(u)}>{u.name}</option>)}</select></Field><input type="hidden" value={selectedProject}/></>}
      <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setModal(null)}>Cancel</button><button className="primary" disabled={saving}>{saving?"Saving…":"Save changes"}</button></div>
    </form>}</Modal>}
  </div>;
}
