import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI, authAPI } from "../../services/api";
import toast from "react-hot-toast";

const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const btnD: React.CSSProperties = { background:"rgba(100,20,20,0.55)", color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };
const lbl: React.CSSProperties = { display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 };
const PAGE = 10;

const MOCK = [
  { id:1, firstName:"Dr. Sarah",  lastName:"Kamali",    email:"sarah.kamali@hospital.rw",  phoneNumber:"+250788100001", role:"HEALTHCARE_PROVIDER", isActive:true,  isVerified:true,  specialization:"Cardiology",    hospital:"King Faisal Hospital",    createdAt:new Date().toISOString() },
  { id:2, firstName:"Dr. James",  lastName:"Mugabo",    email:"james.mugabo@clinic.rw",    phoneNumber:"+250788100002", role:"HEALTHCARE_PROVIDER", isActive:true,  isVerified:false, specialization:"General Medicine",hospital:"CHUK",                    createdAt:new Date(Date.now()-86400000).toISOString() },
  { id:3, firstName:"Dr. Grace",  lastName:"Uwimana",   email:"grace.uwimana@health.rw",   phoneNumber:"+250788100003", role:"HEALTHCARE_PROVIDER", isActive:false, isVerified:true,  specialization:"Pediatrics",     hospital:"Kigali University Hospital",createdAt:new Date(Date.now()-172800000).toISOString() },
  { id:4, firstName:"Dr. Patrick",lastName:"Nkurunziza",email:"patrick.nk@medical.rw",    phoneNumber:"+250788100004", role:"HEALTHCARE_PROVIDER", isActive:true,  isVerified:true,  specialization:"Oncology",       hospital:"Rwanda Military Hospital",  createdAt:new Date(Date.now()-259200000).toISOString() },
];

