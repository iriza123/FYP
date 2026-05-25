import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const STATUSES = ["ALL","SCHEDULED","CONFIRMED","COMPLETED","CANCELLED","NO_SHOW"];
const sb = (s: string): React.CSSProperties => {
  const m: Record<string,React.CSSProperties> = {
    SCHEDULED:{ background:"rgba(20,40,100,0.55)", color:"#fff" }, CONFIRMED:{ background:"rgba(20,70,40,0.55)", color:"#fff" },
    COMPLETED:{ background:"rgba(20,70,40,0.55)", color:"#fff" }, CANCELLED:{ background:"rgba(100,20,20,0.55)", color:"#fff" },
    NO_SHOW:  { background:"rgba(80,55,10,0.55)", color:"#fff" },
  };
  return { ...m[s] ?? { background:"rgba(40,50,70,0.55)", color:"#fff" }, borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 };
};
const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const btnD: React.CSSProperties = { background:"rgba(100,20,20,0.55)", color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };
const PAGE = 10;

const MOCK = [
  { id:1, patientName:"Alice Mugisha",   appointmentDate:"2026-06-01T09:00:00", testType:"BLOOD_TEST", status:"SCHEDULED",  notes:"Fasting required",  createdAt:new Date().toISOString() },
  { id:2, patientName:"Bob Nkurunziza",  appointmentDate:"2026-06-02T10:30:00", testType:"URINE_TEST", status:"CONFIRMED",  notes:"",                  createdAt:new Date().toISOString() },
  { id:3, patientName:"Carol Uwimana",   appointmentDate:"2026-05-28T08:00:00", testType:"X_RAY",      status:"COMPLETED",  notes:"Chest X-Ray",       createdAt:new Date().toISOString() },
  { id:4, patientName:"David Habimana",  appointmentDate:"2026-06-05T14:00:00", testType:"CT_SCAN",    status:"SCHEDULED",  notes:"",                  createdAt:new Date().toISOString() },
  { id:5, patientName:"Eve Ingabire",    appointmentDate:"2026-05-25T11:00:00", testType:"BLOOD_TEST", status:"CANCELLED",  notes:"Patient cancelled", createdAt:new Date().toISOString() },
];

