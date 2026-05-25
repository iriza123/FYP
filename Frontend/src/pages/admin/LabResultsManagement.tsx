import { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import { adminAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const TEST_CATEGORIES = ["ALL","BLOOD_TEST","URINE_TEST","IMAGING","COVID_19","SPECIALIZED","X_RAY","CT_SCAN","MRI","ECG"];
const STATUSES = ["ALL","PENDING","SCHEDULED","IN_PROGRESS","COMPLETED","CANCELLED"];
const RESULT_STATUSES = ["ALL","NORMAL","ABNORMAL","CRITICAL","PENDING_REVIEW","REJECTED"];

const statusBadge = (s: string): React.CSSProperties => {
  const m: Record<string,React.CSSProperties> = {
    NORMAL:        { background:"rgba(20,70,40,0.55)", color:"#fff" },
    ABNORMAL:      { background:"rgba(80,55,10,0.55)", color:"#fff" },
    CRITICAL:      { background:"rgba(100,20,20,0.55)", color:"#fff" },
    PENDING_REVIEW:{ background:"rgba(20,40,100,0.55)", color:"#fff" },
    REJECTED:      { background:"#f5eef8", color:"#6c3483" },
    PENDING:       { background:"rgba(80,55,10,0.55)", color:"#fff" },
    IN_PROGRESS:   { background:"rgba(20,40,100,0.55)", color:"#fff" },
    COMPLETED:     { background:"rgba(20,70,40,0.55)", color:"#fff" },
    CANCELLED:     { background:"rgba(100,20,20,0.55)", color:"#fff" },
    SCHEDULED:     { background:"rgba(20,40,100,0.55)", color:"#fff" },
  };
  return { ...m[s] ?? { background:"rgba(40,50,70,0.55)", color:"#fff" }, borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 };
};

const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const btnD: React.CSSProperties = { background:"rgba(100,20,20,0.55)", color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"7px 14px", fontWeight:700, cursor:"pointer", fontSize:12 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };

const PAGE = 10;

export default function LabResultsManagement() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"results"|"orders">("results");
  const [results, setResults] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState<any>(null);
  const [showView, setShowView] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [technicianId, setTechnicianId] = useState("");

  const MOCK_RESULTS = [
    { id:1, testName:"Complete Blood Count", result:"Normal", resultStatus:"NORMAL", orderNumber:"ORD001", isApproved:false, createdAt:new Date().toISOString(), interpretation:"All values normal", referenceRange:"4.5-11.0", unit:"x10^9/L", testOrderId:1 },
    { id:2, testName:"Blood Glucose", result:"7.2 mmol/L", resultStatus:"ABNORMAL", orderNumber:"ORD002", isApproved:true, createdAt:new Date(Date.now()-86400000).toISOString(), interpretation:"Slightly elevated", referenceRange:"3.9-6.1", unit:"mmol/L", testOrderId:2 },
    { id:3, testName:"COVID-19 PCR", result:"Negative", resultStatus:"NORMAL", orderNumber:"ORD003", isApproved:false, createdAt:new Date(Date.now()-172800000).toISOString(), interpretation:"No virus detected", referenceRange:"Negative", unit:"", testOrderId:3 },
    { id:4, testName:"Chest X-Ray", result:"Clear", resultStatus:"NORMAL", orderNumber:"ORD004", isApproved:false, createdAt:new Date(Date.now()-259200000).toISOString(), interpretation:"No abnormalities", referenceRange:"Normal", unit:"", testOrderId:4 },
    { id:5, testName:"Urine Analysis", result:"Protein +2", resultStatus:"CRITICAL", orderNumber:"ORD005", isApproved:false, createdAt:new Date(Date.now()-345600000).toISOString(), interpretation:"Elevated protein", referenceRange:"Negative", unit:"", testOrderId:5 },
  ];

  const MOCK_ORDERS = [
    { id:1, orderNumber:"ORD001", patientName:"Alice Mugisha", testType:"BLOOD_TEST", status:"COMPLETED", priority:"NORMAL", createdAt:new Date().toISOString(), notes:"Fasting required" },
    { id:2, orderNumber:"ORD002", patientName:"Bob Nkurunziza", testType:"BLOOD_TEST", status:"IN_PROGRESS", priority:"URGENT", createdAt:new Date(Date.now()-86400000).toISOString(), notes:"" },
    { id:3, orderNumber:"ORD003", patientName:"Carol Uwimana", testType:"COVID_19", status:"PENDING", priority:"NORMAL", createdAt:new Date(Date.now()-172800000).toISOString(), notes:"" },
    { id:4, orderNumber:"ORD004", patientName:"David Habimana", testType:"IMAGING", status:"SCHEDULED", priority:"NORMAL", createdAt:new Date(Date.now()-259200000).toISOString(), notes:"" },
    { id:5, orderNumber:"ORD005", patientName:"Eve Ingabire", testType:"URINE_TEST", status:"PENDING", priority:"HIGH", createdAt:new Date(Date.now()-345600000).toISOString(), notes:"" },
  ];

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, oRes] = await Promise.all([adminAPI.getAllLabResults(), adminAPI.getAllTestOrders()]);
      setResults(rRes.data?.data?.length ? rRes.data.data : MOCK_RESULTS);
      setOrders(oRes.data?.data?.length ? oRes.data.data : MOCK_ORDERS);
    } catch { setResults(MOCK_RESULTS); setOrders(MOCK_ORDERS); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search, catFilter, statusFilter, tab]);

  const filteredResults = results.filter(r => {
    const q = search.toLowerCase();
    const ms = !q || r.testName?.toLowerCase().includes(q) || r.orderNumber?.toLowerCase().includes(q);
    const mst = statusFilter === "ALL" || r.resultStatus === statusFilter;
    return ms && mst;
  });

  const filteredOrders = orders.filter(o => {
    const q = search.toLowerCase();
    const ms = !q || o.patientName?.toLowerCase().includes(q) || o.orderNumber?.toLowerCase().includes(q);
    const mc = catFilter === "ALL" || o.testType === catFilter;
    const mst = statusFilter === "ALL" || o.status === statusFilter;
    return ms && mc && mst;
  });

  const data = tab === "results" ? filteredResults : filteredOrders;
  const totalPages = Math.max(1, Math.ceil(data.length / PAGE));
  const paged = data.slice((page-1)*PAGE, page*PAGE);

  const stats = {
    total: results.length,
    pending: results.filter(r => r.resultStatus === "PENDING_REVIEW").length,
    approved: results.filter(r => r.isApproved).length,
    critical: results.filter(r => r.resultStatus === "CRITICAL").length,
    orders: orders.length,
    ordPending: orders.filter(o => o.status === "PENDING").length,
  };

  const handleApprove = async (r: any) => {
    setSubmitting(true);
    try {
      await adminAPI.approveLabResult(r.id, user!.userId);
      toast.success("Result approved and patient notified.");
      setResults(prev => prev.map(x => x.id === r.id ? {...x, isApproved:true} : x));
      setShowView(false);
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to approve."); }
    finally { setSubmitting(false); }
  };

  const handleReject = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      await adminAPI.rejectLabResult(selected.id, user!.userId, rejectReason);
      toast.success("Result rejected.");
      setResults(prev => prev.map(x => x.id === selected.id ? {...x, resultStatus:"REJECTED"} : x));
      setShowReject(false); setRejectReason("");
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to reject."); }
    finally { setSubmitting(false); }
  };

  const handleAssign = async () => {
    if (!selected || !technicianId) { toast.error("Enter technician ID"); return; }
    setSubmitting(true);
    try {
      await adminAPI.assignTechnicianToOrder(selected.id, Number(technicianId));
      toast.success("Technician assigned.");
      setOrders(prev => prev.map(x => x.id === selected.id ? {...x, status:"SCHEDULED"} : x));
      setShowAssign(false); setTechnicianId("");
    } catch (e: any) { toast.error(e?.response?.data?.message ?? "Failed to assign."); }
    finally { setSubmitting(false); }
  };

  const handleStatusChange = async (order: any, status: string) => {
    try {
      await adminAPI.updateTestOrderStatus(order.id, status);
      toast.success("Status updated.");
      setOrders(prev => prev.map(x => x.id === order.id ? {...x, status} : x));
    } catch { toast.error("Failed to update status."); }
  };

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">

        <div style={{ marginBottom:20 }}>
          <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Laboratory Results Management</h1>
          <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>View, approve, reject and manage all laboratory test results.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label:"Total Results",  value:stats.total,      bg:"#2E4A5F", fg:"#fff" },
            { label:"Pending Review", value:stats.pending,    bg:"rgba(100,50,10,0.55)", fg:"#fff" },
            { label:"Approved",       value:stats.approved,   bg:"rgba(20,70,40,0.55)", fg:"#fff" },
            { label:"Critical",       value:stats.critical,   bg:"#fff", fg:"#fff" },
            { label:"Test Orders",    value:stats.orders,     bg:"#4A6B8A", fg:"#fff" },
            { label:"Orders Pending", value:stats.ordPending, bg:"#7A9BB5", fg:"#fff" },
          ].map(s => (
            <div key={s.label} style={{ background:s.bg, color:s.fg, borderRadius:12, padding:"12px 14px", textAlign:"center" }}>
              <div style={{ fontSize:24, fontWeight:900 }}>{s.value}</div>
              <div style={{ fontSize:10, fontWeight:700, opacity:0.85, marginTop:2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:16 }}>
          {(["results","orders"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ ...btnS, background:tab===t?"#2E4A5F":  "rgba(30,50,75,0.35)", color:tab===t?"#fff":"#2E4A5F", padding:"10px 20px", fontSize:13 }}>
              {t === "results" ? "Test Results" : "Test Orders"}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ ...card, marginBottom:16, padding:14 }}>
          <div className="flex flex-col sm:flex-row gap-3">
            <input type="text" placeholder="Search by test name or order number..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inp, flex:1 }} />
            {tab === "orders" && (
              <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ ...inp, minWidth:160 }}>
                {TEST_CATEGORIES.map(c => <option key={c} value={c}>{c === "ALL" ? "All Categories" : c.replace("_"," ")}</option>)}
              </select>
            )}
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...inp, minWidth:160 }}>
              {(tab === "results" ? RESULT_STATUSES : STATUSES).map(s => <option key={s} value={s}>{s === "ALL" ? "All Statuses" : s.replace("_"," ")}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        <div style={{ ...card, padding:0, overflow:"hidden" }}>
          {loading ? (
            <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>Loading...</div>
          ) : paged.length === 0 ? (
            <div style={{ padding:48, textAlign:"center", color:"#7A9BB5", fontWeight:700 }}>No records found.</div>
          ) : (
            <div style={{ overflowX:"auto" }}>
              {tab === "results" ? (
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                  <thead>
                    <tr style={{ background:"#2E4A5F", color:"#fff" }}>
                      {["Order #","Test Name","Result","Status","Approved","Date","Actions"].map(h => (
                        <th key={h} style={{ padding:"11px 13px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((r: any, i: number) => (
                      <tr key={r.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                        <td style={{ padding:"10px 13px", color:"#4A6B8A", fontSize:12 }}>{r.orderNumber}</td>
                        <td style={{ padding:"10px 13px", fontWeight:700, color:"#2E4A5F" }}>{r.testName}</td>
                        <td style={{ padding:"10px 13px", color:"#2E4A5F" }}>{r.result}</td>
                        <td style={{ padding:"10px 13px" }}><span style={statusBadge(r.resultStatus)}>{r.resultStatus?.replace("_"," ")}</span></td>
                        <td style={{ padding:"10px 13px" }}>
                          <span style={{ ...statusBadge(r.isApproved ? "NORMAL" : "PENDING_REVIEW") }}>{r.isApproved ? "Yes" : "No"}</span>
                        </td>
                        <td style={{ padding:"10px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding:"10px 13px" }}>
                          <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                            <button style={{ ...btnS, fontSize:11 }} onClick={() => { setSelected(r); setShowView(true); }}>View</button>
                            {!r.isApproved && r.resultStatus !== "REJECTED" && (
                              <button style={{ ...btnP, fontSize:11, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={() => handleApprove(r)}>Approve</button>
                            )}
                            {r.resultStatus !== "REJECTED" && (
                              <button style={{ ...btnD, fontSize:11 }} onClick={() => { setSelected(r); setShowReject(true); }}>Reject</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                  <thead>
                    <tr style={{ background:"#2E4A5F", color:"#fff" }}>
                      {["Order #","Patient","Test Type","Priority","Status","Date","Actions"].map(h => (
                        <th key={h} style={{ padding:"11px 13px", textAlign:"left", fontWeight:800, fontSize:12, whiteSpace:"nowrap" }}>{h.toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((o: any, i: number) => (
                      <tr key={o.id} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                        <td style={{ padding:"10px 13px", color:"#4A6B8A", fontSize:12 }}>{o.orderNumber}</td>
                        <td style={{ padding:"10px 13px", fontWeight:700, color:"#2E4A5F" }}>{o.patientName}</td>
                        <td style={{ padding:"10px 13px", color:"#4A6B8A" }}>{o.testType?.replace("_"," ")}</td>
                        <td style={{ padding:"10px 13px" }}><span style={statusBadge(o.priority === "URGENT" || o.priority === "HIGH" ? "CRITICAL" : "NORMAL")}>{o.priority}</span></td>
                        <td style={{ padding:"10px 13px" }}><span style={statusBadge(o.status)}>{o.status?.replace("_"," ")}</span></td>
                        <td style={{ padding:"10px 13px", color:"#7A9BB5", fontSize:12, whiteSpace:"nowrap" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding:"10px 13px" }}>
                          <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                            <button style={{ ...btnS, fontSize:11 }} onClick={() => { setSelected(o); setShowAssign(true); }}>Assign Tech</button>
                            {o.status === "PENDING" && <button style={{ ...btnP, fontSize:11 }} onClick={() => handleStatusChange(o, "IN_PROGRESS")}>Start</button>}
                            {o.status === "IN_PROGRESS" && <button style={{ ...btnP, fontSize:11, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={() => handleStatusChange(o, "COMPLETED")}>Complete</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {!loading && data.length > 0 && (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 20px", borderTop:"1px solid #C8DFF0", background:"rgba(30,50,75,0.35)" }}>
              <span style={{ color:"#7A9BB5", fontSize:13 }}>{Math.min((page-1)*PAGE+1,data.length)}�{Math.min(page*PAGE,data.length)} of {data.length}</span>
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

      {/* VIEW RESULT MODAL */}
      <Modal isOpen={showView} onClose={() => setShowView(false)} title="Test Result Details" size="md">
        {selected && tab === "results" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {[
              { label:"Order Number",    value:selected.orderNumber },
              { label:"Test Name",       value:selected.testName },
              { label:"Result",          value:selected.result },
              { label:"Reference Range", value:selected.referenceRange || "�" },
              { label:"Unit",            value:selected.unit || "�" },
              { label:"Interpretation",  value:selected.interpretation || "�" },
              { label:"Status",          value:selected.resultStatus },
              { label:"Approved",        value:selected.isApproved ? "Yes" : "No" },
              { label:"Date",            value:new Date(selected.createdAt).toLocaleDateString("en-US",{dateStyle:"long"}) },
            ].map(({ label, value }) => (
              <div key={label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #C8DFF0" }}>
                <span style={{ fontWeight:700, fontSize:13, color:"#7A9BB5" }}>{label}</span>
                <span style={{ fontWeight:700, fontSize:13, color:"#2E4A5F", textAlign:"right", maxWidth:"60%" }}>{value}</span>
              </div>
            ))}
            <div style={{ display:"flex", gap:10, marginTop:8 }}>
              {!selected.isApproved && selected.resultStatus !== "REJECTED" && (
                <button style={{ ...btnP, flex:1, background:"linear-gradient(135deg,#27ae60,#1e8449)" }} onClick={() => handleApprove(selected)} disabled={submitting}>
                  {submitting ? "Approving..." : "Approve Result"}
                </button>
              )}
              {selected.resultStatus !== "REJECTED" && (
                <button style={{ ...btnD, flex:1 }} onClick={() => { setShowView(false); setShowReject(true); }}>Reject Result</button>
              )}
              <button style={{ ...btnS, flex:1 }} onClick={() => setShowView(false)}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* REJECT MODAL */}
      <Modal isOpen={showReject} onClose={() => setShowReject(false)} title="Reject Test Result" size="sm">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <p style={{ color:"#7A9BB5", fontSize:13 }}>Rejecting: <strong style={{ color:"#2E4A5F" }}>{selected?.testName}</strong> ({selected?.orderNumber})</p>
          <div>
            <label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>Reason for Rejection *</label>
            <textarea style={{ ...inp, width:"100%", minHeight:80, boxSizing:"border-box" }}
              placeholder="Describe why this result is being rejected..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={() => setShowReject(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnD, flex:1 }} onClick={handleReject} disabled={submitting || !rejectReason}>
              {submitting ? "Rejecting..." : "Confirm Rejection"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ASSIGN TECHNICIAN MODAL */}
      <Modal isOpen={showAssign} onClose={() => setShowAssign(false)} title="Assign Lab Technician" size="sm">
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <p style={{ color:"#7A9BB5", fontSize:13 }}>Order: <strong style={{ color:"#2E4A5F" }}>{selected?.orderNumber}</strong> � {selected?.patientName}</p>
          <div>
            <label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>Technician User ID *</label>
            <input type="number" style={{ ...inp, width:"100%", boxSizing:"border-box" }}
              placeholder="Enter technician user ID"
              value={technicianId} onChange={e => setTechnicianId(e.target.value)} />
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button style={{ ...btnS, flex:1 }} onClick={() => setShowAssign(false)} disabled={submitting}>Cancel</button>
            <button style={{ ...btnP, flex:1 }} onClick={handleAssign} disabled={submitting || !technicianId}>
              {submitting ? "Assigning..." : "Assign Technician"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
