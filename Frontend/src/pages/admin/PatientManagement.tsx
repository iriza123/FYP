import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

interface Patient {
  id: number; patientNumber: string;
  firstName: string; lastName: string;
  email: string; phoneNumber?: string;
  dateOfBirth?: string; gender?: string;
  address?: string; city?: string; country?: string;
  medicalHistory?: string; allergies?: string;
  insuranceProvider?: string; insuranceNumber?: string;
  emergencyContactName?: string; emergencyContactPhone?: string; emergencyContactRelation?: string;
  isVerified?: boolean;
}

interface TestResult {
  id: number; testName: string; result: string;
  resultStatus: string; orderNumber: string;
  createdAt: string; interpretation?: string; referenceRange?: string;
}

const MOCK: Patient[] = [
  { id:1, patientNumber:"PAT001", firstName:"Alice", lastName:"Mugisha", email:"alice@example.com", phoneNumber:"+250788001001", dateOfBirth:"1990-05-15", gender:"FEMALE", address:"KG 123 St", city:"Kigali", country:"Rwanda", medicalHistory:"Hypertension", allergies:"Penicillin", insuranceProvider:"RSSB", insuranceNumber:"INS001", emergencyContactName:"John Mugisha", emergencyContactPhone:"+250788001002", emergencyContactRelation:"Spouse", isVerified:true },
  { id:2, patientNumber:"PAT002", firstName:"Bob", lastName:"Nkurunziza", email:"bob@example.com", phoneNumber:"+250788002001", dateOfBirth:"1985-08-22", gender:"MALE", address:"KN 45 Ave", city:"Kigali", country:"Rwanda", medicalHistory:"Diabetes Type 2", allergies:"None", insuranceProvider:"MMI", insuranceNumber:"INS002", emergencyContactName:"Mary Nkurunziza", emergencyContactPhone:"+250788002002", emergencyContactRelation:"Sister", isVerified:false },
  { id:3, patientNumber:"PAT003", firstName:"Carol", lastName:"Uwimana", email:"carol@example.com", phoneNumber:"+250788003001", dateOfBirth:"1995-12-10", gender:"FEMALE", address:"KK 78 Rd", city:"Kigali", country:"Rwanda", medicalHistory:"Asthma", allergies:"Dust, Pollen", insuranceProvider:"RSSB", insuranceNumber:"INS003", emergencyContactName:"Paul Uwimana", emergencyContactPhone:"+250788003002", emergencyContactRelation:"Father", isVerified:true },
];

const MOCK_RESULTS: TestResult[] = [
  { id:1, testName:"Complete Blood Count", result:"Normal", resultStatus:"NORMAL", orderNumber:"ORD001", createdAt:new Date().toISOString(), interpretation:"All values within normal range", referenceRange:"4.5-11.0 x10^9/L" },
  { id:2, testName:"Blood Glucose", result:"7.2 mmol/L", resultStatus:"ABNORMAL", orderNumber:"ORD002", createdAt:new Date(Date.now()-86400000).toISOString(), interpretation:"Slightly elevated", referenceRange:"3.9-6.1 mmol/L" },
];

const PAGE_SIZE = 8;