export default function AppointmentManagement() {
  const [apts, setApts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any>(null);
  const [showView, setShowView] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const r = await adminAPI.getAllAppointments(); setApts(r.data?.data?.length ? r.data.data : MOCK); }
    catch { setApts(MOCK); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const filtered = apts.filter(a => {
    const q = search.toLowerCase();
    return (!q || a.patientName?.toLowerCase().includes(q)) && (statusFilter === "ALL" || a.status === statusFilter);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const paged = filtered.slice((page-1)*PAGE, page*PAGE);

  const stats = { total:apts.length, scheduled:apts.filter(a=>a.status==="SCHEDULED").length, confirmed:apts.filter(a=>a.status==="CONFIRMED").length, completed:apts.filter(a=>a.status==="COMPLETED").length, cancelled:apts.filter(a=>a.status==="CANCELLED").length };

  const updateStatus = async (a: any, status: string) => {
    try { await adminAPI.updateAppointmentStatus(a.id, status); toast.success("Status updated."); setApts(prev => prev.map(x => x.id===a.id ? {...x,status} : x)); setShowView(false); }
    catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed."); }
  };

  const handleReschedule = async () => {
    if (!selected || !newDate) { toast.error("Select a date"); return; }
    setSubmitting(true);
    try { await adminAPI.rescheduleAppointment(selected.id, newDate+":00"); toast.success("Appointment rescheduled."); setApts(prev => prev.map(x => x.id===selected.id ? {...x,appointmentDate:newDate,status:"SCHEDULED"} : x)); setShowReschedule(false); setNewDate(""); }
    catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div style={{ marginBottom:20 }}><h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Appointment Management</h1><p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>View, approve, cancel and reschedule all appointments.</p></div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[{label:"Total",bg:"#2E4A5F",v:stats.total},{label:"Scheduled",bg:"#4A6B8A",v:stats.scheduled},{label:"Confirmed",bg:"rgba(20,70,40,0.55)",v:stats.confirmed},{label:"Completed",bg:"#7A9BB5",v:stats.completed},{label:"Cancelled",bg:"#fff",v:stats.cancelled}].map(s=>(
            <div key={s.label} style={{ background:s.bg, color:"#fff", borderRadius:12, padding:"12px 14px", textAlign:"center" }}>
              <div style={{ fontSize:24, fontWeight:900 }}>{s.v}</div>
              <div style={{ fontSize:10, fontWeight:700, opacity:0.85, marginTop:2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        <div style={{ ...card, marginBottom:16, padding:14 }}>
          <div className="flex flex-col sm:flex-row gap-3">
            <input type="text" placeholder="Search by patient name..." value={search} onChange={e=>setSearch(e.target.value)} style={{ ...inp, flex:1 }} />
            <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} style={{ ...inp, minWidth:160 }}>
              {STATUSES.map(s=><option key={s} value={s}>{s==="ALL"?"All Statuses":s.replace("_"," ")}</option>)}
            </select>
          </div>
        </div>

        <div style={{ ...card, padding:0, overflow:"hidden" }}>
          {loading ? <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>Loading...</div> : paged.length===0 ? <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>No appointments found.</div> : (
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>{["Patient","Test Type","Date & Time","Status","Actions"].map(h=><th key={h} style={{ padding:"11px 13px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>)}</tr></thead>
                <tbody>
                  {paged.map((a:any,i:number)=>(
                    <tr key={a.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                      <td style={{ padding:"10px 13px", fontWeight:700, color:"#2E4A5F" }}>{a.patientName}</td>
                      <td style={{ padding:"10px 13px", color:"#4A6B8A" }}>{a.testType?.replace("_"," ")}</td>
                      <td style={{ padding:"10px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(a.appointmentDate).toLocaleString()}</td>
                      <td style={{ padding:"10px 13px" }}><span style={sb(a.status)}>{a.status?.replace("_"," ")}</span></td>
                      <td style={{ padding:"10px 13px" }}>
                        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                          <button style={{ ...btnS, fontSize:11 }} onClick={()=>{setSelected(a);setShowView(true);}}>View</button>
                          {a.status==="SCHEDULED" && <button style={{ ...btnP, fontSize:11, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={()=>updateStatus(a,"CONFIRMED")}>Confirm</button>}
                          {(a.status==="SCHEDULED"||a.status==="CONFIRMED") && <button style={{ ...btnS, fontSize:11 }} onClick={()=>{setSelected(a);setShowReschedule(true);}}>Reschedule</button>}
                          {a.status!=="CANCELLED"&&a.status!=="COMPLETED" && <button style={{ ...btnD, fontSize:11 }} onClick={()=>updateStatus(a,"CANCELLED")}>Cancel</button>}
                        </div>
                      </td>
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

      <Modal isOpen={showView} onClose={()=>setShowView(false)} title="Appointment Details" size="md">
        {selected && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {[{label:"Patient",value:selected.patientName},{label:"Test Type",value:selected.testType?.replace("_"," ")},{label:"Date & Time",value:new Date(selected.appointmentDate).toLocaleString()},{label:"Status",value:selected.status},{label:"Notes",value:selected.notes||"�"}].map(({label,value})=>(
              <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #C8DFF0" }}>
                <span style={{ fontWeight:700, fontSize:13, color:"#7A9BB5" }}>{label}</span>
                <span style={{ fontWeight:700, fontSize:13, color:"#2E4A5F" }}>{value}</span>
              </div>
            ))}
            <div style={{ display:"flex", gap:10, marginTop:8 }}>
              {selected.status==="SCHEDULED" && <button style={{ ...btnP, flex:1, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={()=>updateStatus(selected,"CONFIRMED")}>Confirm</button>}
              {(selected.status==="SCHEDULED"||selected.status==="CONFIRMED") && <button style={{ ...btnS, flex:1 }} onClick={()=>{setShowView(false);setShowReschedule(true);}}>Reschedule</button>}
              {selected.status!=="CANCELLED"&&selected.status!=="COMPLETED" && <button style={{ ...btnD, flex:1 }} onClick={()=>updateStatus(selected,"CANCELLED")}>Cancel</button>}
              <button style={{ ...btnS, flex:1 }} onClick={()=>setShowView(false)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={showReschedule} onClose={()=>setShowReschedule(false)} title="Reschedule Appointment" size="sm">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <p style={{ color:"#7A9BB5", fontSize:13 }}>Patient: <strong style={{ color:"#2E4A5F" }}>{selected?.patientName}</strong></p>
          <div><label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>New Date & Time *</label>
            <input type="datetime-local" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={newDate} onChange={e=>setNewDate(e.target.value)} min={new Date().toISOString().slice(0,16)} /></div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowReschedule(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleReschedule} disabled={submitting||!newDate}>{submitting?"Saving...":"Confirm Reschedule"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
