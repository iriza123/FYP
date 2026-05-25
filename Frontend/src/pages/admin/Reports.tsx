import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";

const card: React.CSSProperties = { background:"rgba(30,50,75,0.45)", border:"1px solid #C8DFF0", borderRadius:16, padding:20 };
const btnP: React.CSSProperties = { background:"linear-gradient(135deg,#4A6B8A,#2E4A5F)", color:"#fff", border:"none", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const btnS: React.CSSProperties = { background:"rgba(30,50,75,0.35)", color:"#2E4A5F", border:"1px solid #C8DFF0", borderRadius:8, padding:"8px 16px", fontWeight:700, cursor:"pointer", fontSize:13 };
const inp: React.CSSProperties = { padding:"9px 12px", border:"1px solid #C8DFF0", borderRadius:8, background:"rgba(30,50,75,0.35)", color:"#2E4A5F", fontSize:14, outline:"none" };

const MONTHLY = [
  { month:"Jan", tests:312, normal:280, abnormal:32, patients:45, revenue:15600 },
  { month:"Feb", tests:298, normal:265, abnormal:33, patients:42, revenue:14900 },
  { month:"Mar", tests:341, normal:305, abnormal:36, patients:51, revenue:17050 },
  { month:"Apr", tests:289, normal:258, abnormal:31, patients:38, revenue:14450 },
  { month:"May", tests:367, normal:330, abnormal:37, patients:55, revenue:18350 },
  { month:"Jun", tests:320, normal:288, abnormal:32, patients:48, revenue:16000 },
];

const DAILY = [
  { day:"Mon", tests:52, completed:48, pending:4 },
  { day:"Tue", tests:61, completed:58, pending:3 },
  { day:"Wed", tests:47, completed:44, pending:3 },
  { day:"Thu", tests:68, completed:65, pending:3 },
  { day:"Fri", tests:55, completed:51, pending:4 },
  { day:"Sat", tests:28, completed:27, pending:1 },
  { day:"Sun", tests:15, completed:15, pending:0 },
];

const TEST_TYPES = [
  { name:"Blood Tests",   value:42, fill:"#2E4A5F" },
  { name:"Urine Tests",   value:18, fill:"#4A6B8A" },
  { name:"Imaging",       value:15, fill:"#7A9BB5" },
  { name:"COVID-19",      value:12, fill:  "rgba(46,74,95,0.40)" },
  { name:"Specialized",   value:13, fill:"#fff" },
];

const STAFF = [
  { name:"Alice M.",  role:"Lab Tech",  tests:124, approved:118, rejected:6,  avgTime:"3.2h" },
  { name:"Bob N.",    role:"Lab Tech",  tests:98,  approved:95,  rejected:3,  avgTime:"4.1h" },
  { name:"Carol U.",  role:"Doctor",    tests:87,  approved:85,  rejected:2,  avgTime:"2.8h" },
  { name:"David H.",  role:"Lab Tech",  tests:112, approved:108, rejected:4,  avgTime:"3.5h" },
];

const REPORT_TYPES = ["Daily Laboratory Report","Monthly Performance Report","Test Volume Statistics","Patient Access Report","Revenue Report","Staff Activity Report"];

export default function Reports() {
  const [activeReport, setActiveReport] = useState("Monthly Performance Report");
  const [showExport, setShowExport] = useState(false);
  const [exportFormat, setExportFormat] = useState("PDF");
  const [dateRange, setDateRange] = useState({ from:"", to:"" });
  const [submitting, setSubmitting] = useState(false);

  const handleExport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateRange.from || !dateRange.to) { toast.error("Select a date range"); return; }
    setSubmitting(true);
    setTimeout(() => {
      toast.success(`${activeReport} exported as ${exportFormat}`);
      setShowExport(false);
      setSubmitting(false);
    }, 1200);
  };

  const kpis = [
    { label:"Tests This Month", value:"367",  sub:"May 2026",       color:"#2E4A5F" },
    { label:"Avg TAT",          value:"4.2h", sub:"Turnaround time", color:"#4A6B8A" },
    { label:"Compliance Score", value:"98%",  sub:"HIPAA/GDPR",      color:"rgba(20,70,40,0.55)" },
    { label:"Revenue (May)",    value:"$18.3k",sub:"Optional metric", color:"#7A9BB5" },
  ];

  return (
    <div className="page-bg">
      <Sidebar />
      <div className="md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ color:"#2E4A5F", fontSize:26, fontWeight:900 }}>Reports & Analytics</h1>
            <p style={{ color:"#7A9BB5", fontSize:14, marginTop:2 }}>Generate, view and export all laboratory reports.</p>
          </div>
          <button style={btnP} onClick={()=>setShowExport(true)}>Export Report</button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {kpis.map(k=>(
            <div key={k.label} style={{ ...card, padding:16 }}>
              <div style={{ fontSize:28, fontWeight:900, color:k.color }}>{k.value}</div>
              <div style={{ fontWeight:700, fontSize:13, color:"#2E4A5F", marginTop:4 }}>{k.label}</div>
              <div style={{ fontSize:11, color:"#7A9BB5", marginTop:2 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Report type tabs */}
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:16 }}>
          {REPORT_TYPES.map(r=>(
            <button key={r} onClick={()=>setActiveReport(r)}
              style={{ ...btnS, background:activeReport===r?"#2E4A5F":  "rgba(30,50,75,0.35)", color:activeReport===r?"#fff":"#2E4A5F", fontSize:12, padding:"8px 14px" }}>
              {r}
            </button>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>Monthly Test Volume</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke=  "rgba(46,74,95,0.40)" />
                <XAxis dataKey="month" tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <YAxis tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <Tooltip contentStyle={{ fontFamily:"Times New Roman", fontSize:13 }} />
                <Bar dataKey="tests" fill="#4A6B8A" radius={[4,4,0,0]} name="Total Tests" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>Normal vs Abnormal Trend</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={MONTHLY} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke=  "rgba(46,74,95,0.40)" />
                <XAxis dataKey="month" tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <YAxis tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <Tooltip contentStyle={{ fontFamily:"Times New Roman", fontSize:13 }} />
                <Legend wrapperStyle={{ fontSize:12, fontFamily:"Times New Roman" }} />
                <Line type="monotone" dataKey="normal" stroke="rgba(20,70,40,0.55)" strokeWidth={2} name="Normal" dot={{ r:3 }} />
                <Line type="monotone" dataKey="abnormal" stroke="#fff" strokeWidth={2} name="Abnormal" dot={{ r:3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>Daily Lab Activity (This Week)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DAILY} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke=  "rgba(46,74,95,0.40)" />
                <XAxis dataKey="day" tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <YAxis tick={{ fontSize:12, fill:"#4A6B8A" }} />
                <Tooltip contentStyle={{ fontFamily:"Times New Roman", fontSize:13 }} />
                <Legend wrapperStyle={{ fontSize:12, fontFamily:"Times New Roman" }} />
                <Bar dataKey="completed" fill="#4A6B8A" radius={[4,4,0,0]} name="Completed" />
                <Bar dataKey="pending" fill=  "rgba(46,74,95,0.40)" radius={[4,4,0,0]} name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900, marginBottom:16 }}>Test Type Distribution</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={TEST_TYPES} cx="50%" cy="50%" outerRadius={75} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {TEST_TYPES.map((e,i)=><Cell key={i} fill={e.fill} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily:"Times New Roman", fontSize:13 }} />
                <Legend wrapperStyle={{ fontSize:12, fontFamily:"Times New Roman" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly summary table */}
        <div style={{ ...card, padding:0, overflow:"hidden", marginBottom:24 }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #C8DFF0" }}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900 }}>Monthly Summary</h2>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
              <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>
                {["Month","Tests","Normal","Abnormal","Patients","Revenue","Compliance"].map(h=><th key={h} style={{ padding:"11px 14px", textAlign:"left", fontWeight:800, fontSize:12 }}>{h.toUpperCase()}</th>)}
              </tr></thead>
              <tbody>
                {MONTHLY.map((r,i)=>(
                  <tr key={r.month} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#2E4A5F" }}>{r.month} 2026</td>
                    <td style={{ padding:"10px 14px", color:"#4A6B8A" }}>{r.tests}</td>
                    <td style={{ padding:"10px 14px" }}><span style={{ background:"rgba(20,70,40,0.55)", color:"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{r.normal}</span></td>
                    <td style={{ padding:"10px 14px" }}><span style={{ background:"rgba(100,20,20,0.55)", color:"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{r.abnormal}</span></td>
                    <td style={{ padding:"10px 14px", color:"#4A6B8A" }}>{r.patients}</td>
                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#2E4A5F" }}>${r.revenue.toLocaleString()}</td>
                    <td style={{ padding:"10px 14px", fontWeight:700, color:"rgba(20,70,40,0.55)" }}>98%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Staff activity table */}
        <div style={{ ...card, padding:0, overflow:"hidden" }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #C8DFF0" }}>
            <h2 style={{ color:"#2E4A5F", fontWeight:900 }}>Staff Activity Report</h2>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
              <thead><tr style={{ background:"#2E4A5F", color:"#fff" }}>
                {["Staff Member","Role","Tests Processed","Approved","Rejected","Avg TAT"].map(h=><th key={h} style={{ padding:"11px 14px", textAlign:"left", fontWeight:800, fontSize:12 }}>{h.toUpperCase()}</th>)}
              </tr></thead>
              <tbody>
                {STAFF.map((s,i)=>(
                  <tr key={s.name} style={{ background:i%2===0?  "rgba(30,50,75,0.45)":  "rgba(30,50,75,0.35)", borderBottom:"1px solid #C8DFF0" }}>
                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#2E4A5F" }}>{s.name}</td>
                    <td style={{ padding:"10px 14px" }}><span style={{ background:"rgba(46,74,95,0.40)", color:"#2E4A5F", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{s.role}</span></td>
                    <td style={{ padding:"10px 14px", color:"#4A6B8A" }}>{s.tests}</td>
                    <td style={{ padding:"10px 14px" }}><span style={{ background:"rgba(20,70,40,0.55)", color:"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{s.approved}</span></td>
                    <td style={{ padding:"10px 14px" }}><span style={{ background:"rgba(100,20,20,0.55)", color:"#fff", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:800 }}>{s.rejected}</span></td>
                    <td style={{ padding:"10px 14px", fontWeight:700, color:"#2E4A5F" }}>{s.avgTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal isOpen={showExport} onClose={()=>setShowExport(false)} title="Export Report" size="sm">
        <form onSubmit={handleExport} style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div><label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>Report Type</label>
            <select style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={activeReport} onChange={e=>setActiveReport(e.target.value)}>
              {REPORT_TYPES.map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
          <div><label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>Export Format</label>
            <select style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={exportFormat} onChange={e=>setExportFormat(e.target.value)}>
              <option>PDF</option><option>Excel</option><option>CSV</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>From</label>
              <input type="date" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={dateRange.from} onChange={e=>setDateRange(d=>({...d,from:e.target.value}))} /></div>
            <div><label style={{ display:"block", fontWeight:700, color:"#2E4A5F", fontSize:13, marginBottom:6 }}>To</label>
              <input type="date" style={{ ...inp, width:"100%", boxSizing:"border-box" }} value={dateRange.to} onChange={e=>setDateRange(d=>({...d,to:e.target.value}))} /></div>
          </div>
          <div style={{ display:"flex", gap:10 }}>
            <button type="button" style={{ ...btnS, flex:1 }} onClick={()=>setShowExport(false)} disabled={submitting}>Cancel</button>
            <button type="submit" style={{ ...btnP, flex:1 }} disabled={submitting}>{submitting?"Exporting...":"Export"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