const fs = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:24 } as React.CSSProperties;
const btnP = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 } as React.CSSProperties;
const btnD = { background:"rgba(100,20,20,0.55)", color:"#fff", border:"none", borderRadius:8, padding:"6px 12px", fontWeight:700, cursor:"pointer", fontSize:12 } as React.CSSProperties;
const btnS = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"6px 12px", fontWeight:700, cursor:"pointer", fontSize:12 } as React.CSSProperties;
const inp = { width:"100%", padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none", boxSizing:"border-box" } as React.CSSProperties;
const lbl = { display:"block", marginBottom:4, fontWeight:700, color:"#2E4A5F", fontSize:13 } as React.CSSProperties;

const statusBadge = (s: string) => {
  const m: Record<string,React.CSSProperties> = {
    NORMAL:   { background:"rgba(20,70,40,0.55)", color:"#fff" },
    ABNORMAL: { background:"rgba(80,55,10,0.55)", color:"#fff" },
    CRITICAL: { background:"rgba(100,20,20,0.55)", color:"#fff" },
  };
  return { ...m[s] ?? { background:"rgba(40,50,70,0.55)", color:"#fff" }, borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 } as React.CSSProperties;
};

export default function PatientManagement() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [page, setPage]         = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected]       = useState<Patient | null>(null);
  const [testHistory, setTestHistory] = useState<TestResult[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [showView,    setShowView]    = useState(false);
  const [showEdit,    setShowEdit]    = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showVerify,  setShowVerify]  = useState(false);
  const [showDelete,  setShowDelete]  = useState(false);

  const [editForm, setEditForm] = useState<Partial<Patient>>({});

  const load = async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getAllPatients();
      const d = r.data?.data ?? r.data;
      setPatients(Array.isArray(d) && d.length ? d : MOCK);
    } catch { setPatients(MOCK); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = patients.filter(p =>
    !search || `${p.firstName} ${p.lastName} ${p.email} ${p.patientNumber}`.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
  useEffect(() => { setPage(1); }, [search]);

  const stats = {
    total: patients.length,
    verified: patients.filter(p => p.isVerified).length,
    unverified: patients.filter(p => !p.isVerified).length,
    insured: patients.filter(p => p.insuranceProvider).length,
  };

  const openView = (p: Patient) => { setSelected(p); setShowView(true); };
  const openEdit = (p: Patient) => { setSelected(p); setEditForm({...p}); setShowEdit(true); };
  const openVerify = (p: Patient) => { setSelected(p); setShowVerify(true); };
  const openDelete = (p: Patient) => { setSelected(p); setShowDelete(true); };

  const openHistory = async (p: Patient) => {
    setSelected(p); setShowHistory(true); setLoadingHistory(true);
    try {
      const r = await adminAPI.getPatientTestHistory(p.id);
      const d = r.data?.data ?? r.data;
      setTestHistory(Array.isArray(d) ? d : MOCK_RESULTS);
    } catch { setTestHistory(MOCK_RESULTS); }
    finally { setLoadingHistory(false); }
  };

  const handleEdit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.editPatient(selected.id, editForm);
      toast.success("Patient updated successfully.");
      setShowEdit(false);
      await load();
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to update patient."); }
    finally { setSubmitting(false); }
  };

  const handleVerify = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.verifyPatient(selected.id);
      toast.success("Patient identity verified.");
      setShowVerify(false);
      setPatients(prev => prev.map(p => p.id === selected.id ? {...p, isVerified:true} : p));
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to verify patient."); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.deletePatient(selected.id);
      toast.success("Patient account deleted.");
      setShowDelete(false);
      setPatients(prev => prev.filter(p => p.id !== selected.id));
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to delete patient."); }
    finally { setSubmitting(false); }
  };

  const ef = (k: keyof Patient) => (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) =>
    setEditForm(f => ({...f, [k]: e.target.value}));

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ marginBottom:20 }}>
      <div style={{ fontWeight:900, color:"#2E4A5F", fontSize:14, borderBottom:"2px solid #C8DFF0", paddingBottom:6, marginBottom:12 }}>{title}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
    </div>
  );

  const Field = ({ label, value }: { label: string; value?: string }) => (
    <div style={{ background:"rgba(30,50,75,0.35)", borderRadius:8, padding:"10px 14px" }}>
      <div style={{ fontSize:11, fontWeight:700, color:"#7A9BB5", marginBottom:2 }}>{label.toUpperCase()}</div>
      <div style={{ fontWeight:700, color:"#2E4A5F", fontSize:14 }}>{value || "�"}</div>
    </div>
  );

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">

        <div style={{ marginBottom:24 }}>
          <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Patient Management</h1>
          <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>View, edit, verify and manage all patient records.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label:"Total Patients", value:stats.total,     bg:"#2E4A5F", fg:"#fff" },
            { label:"Verified",       value:stats.verified,  bg:"rgba(20,70,40,0.55)", fg:"#fff" },
            { label:"Unverified",     value:stats.unverified,bg:"rgba(100,50,10,0.55)", fg:"#fff" },
            { label:"Insured",        value:stats.insured,   bg:"#4A6B8A", fg:"#fff" },
          ].map(s => (
            <div key={s.label} style={{ background:s.bg, color:s.fg, borderRadius:12, padding:"14px 16px", textAlign:"center" }}>
              <div style={{ fontSize:26, fontWeight:900 }}>{s.value}</div>
              <div style={{ fontSize:11, fontWeight:700, opacity:0.85, marginTop:2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ ...fs, marginBottom:16, padding:16 }}>
          <input type="text" placeholder="Search by name, email or patient number..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inp, maxWidth:400 }} />
        </div>

        {/* Table */}
        <div style={{ ...fs, padding:0, overflow:"hidden" }}>
          {loading ? (
            <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>Loading patients...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>No patients found.</div>
          ) : (
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                <thead>
                  <tr style={{ background:"#2E4A5F", color:"#fff" }}>
                    {["Patient #","Name","Email","Phone","Gender","DOB","Verified","Actions"].map(h => (
                      <th key={h} style={{ padding:"12px 14px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.map((p, i) => (
                    <tr key={p.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                      <td style={{ padding:"11px 14px", fontWeight:700, color:"#4A6B8A", fontSize:12 }}>{p.patientNumber}</td>
                      <td style={{ padding:"11px 14px", fontWeight:700, color:"#2E4A5F", whiteSpace:"nowrap" }}>{p.firstName} {p.lastName}</td>
                      <td style={{ padding:"11px 14px", color:"#4A6B8A" }}>{p.email}</td>
                      <td style={{ padding:"11px 14px", color:"#7A9BB5", whiteSpace:"nowrap" }}>{p.phoneNumber ?? "�"}</td>
                      <td style={{ padding:"11px 14px", color:"#7A9BB5" }}>{p.gender ?? "�"}</td>
                      <td style={{ padding:"11px 14px", color:"#7A9BB5", whiteSpace:"nowrap" }}>{p.dateOfBirth ?? "�"}</td>
                      <td style={{ padding:"11px 14px" }}>
                        <span style={{ background:p.isVerified?"rgba(20,70,40,0.55)":"rgba(100,20,20,0.55)", color:p.isVerified?"#fff":"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>
                          {p.isVerified ? "Verified" : "Unverified"}
                        </span>
                      </td>
                      <td style={{ padding:"11px 14px" }}>
                        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                          <button style={{ ...btnS, fontSize:11 }} onClick={() => openView(p)}>View</button>
                          <button style={{ ...btnS, fontSize:11 }} onClick={() => openEdit(p)}>Edit</button>
                          <button style={{ ...btnS, fontSize:11 }} onClick={() => openHistory(p)}>History</button>
                          {!p.isVerified && <button style={{ ...btnP, fontSize:11, padding:"6px 10px" }} onClick={() => openVerify(p)}>Verify</button>}
                          <button style={{ ...btnD, fontSize:11 }} onClick={() => openDelete(p)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 20px", borderTop:"1px solid #C8DFF0", background:"rgba(30,50,75,0.35)" }}>
              <span style={{ color:"#7A9BB5", fontSize:13 }}>
                {Math.min((page-1)*PAGE_SIZE+1, filtered.length)}�{Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length}
              </span>
              <div style={{ display:"flex", gap:6 }}>
                <button style={{ ...btnS, opacity:page===1?0.4:1 }} disabled={page===1} onClick={() => setPage(p=>p-1)}>? Prev</button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(n => (
                  <button key={n} style={{ ...btnS, background:n===page?"#2E4A5F":  "rgba(30,50,75,0.35)", color:n===page?"#fff":"#2E4A5F", minWidth:32 }} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button style={{ ...btnS, opacity:page===totalPages?0.4:1 }} disabled={page===totalPages} onClick={() => setPage(p=>p+1)}>Next ?</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* VIEW MODAL */}
      <Modal isOpen={showView} onClose={() => setShowView(false)} title="Patient Record" size="lg">
        {selected && (
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:20, padding:"14px 16px", background:"rgba(30,50,75,0.35)", borderRadius:12 }}>
              <div style={{ width:56, height:56, borderRadius:"50%", background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:20, fontWeight:900 }}>
                {selected.firstName[0]}{selected.lastName[0]}
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:18, color:"#2E4A5F" }}>{selected.firstName} {selected.lastName}</div>
                <div style={{ color:"#7A9BB5", fontSize:13 }}>{selected.patientNumber} � {selected.email}</div>
                <span style={{ background:selected.isVerified?"rgba(20,70,40,0.55)":"rgba(100,20,20,0.55)", color:selected.isVerified?"#fff":"#fff", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:800 }}>
                  {selected.isVerified ? "Identity Verified" : "Not Verified"}
                </span>
              </div>
            </div>
            <Section title="Personal Information">
              <Field label="Date of Birth" value={selected.dateOfBirth} />
              <Field label="Gender" value={selected.gender} />
            </Section>
            <Section title="Contact Details">
              <Field label="Phone" value={selected.phoneNumber} />
              <Field label="Address" value={selected.address} />
              <Field label="City" value={selected.city} />
              <Field label="Country" value={selected.country} />
            </Section>
            <Section title="Medical Information">
              <div style={{ gridColumn:"1/-1", background:"rgba(30,50,75,0.35)", borderRadius:8, padding:"10px 14px" }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#7A9BB5", marginBottom:4 }}>MEDICAL HISTORY</div>
                <div style={{ color:"#2E4A5F", fontWeight:700 }}>{selected.medicalHistory || "�"}</div>
              </div>
              <div style={{ gridColumn:"1/-1", background:"rgba(30,50,75,0.35)", borderRadius:8, padding:"10px 14px" }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#7A9BB5", marginBottom:4 }}>ALLERGIES</div>
                <div style={{ color:"#2E4A5F", fontWeight:700 }}>{selected.allergies || "�"}</div>
              </div>
            </Section>
            <Section title="Insurance Information">
              <Field label="Insurance Provider" value={selected.insuranceProvider} />
              <Field label="Insurance Number" value={selected.insuranceNumber} />
            </Section>
            <Section title="Emergency Contact">
              <Field label="Name" value={selected.emergencyContactName} />
              <Field label="Phone" value={selected.emergencyContactPhone} />
              <Field label="Relationship" value={selected.emergencyContactRelation} />
            </Section>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
              <button style={btnS} onClick={() => { setShowView(false); openEdit(selected); }}>Edit Patient</button>
              <button style={btnP} onClick={() => { setShowView(false); openHistory(selected); }}>View Test History</button>
            </div>
          </div>
        )}
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Patient Information" size="lg">
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([["firstName","First Name"],["lastName","Last Name"],["phoneNumber","Phone Number"],["dateOfBirth","Date of Birth"],["address","Address"],["city","City"],["country","Country"],["insuranceProvider","Insurance Provider"],["insuranceNumber","Insurance Number"],["emergencyContactName","Emergency Contact Name"],["emergencyContactPhone","Emergency Contact Phone"],["emergencyContactRelation","Emergency Contact Relation"]] as [keyof Patient, string][]).map(([k,l]) => (
              <div key={k}>
                <label style={lbl}>{l}</label>
                <input style={inp} value={(editForm[k] as string) ?? ""} onChange={ef(k)} />
              </div>
            ))}
            <div>
              <label style={lbl}>Gender</label>
              <select style={inp} value={editForm.gender ?? ""} onChange={ef("gender")}>
                <option value="">Select</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label style={lbl}>Medical History</label>
            <textarea style={{ ...inp, minHeight:80 }} value={editForm.medicalHistory ?? ""} onChange={ef("medicalHistory")} />
          </div>
          <div>
            <label style={lbl}>Allergies</label>
            <textarea style={{ ...inp, minHeight:60 }} value={editForm.allergies ?? ""} onChange={ef("allergies")} />
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={btnS} onClick={() => setShowEdit(false)} disabled={submitting}>Cancel</button>
            <button style={btnP} onClick={handleEdit} disabled={submitting}>{submitting ? "Saving..." : "Save Changes"}</button>
          </div>
        </div>
      </Modal>

      {/* TEST HISTORY MODAL */}
      <Modal isOpen={showHistory} onClose={() => setShowHistory(false)} title={`Test History � ${selected?.firstName} ${selected?.lastName}`} size="lg">
        {loadingHistory ? (
          <div style={{ padding:32, textAlign:"center", color:"#7A9BB5" }}>Loading test history...</div>
        ) : testHistory.length === 0 ? (
          <div style={{ padding:32, textAlign:"center", color:"#7A9BB5" }}>No test results found for this patient.</div>
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
              <thead>
                <tr style={{ background:"#2E4A5F", color:"#fff" }}>
                  {["Order #","Test Name","Result","Status","Date","Interpretation"].map(h => (
                    <th key={h} style={{ padding:"10px 12px", textAlign:"left", fontWeight:800, fontSize:12 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {testHistory.map((r, i) => (
                  <tr key={r.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                    <td style={{ padding:"10px 12px", color:"#4A6B8A", fontSize:12 }}>{r.orderNumber}</td>
                    <td style={{ padding:"10px 12px", fontWeight:700, color:"#2E4A5F" }}>{r.testName}</td>
                    <td style={{ padding:"10px 12px", color:"#2E4A5F" }}>{r.result}</td>
                    <td style={{ padding:"10px 12px" }}><span style={statusBadge(r.resultStatus)}>{r.resultStatus}</span></td>
                    <td style={{ padding:"10px 12px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding:"10px 12px", color:"#4A6B8A", fontSize:12 }}>{r.interpretation ?? "�"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div style={{ display:"flex", justifyContent:"flex-end", marginTop:16 }}>
          <button style={btnP} onClick={() => setShowHistory(false)}>Close</button>
        </div>
      </Modal>

      {/* VERIFY MODAL */}
      <Modal isOpen={showVerify} onClose={() => setShowVerify(false)} title="Verify Patient Identity" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>?</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>
            Verify identity of {selected?.firstName} {selected?.lastName}?
          </p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>
            This confirms the patient has provided valid identification. Their account will be marked as verified.
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
            <button style={btnS} onClick={() => setShowVerify(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={handleVerify} disabled={submitting}>
              {submitting ? "Verifying..." : "Confirm Verification"}
            </button>
          </div>
        </div>
      </Modal>

      {/* DELETE MODAL */}
      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete Patient Account" size="sm">
        <div style={{ textAlign:"center" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>??</div>
          <p style={{ color:"#2E4A5F", fontWeight:700, fontSize:16, marginBottom:8 }}>
            Delete {selected?.firstName} {selected?.lastName}?
          </p>
          <p style={{ color:"#7A9BB5", fontSize:13, marginBottom:20 }}>
            This will permanently delete the patient account and all associated records. This action cannot be undone.
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
            <button style={btnS} onClick={() => setShowDelete(false)} disabled={submitting}>Cancel</button>
            <button style={btnD} onClick={handleDelete} disabled={submitting}>
              {submitting ? "Deleting..." : "Yes, Delete"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