export default function DoctorManagement() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState<any>(null);
  const [showView,    setShowView]    = useState(false);
  const [showCreate,  setShowCreate]  = useState(false);
  const [showApprove, setShowApprove] = useState(false);
  const [showToggle,  setShowToggle]  = useState(false);
  const [showDelete,  setShowDelete]  = useState(false);

  const [createForm, setCreateForm] = useState({ firstName:"", lastName:"", email:"", phoneNumber:"", password:"", specialization:"", hospital:"" });

  const load = async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getAllUsers();
      const data = r.data?.data ?? r.data;
      const docs = Array.isArray(data) ? data.filter((u:any) => u.role === "HEALTHCARE_PROVIDER") : MOCK;
      setDoctors(docs.length ? docs : MOCK);
    } catch { setDoctors(MOCK); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search]);

  const filtered = doctors.filter(d => {
    const q = search.toLowerCase();
    return !q || `${d.firstName} ${d.lastName} ${d.email}`.toLowerCase().includes(q);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const paged = filtered.slice((page-1)*PAGE, page*PAGE);

  const stats = { total:doctors.length, active:doctors.filter(d=>d.isActive).length, verified:doctors.filter(d=>d.isVerified).length, pending:doctors.filter(d=>!d.isVerified).length };

  const handleCreate = async () => {
    if (!createForm.firstName||!createForm.lastName||!createForm.email||!createForm.password) { toast.error("Fill all required fields"); return; }
    setSubmitting(true);
    try {
      await authAPI.register({ ...createForm, role:"HEALTHCARE_PROVIDER" as any });
      toast.success("Doctor account created successfully.");
      setShowCreate(false);
      setCreateForm({ firstName:"", lastName:"", email:"", phoneNumber:"", password:"", specialization:"", hospital:"" });
      await load();
    } catch (e:any) { toast.error(e?.response?.data?.message ?? "Failed to create account."); } finally { setSubmitting(false); }
  };

  const handleApprove = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.setUserStatus(selected.id, true);
      toast.success(`Dr. ${selected.firstName} ${selected.lastName} account approved.`);
      setDoctors(prev => prev.map(d => d.id===selected.id ? {...d, isActive:true, isVerified:true} : d));
      setShowApprove(false);
    } catch (e:any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  const handleToggle = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.setUserStatus(selected.id, !selected.isActive);
      toast.success(`Account ${selected.isActive?"deactivated":"activated"}.`);
      setDoctors(prev => prev.map(d => d.id===selected.id ? {...d, isActive:!d.isActive} : d));
      setShowToggle(false);
    } catch (e:any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.deleteUser(selected.id);
      toast.success("Doctor account deleted.");
      setDoctors(prev => prev.filter(d => d.id!==selected.id));
      setShowDelete(false);
    } catch (e:any) { toast.error(e?.response?.data?.message ?? "Failed."); } finally { setSubmitting(false); }
  };

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Doctor / Provider Management</h1>
            <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>Register, approve and manage all healthcare providers.</p>
          </div>
          <button style={btnP} onClick={()=>setShowCreate(true)}>+ Register Doctor</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[{label:"Total Doctors",v:stats.total,c:"#2E4A5F"},{label:"Active",v:stats.active,c:"rgba(20,70,40,0.55)"},{label:"Verified",v:stats.verified,c:"#4A6B8A"},{label:"Pending Approval",v:stats.pending,c:"rgba(100,50,10,0.55)"}].map(s=>(
            <div key={s.label} style={{ ...card, padding:16 }}>
              <div style={{ fontSize:28, fontWeight:900, color:s.c }}>{s.v}</div>
              <div style={{ fontWeight:700, fontSize:13, color:"#2E4A5F", marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ ...card, marginBottom:16, padding:14 }}>
          <input type="text" placeholder="Search by name or email..." value={search} onChange={e=>setSearch(e.target.value)} style={{ ...inp, width:"100%", maxWidth:400, boxSizing:"border-box" }} />
        </div>

        {/* Cards grid */}
        {loading ? <div style={{ ...card, textAlign:"center", padding:48, color:"#7A9BB5", fontWeight:700 }}>Loading doctors...</div>
        : filtered.length===0 ? <div style={{ ...card, textAlign:"center", padding:48, color:"#7A9BB5", fontWeight:700 }}>No doctors found.</div>
        : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {paged.map((d:any)=>(
              <div key={d.id} style={{ ...card, padding:0, overflow:"hidden" }}>
                <div style={{ background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", padding:"16px 20px", display:"flex", alignItems:"center", gap:14 }}>
                  <div style={{ width:48, height:48, borderRadius:"50%", background:"rgba(30,50,75,0.45)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:18, fontWeight:900 }}>
                    {d.firstName[0]}{d.lastName[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight:900, color:"#fff", fontSize:15 }}>Dr. {d.firstName} {d.lastName}</div>
                    <div style={{ color:  "rgba(30,50,75,0.45)", fontSize:12 }}>{d.specialization || "Healthcare Provider"}</div>
                  </div>
                </div>
                <div style={{ padding:"14px 20px" }}>
                  <div style={{ fontSize:13, color:"#4A6B8A", marginBottom:4 }}>{d.email}</div>
                  <div style={{ fontSize:13, color:"#7A9BB5", marginBottom:8 }}>{d.hospital || "�"}</div>
                  <div style={{ display:"flex", gap:6, marginBottom:12 }}>
                    <span style={{ background:d.isActive?"rgba(20,70,40,0.55)":"rgba(100,20,20,0.55)", color:d.isActive?"#fff":"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{d.isActive?"Active":"Inactive"}</span>
                    <span style={{ background:d.isVerified?"rgba(20,70,40,0.55)":"rgba(80,55,10,0.55)", color:d.isVerified?"#fff":"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{d.isVerified?"Verified":"Pending"}</span>
                  </div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                    <button style={{ ...btnS, fontSize:11 }} onClick={()=>{setSelected(d);setShowView(true);}}>View</button>
                    {!d.isVerified && <button style={{ ...btnP, fontSize:11, padding:"6px 12px", background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={()=>{setSelected(d);setShowApprove(true);}}>Approve</button>}
                    <button style={{ ...btnS, fontSize:11, color:d.isActive?"#fff":"rgba(20,70,40,0.55)" }} onClick={()=>{setSelected(d);setShowToggle(true);}}>{d.isActive?"Deactivate":"Activate"}</button>
                    <button style={{ ...btnD, fontSize:11 }} onClick={()=>{setSelected(d);setShowDelete(true);}}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length>PAGE && (
          <div style={{ display:"flex", justifyContent:"center", gap:6 }}>
            <button style={{ ...btnS, opacity:page===1?0.4:1 }} disabled={page===1} onClick={()=>setPage(p=>p-1)}>? Prev</button>
            {Array.from({length:totalPages},(_,i)=>i+1).map(n=><button key={n} style={{ ...btnS, background:n===page?"#2E4A5F":  "rgba(30,50,75,0.35)", color:n===page?"#fff":"#2E4A5F", minWidth:32 }} onClick={()=>setPage(n)}>{n}</button>)}
            <button style={{ ...btnS, opacity:page===totalPages?0.4:1 }} disabled={page===totalPages} onClick={()=>setPage(p=>p+1)}>Next ?</button>
          </div>
        )}
      </div>

      {/* VIEW MODAL */}
      <Modal isOpen={showView} onClose={()=>setShowView(false)} title="Doctor Details" size="md">
        {selected && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 16px", background:"rgba(30,50,75,0.35)", borderRadius:12, marginBottom:8 }}>
              <div style={{ width:56, height:56, borderRadius:"50%", background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:20, fontWeight:900 }}>
                {selected.firstName[0]}{selected.lastName[0]}
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:18, color:"#2E4A5F" }}>Dr. {selected.firstName} {selected.lastName}</div>
                <div style={{ color:"#7A9BB5", fontSize:13 }}>{selected.specialization || "Healthcare Provider"}</div>
              </div>
            </div>
            {[{label:"Email",value:selected.email},{label:"Phone",value:selected.phoneNumber||"�"},{label:"Hospital",value:selected.hospital||"�"},{label:"Status",value:selected.isActive?"Active":"Inactive"},{label:"Verified",value:selected.isVerified?"Yes":"Pending"},{label:"Registered",value:new Date(selected.createdAt).toLocaleDateString()}].map(({label,value})=>(
              <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #C8DFF0" }}>
                <span style={{ fontWeight:700, fontSize:13, color:"#7A9BB5" }}>{label}</span>
                <span style={{ fontWeight:700, fontSize:13, color:"#2E4A5F" }}>{value}</span>
              </div>
            ))}
            <button style={{ ...btnP, marginTop:8 }} onClick={()=>setShowView(false)}>Close</button>
          </div>
        )}
      </Modal>

      {/* CREATE MODAL */}
      <Modal isOpen={showCreate} onClose={()=>setShowCreate(false)} title="Register New Doctor" size="md">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label style={lbl}>First Name *</label><input style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={createForm.firstName} onChange={e=>setCreateForm(f=>({...f,firstName:e.target.value}))} /></div>
            <div><label style={lbl}>Last Name *</label><input style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={createForm.lastName} onChange={e=>setCreateForm(f=>({...f,lastName:e.target.value}))} /></div>
          </div>
          <div><label style={lbl}>Email *</label><input type="email" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={createForm.email} onChange={e=>setCreateForm(f=>({...f,email:e.target.value}))} /></div>
          <div><label style={lbl}>Phone Number</label><input type="tel" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={createForm.phoneNumber} onChange={e=>setCreateForm(f=>({...f,phoneNumber:e.target.value}))} /></div>
          <div><label style={lbl}>Specialization</label><input style={{ ...inp, width:"100%", boxSizing:"border-box" }} placeholder="e.g. Cardiology, Pediatrics" value={createForm.specialization} onChange={e=>setCreateForm(f=>({...f,specialization:e.target.value}))} /></div>
          <div><label style={lbl}>Hospital / Clinic</label><input style={{ ...inp, width:"100%", boxSizing:"border-box" }} placeholder="e.g. King Faisal Hospital" value={createForm.hospital} onChange={e=>setCreateForm(f=>({...f,hospital:e.target.value}))} /></div>
          <div><label style={lbl}>Temporary Password *</label><input type="password" style={{ ...inp, width:"100%", boxSizing:"border-box" }} placeholder="Min. 8 characters" value={createForm.password} onChange={e=>setCreateForm(f=>({...f,password:e.target.value}))} /></div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowCreate(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleCreate} disabled={submitting}>{submitting?"Creating...":"Register Doctor"}</button>
          </div>
        </div>
      </Modal>

      {/* APPROVE MODAL */}
      <Modal isOpen={showApprove} onClose={()=>setShowApprove(false)} title="Approve Doctor Account" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>?</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>Approve Dr. {selected?.firstName} {selected?.lastName}?</p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>This will grant the doctor full access to their portal and patient results.</p>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowApprove(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={handleApprove} disabled={submitting}>{submitting?"Approving...":"Approve"}</button>
          </div>
        </div>
      </Modal>

      {/* TOGGLE MODAL */}
      <Modal isOpen={showToggle} onClose={()=>setShowToggle(false)} title={selected?.isActive?"Deactivate Doctor":"Activate Doctor"} size="sm">
        <div style={{ textAlign:"center" }}>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>{selected?.isActive?"Deactivate":"Activate"} Dr. {selected?.firstName} {selected?.lastName}?</p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>{selected?.isActive?"The doctor will lose access to the system.":"The doctor will regain access to the system."}</p>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowToggle(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...selected?.isActive?btnD:btnP, flex:1 }} onClick={handleToggle} disabled={submitting}>{submitting?"Updating...":selected?.isActive?"Deactivate":"Activate"}</button>
          </div>
        </div>
      </Modal>

      {/* DELETE MODAL */}
      <Modal isOpen={showDelete} onClose={()=>setShowDelete(false)} title="Delete Doctor Account" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>??</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>Delete Dr. {selected?.firstName} {selected?.lastName}?</p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>This will permanently delete the account and all associated data.</p>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={()=>setShowDelete(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnD, flex:1 }} onClick={handleDelete} disabled={submitting}>{submitting?"Deleting...":"Delete"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
