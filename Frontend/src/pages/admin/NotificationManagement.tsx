import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const TYPES = ["RESULT_AVAILABLE","APPOINTMENT_REMINDER","TEST_SCHEDULED","ACCOUNT_VERIFICATION","URGENT_RESULT","SYSTEM_ALERT"];
const ROLES = ["ALL","PATIENT","LAB_TECHNICIAN","HEALTHCARE_PROVIDER","SYSTEM_ADMIN"];
const TEMPLATES = [
  { name:"Result Ready",       title:"Your Test Results Are Ready",          message:"Your laboratory test results are now available. Please log in to view them.",  type:"RESULT_AVAILABLE" },
  { name:"Appointment Reminder",title:"Appointment Reminder",                message:"You have an upcoming appointment. Please arrive 15 minutes early.",            type:"APPOINTMENT_REMINDER" },
  { name:"Urgent Result",      title:"URGENT: Critical Test Result",         message:"A critical test result requires your immediate attention. Please contact us.", type:"URGENT_RESULT" },
  { name:"Account Verified",   title:"Account Verified Successfully",        message:"Your LabLink account has been verified. You can now access all features.",     type:"ACCOUNT_VERIFICATION" },
  { name:"System Alert",       title:"System Maintenance Notice",            message:"LabLink will undergo scheduled maintenance. Services may be briefly unavailable.", type:"SYSTEM_ALERT" },
];

const sb = (s: string): React.CSSProperties => {
  const m: Record<string,React.CSSProperties> = {
    RESULT_AVAILABLE:    { background:"rgba(20,70,40,0.55)", color:"#fff" },
    APPOINTMENT_REMINDER:{ background:"rgba(20,40,100,0.55)", color:"#fff" },
    URGENT_RESULT:       { background:"rgba(100,20,20,0.55)", color:"#fff" },
    ACCOUNT_VERIFICATION:{ background:"rgba(80,55,10,0.55)", color:"#fff" },
    SYSTEM_ALERT:        { background:"#f5eef8", color:"#6c3483" },
    TEST_SCHEDULED:      { background:"rgba(20,40,100,0.55)", color:"#fff" },
    PASSWORD_RESET:      { background:"rgba(80,55,10,0.55)", color:"#fff" },
  };
  return { ...m[s] ?? { background:"rgba(40,50,70,0.55)", color:"#fff" }, borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 };
};
const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };
const lbl: React.CSSProperties = { display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 };
const PAGE = 10;

const MOCK_NOTIFS = [
  { id:1, userId:1, title:"Test Results Available", message:"Your CBC results are ready.", type:"RESULT_AVAILABLE", isRead:true,  isSent:true,  createdAt:new Date().toISOString(), user:{firstName:"Alice",lastName:"Mugisha"} },
  { id:2, userId:2, title:"Appointment Reminder",   message:"You have an appointment tomorrow.", type:"APPOINTMENT_REMINDER", isRead:false, isSent:true, createdAt:new Date(Date.now()-3600000).toISOString(), user:{firstName:"Bob",lastName:"Nkurunziza"} },
  { id:3, userId:3, title:"URGENT: Critical Result", message:"Critical glucose level detected.", type:"URGENT_RESULT", isRead:false, isSent:true, createdAt:new Date(Date.now()-7200000).toISOString(), user:{firstName:"Carol",lastName:"Uwimana"} },
];

