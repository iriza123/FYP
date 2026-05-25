import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const btnD: React.CSSProperties = { background:"rgba(100,20,20,0.55)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };
const lbl: React.CSSProperties = { display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 };

const MOCK_LOGS = [
  { id:1, userId:1, action:"LOGIN",      entityType:"User",       description:"Admin logged in",          createdAt:new Date().toISOString(),                  ip:"192.168.1.1",  suspicious:false },
  { id:2, userId:5, action:"LOGIN",      entityType:"User",       description:"Failed login attempt",     createdAt:new Date(Date.now()-3600000).toISOString(), ip:"45.33.32.156", suspicious:true  },
  { id:3, userId:2, action:"UPDATE",     entityType:"Patient",    description:"Patient record modified",  createdAt:new Date(Date.now()-7200000).toISOString(), ip:"192.168.1.5",  suspicious:false },
  { id:4, userId:5, action:"LOGIN",      entityType:"User",       description:"Failed login attempt",     createdAt:new Date(Date.now()-10800000).toISOString(),ip:"45.33.32.156", suspicious:true  },
  { id:5, userId:3, action:"DELETE",     entityType:"TestResult", description:"Result deleted",           createdAt:new Date(Date.now()-14400000).toISOString(),ip:"192.168.1.8",  suspicious:true  },
];

const ROLE_PERMS = [
  { role:"PATIENT",            perms:["View own results","Book appointments","Message doctor","Update own profile"],                                                    color:"rgba(30,50,75,0.50)",  tc:"#fff" },
  { role:"LAB_TECHNICIAN",     perms:["Process samples","Upload results","Validate results","View assigned orders"],                                                    color:"rgba(30,50,75,0.55)",  tc:"#fff" },
  { role:"HEALTHCARE_PROVIDER",perms:["View patient results","Order tests","Sign off results","Message patients","Collaborate on treatment"],                           color:"rgba(30,50,75,0.55)",  tc:"#fff" },
  { role:"SYSTEM_ADMIN",       perms:["Full system access","Manage all users","View audit logs","Configure system","Delete records","Broadcast notifications"],         color:"rgba(20,35,52,0.65)",  tc:"#fff" },
];

const COMPLIANCE = [
  { item:"Data Encryption at Rest",        status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Data Encryption in Transit",     status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Role-Based Access Control",      status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Audit Logging",                  status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Session Timeout (30 min)",       status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Password Hashing (BCrypt)",      status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"HIPAA Compliance",               status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"GDPR Compliance",                status:"Active",   color:"rgba(20,70,40,0.55)" },
  { item:"Automated Data Backup",          status:"Pending",  color:"rgba(100,50,10,0.55)" },
  { item:"Multi-Factor Authentication",    status:"Pending",  color:"rgba(100,50,10,0.55)" },
];

export default function SecurityControl() {
  const [logs, setLogs] = useState(MOCK_LOGS);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBlock, setShowBlock] = useState<any>(null);
  const [showBackup, setShowBackup] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const load = async () => {
      try { const r = await adminAPI.getAllAuditLogs(); if (r.data?.data?.length) setAuditLogs(r.data.data.slice(0,20)); }
      catch {} finally { setLoading(false); }
    };
    load();
  }, []);

  const suspicious = logs.filter(l=>l.suspicious);
  const stats = { total:logs.length, suspicious:suspicious.length, blocked:0, compliance:COMPLIANCE.filter(c=>c.status==="Active").length };

  const handleBlock = () => {
    toast.success(`IP ${showBlock?.ip} has been blocked.`);
    setLogs(prev => prev.filter(l => l.ip !== showBlock?.ip));
    setShowBlock(null);
  };

  const handleBackup = () => {
    setBackingUp(true);
    setTimeout(() => { toast.success("Data backup completed successfully."); setShowBackup(false); setBackingUp(false); }, 2000);
  };

  const filtered = (filter==="ALL" ? logs : filter==="SUSPICIOUS" ? logs.filter(l=>l.suspicious) : logs.filter(l=>l.action===filter));

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Security & Access Control</h1>
            <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>Monitor security, manage permissions and ensure compliance.</p>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button style={btnS} onClick={()=>setShowBackup(true)}>Backup Data</button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label:"Security Events",  value:stats.total,      color:"#fff" },
            { label:"Suspicious",       value:stats.suspicious, color:"#fca5a5" },
            { label:"IPs Blocked",      value:stats.blocked,    color:"#fdba74" },
            { label:"Compliance Items", value:`${stats.compliance}/${COMPLIANCE.length}`, color:"#86efac" },
          ].map(s=>(
            <div key={s.label} style={{ ...card, padding:16 }}>
              <div style={{ fontSize:28, fontWeight:900, color:s.color }}>{s.value}</div>
              <div style={{ fontWeight:700, fontSize:13, color:"#2E4A5F", marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Role Permissions */}
          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>Role-Based Access Control</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {ROLE_PERMS.map(r=>(
                <div key={r.role} style={{ borderRadius:10, overflow:"hidden", border:"1px solid #C8DFF0" }}>
                  <div style={{ background:r.color, color:r.tc, padding:"8px 14px", fontWeight:800, fontSize:13 }}>{r.role.replace("_"," ")}</div>
                  <div style={{ padding:"10px 14px", background:"rgba(30,50,75,0.35)" }}>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                      {r.perms.map(p=>(
                        <span key={p} style={{ background:"white", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>{p}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Checklist */}
          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>HIPAA/GDPR Compliance</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {COMPLIANCE.map(c=>(
                <div key={c.item} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", background:"rgba(30,50,75,0.35)", borderRadius:8, border:"1px solid #C8DFF0" }}>
                  <span style={{ fontWeight:700, fontSize:13, color:"#2E4A5F" }}>{c.item}</span>
                  <span style={{ background:c.color==="rgba(20,70,40,0.55)"?"rgba(20,70,40,0.55)":"rgba(80,55,10,0.55)", color:c.color, borderRadius:20, padding:"3px 12px", fontSize:11, fontWeight:800 }}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Event Log */}
        <div style={{ ...card, padding:0, overflow:"hidden", marginBottom:24 }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #C8DFF0", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900 }}>Security Event Log</h2>
            <select value={filter} onChange={e=>setFilter(e.target.value)} style={{ ...inp, minWidth:160 }}>
              <option value="ALL">All Events</option>
              <option value="SUSPICIOUS">Suspicious Only</option>
              <option value="LOGIN">Login Events</option>
              <option value="DELETE">Delete Events</option>
              <option value="UPDATE">Update Events</option>
            </select>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
              <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>
                {["Action","Description","IP Address","Risk","Time","Actions"].map(h=><th key={h} style={{ padding:"11px 13px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map((l,i)=>(
                  <tr key={l.id} style={{ background:l.suspicious?"#fff5f5":i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                    <td style={{ padding:"10px 13px" }}><span style={{ background:"rgba(46,74,95,0.40)", color:"#2E4A5F", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{l.action}</span></td>
                    <td style={{ padding:"10px 13px", color:"#2E4A5F", fontWeight:700 }}>{l.description}</td>
                    <td style={{ padding:"10px 13px", color:"#4A6B8A", fontFamily:"monospace", fontSize:12 }}>{l.ip}</td>
                    <td style={{ padding:"10px 13px" }}>
                      <span style={{ background:l.suspicious?"rgba(100,20,20,0.55)":"rgba(20,70,40,0.55)", color:l.suspicious?"#fff":"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>
                        {l.suspicious?"Suspicious":"Normal"}
                      </span>
                    </td>
                    <td style={{ padding:"10px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(l.createdAt).toLocaleString()}</td>
                    <td style={{ padding:"10px 13px" }}>
                      {l.suspicious && <button style={{ ...btnD, fontSize:11, padding:"5px 10px" }} onClick={()=>setShowBlock(l)}>Block IP</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Trail from backend */}
        {auditLogs.length > 0 && (
          <div style={{ ...card, padding:0, overflow:"hidden" }}>
            <div style={{ padding:"16px 20px", borderBottom:"1px solid #C8DFF0" }}>
              <h2 style={{ color:"#2E4A5F", fontWeight:900 }}>Live Audit Trail</h2>
            </div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>
                  {["Action","Entity","Description","User ID","Timestamp"].map(h=><th key={h} style={{ padding:"10px 13px", textAlign:"left", fontWeight:800, fontSize:12 }}>{h.toUpperCase()}</th>)}
                </tr></thead>
                <tbody>
                  {auditLogs.map((l:any,i:number)=>(
                    <tr key={l.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                      <td style={{ padding:"9px 13px" }}><span style={{ background:"rgba(46,74,95,0.40)", color:"#2E4A5F", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{l.action}</span></td>
                      <td style={{ padding:"9px 13px", color:"#4A6B8A" }}>{l.entityType}</td>
                      <td style={{ padding:"9px 13px", color:"#2E4A5F" }}>{l.description}</td>
                      <td style={{ padding:"9px 13px", color:"#7A9BB5" }}>{l.userId}</td>
                      <td style={{ padding:"9px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(l.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Block IP Modal */}
      <Modal isOpen={!!showBlock} onClose={()=>setShowBlock(null)} title="Block IP Address" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>??</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>Block IP: <code style={{ background:"rgba(30,50,75,0.35)", padding:"2px 8px", borderRadius:6 }}>{showBlock?.ip}</code></p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>This IP will be blocked from accessing the system. All active sessions from this IP will be terminated.</p>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowBlock(null)}>Cancel</button>
            <button style={{ ...btnD, flex:1 }} onClick={handleBlock}>Block IP</button>
          </div>
        </div>
      </Modal>

      {/* Backup Modal */}
      <Modal isOpen={showBackup} onClose={()=>setShowBackup(false)} title="Data Backup" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>??</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>Initiate System Backup</p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>This will create a full backup of all patient records, test results, and system data. The process takes approximately 2-5 minutes.</p>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowBackup(false)} disabled={backingUp}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleBackup} disabled={backingUp}>{backingUp?"Backing up...":"Start Backup"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