export default function NotificationManagement() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [showSend, setShowSend] = useState(false);
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendForm, setSendForm] = useState({ userId:"", title:"", message:"", type:"SYSTEM_ALERT" });
  const [broadForm, setBroadForm] = useState({ title:"", message:"", type:"SYSTEM_ALERT", targetRole:"PATIENT" });

  const load = async () => {
    setLoading(true);
    try { const r = await adminAPI.getAllNotifications(); setNotifs(r.data?.data?.length ? r.data.data : MOCK_NOTIFS); }
    catch { setNotifs(MOCK_NOTIFS); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search, typeFilter]);

  const filtered = notifs.filter(n => {
    const q = search.toLowerCase();
    const name = n.user ? `${n.user.firstName} ${n.user.lastName}`.toLowerCase() : "";
    return (!q || n.title?.toLowerCase().includes(q) || name.includes(q)) && (typeFilter==="ALL" || n.type===typeFilter);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const paged = filtered.slice((page-1)*PAGE, page*PAGE);

  const stats = { total:notifs.length, sent:notifs.filter(n=>n.isSent).length, unread:notifs.filter(n=>!n.isRead).length, urgent:notifs.filter(n=>n.type==="URGENT_RESULT").length };

  const applyTemplate = (t: typeof TEMPLATES[0], isBroadcast: boolean) => {
    if (isBroadcast) setBroadForm(f=>({...f, title:t.title, message:t.message, type:t.type}));
    else setSendForm(f=>({...f, title:t.title, message:t.message, type:t.type}));
  };

  const handleSend = async () => {
    if (!sendForm.userId||!sendForm.title||!sendForm.message) { toast.error("Fill all fields"); return; }
    setSubmitting(true);
    try { await adminAPI.sendNotification(Number(sendForm.userId), sendForm.title, sendForm.message, sendForm.type); toast.success("Notification sent."); setShowSend(false); setSendForm({userId:"",title:"",message:"",type:"SYSTEM_ALERT"}); load(); }
    catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  const handleBroadcast = async () => {
    if (!broadForm.title||!broadForm.message) { toast.error("Fill all fields"); return; }
    setSubmitting(true);
    try { const r = await adminAPI.broadcastNotification(broadForm.title, broadForm.message, broadForm.type, broadForm.targetRole); toast.success(r.data?.message ?? "Broadcast sent."); setShowBroadcast(false); setBroadForm({title:"",message:"",type:"SYSTEM_ALERT",targetRole:"PATIENT"}); load(); }
    catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div style={{ marginBottom:20 }}>
          <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Notification Management</h1>
          <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>Send, broadcast and manage all system notifications.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[{label:"Total Sent",bg:"#2E4A5F",v:stats.total},{label:"Delivered",bg:"rgba(20,70,40,0.55)",v:stats.sent},{label:"Unread",bg:"rgba(100,50,10,0.55)",v:stats.unread},{label:"Urgent",bg:"#fff",v:stats.urgent}].map(s=>(
            <div key={s.label} style={{ background:s.bg, color:"#fff", borderRadius:12, padding:"12px 14px", textAlign:"center" }}>
              <div style={{ fontSize:24, fontWeight:900 }}>{s.v}</div>
              <div style={{ fontSize:10, fontWeight:700, opacity:0.85, marginTop:2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        <div style={{ ...card, marginBottom:16, padding:14 }}>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <input type="text" placeholder="Search by title or patient..." value={search} onChange={e=>setSearch(e.target.value)} style={{ ...inp, flex:1 }} />
              <select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)} style={{ ...inp, minWidth:180 }}>
                <option value="ALL">All Types</option>
                {TYPES.map(t=><option key={t} value={t}>{t.replace("_"," ")}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button style={btnS} onClick={()=>setShowSend(true)}>Send to User</button>
              <button style={btnP} onClick={()=>setShowBroadcast(true)}>Broadcast</button>
            </div>
          </div>
        </div>

        <div style={{ ...card, padding:0, overflow:"hidden" }}>
          {loading ? <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>Loading...</div> : paged.length===0 ? <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>No notifications found.</div> : (
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>{["Recipient","Title","Type","Read","Sent","Date"].map(h=><th key={h} style={{ padding:"11px 13px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>)}</tr></thead>
                <tbody>
                  {paged.map((n:any,i:number)=>(
                    <tr key={n.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                      <td style={{ padding:"10px 13px", fontWeight:700, color:"#2E4A5F" }}>{n.user ? `${n.user.firstName} ${n.user.lastName}` : `User #${n.userId}`}</td>
                      <td style={{ padding:"10px 13px", color:"#2E4A5F" }}>{n.title}</td>
                      <td style={{ padding:"10px 13px" }}><span style={sb(n.type)}>{n.type?.replace("_"," ")}</span></td>
                      <td style={{ padding:"10px 13px" }}><span style={{ ...sb(n.isRead?"RESULT_AVAILABLE":"URGENT_RESULT") }}>{n.isRead?"Yes":"No"}</span></td>
                      <td style={{ padding:"10px 13px" }}><span style={{ ...sb(n.isSent?"RESULT_AVAILABLE":"APPOINTMENT_REMINDER") }}>{n.isSent?"Yes":"No"}</span></td>
                      <td style={{ padding:"10px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(n.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && filtered.length>0 && (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 20px", borderTop:"1px solid #C8DFF0", background:"rgba(30,50,75,0.35)" }}>
              <span style={{ color:"#7A9BB5", fontSize:13 }}>{Math.min((page-1)*PAGE+1,filtered.length)}�{Math.min(page*PAGE,filtered.length)} of {filtered.length}</span>
              <div style={{ display:"flex", gap:6 }}>
                <button style={{ ...btnS, opacity:page===1?0.4:1 }} disabled={page===1} onClick={()=>setPage(p=>p-1)}>? Prev</button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(n=><button key={n} style={{ ...btnS, background:n===page?"#2E4A5F":  "rgba(30,50,75,0.35)", color:n===page?"#fff":"#2E4A5F", minWidth:32 }} onClick={()=>setPage(n)}>{n}</button>)}
                <button style={{ ...btnS, opacity:page===totalPages?0.4:1 }} disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>Next ?</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEND TO USER MODAL */}
      <Modal isOpen={showSend} onClose={()=>setShowSend(false)} title="Send Notification to User" size="md">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ ...card, padding:12, marginBottom:4 }}>
            <p style={{ fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:8 }}>Quick Templates:</p>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {TEMPLATES.map(t=><button key={t.name} style={{ ...btnS, fontSize:11, padding:"5px 10px" }} onClick={()=>applyTemplate(t,false)}>{t.name}</button>)}
            </div>
          </div>
          <div><label style={lbl}>User ID *</label><input type="number" style={{ ...inp, width:"100%", boxSizing:"border-box" }} placeholder="Enter user ID" value={sendForm.userId} onChange={e=>setSendForm(f=>({...f,userId:e.target.value}))} /></div>
          <div><label style={lbl}>Title *</label><input type="text" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={sendForm.title} onChange={e=>setSendForm(f=>({...f,title:e.target.value}))} /></div>
          <div><label style={lbl}>Message *</label><textarea style={{ ...inp, width:"100%", minHeight:80, boxSizing:"border-box" }} value={sendForm.message} onChange={e=>setSendForm(f=>({...f,message:e.target.value}))} /></div>
          <div><label style={lbl}>Type</label>
            <select style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={sendForm.type} onChange={e=>setSendForm(f=>({...f,type:e.target.value}))}>
              {TYPES.map(t=><option key={t} value={t}>{t.replace("_"," ")}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowSend(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleSend} disabled={submitting}>{submitting?"Sending...":"Send Notification"}</button>
          </div>
        </div>
      </Modal>

      {/* BROADCAST MODAL */}
      <Modal isOpen={showBroadcast} onClose={()=>setShowBroadcast(false)} title="Broadcast Notification" size="md">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ ...card, padding:12, marginBottom:4 }}>
            <p style={{ fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:8 }}>Quick Templates:</p>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {TEMPLATES.map(t=><button key={t.name} style={{ ...btnS, fontSize:11, padding:"5px 10px" }} onClick={()=>applyTemplate(t,true)}>{t.name}</button>)}
            </div>
          </div>
          <div><label style={lbl}>Target Role</label>
            <select style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={broadForm.targetRole} onChange={e=>setBroadForm(f=>({...f,targetRole:e.target.value}))}>
              {ROLES.map(r=><option key={r} value={r}>{r==="ALL"?"All Users":r.replace("_"," ")}</option>)}
            </select>
          </div>
          <div><label style={lbl}>Title *</label><input type="text" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={broadForm.title} onChange={e=>setBroadForm(f=>({...f,title:e.target.value}))} /></div>
          <div><label style={lbl}>Message *</label><textarea style={{ ...inp, width:"100%", minHeight:80, boxSizing:"border-box" }} value={broadForm.message} onChange={e=>setBroadForm(f=>({...f,message:e.target.value}))} /></div>
          <div><label style={lbl}>Type</label>
            <select style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={broadForm.type} onChange={e=>setBroadForm(f=>({...f,type:e.target.value}))}>
              {TYPES.map(t=><option key={t} value={t}>{t.replace("_"," ")}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowBroadcast(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleBroadcast} disabled={submitting}>{submitting?"Broadcasting...":"Send Broadcast"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
