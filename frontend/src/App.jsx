import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:8000";

function getTodaysDate() {
  return new Date().toISOString().split('T')[0];
}

export default function App() {
  const [contracts, setContracts] = useState([]);
  const [form, setForm] = useState({ title: "", counterparty: "", status: "Draft", end_date: getTodaysDate() });
  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");
  const [errors, setErrors] = useState({ title: "" });

  const validateInput = (title, counterparty) => {
    const t = (title || "").trim();
    const c = (counterparty || "").trim();
    if (!t && !c) return "Title and Counterparty are required";
    if (!t) return "Title is required";
    if (!c) return "Counterparty is required";
    if (t.length < 3 || c.length < 3 || t.length > 200 || c.length > 200)
      return "Title and counterparty must be between 3-200 characters";
    return "";
  };

  const load = async () => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (q) params.q = q;
    const res = await axios.get(`${API}/contracts`, { params });
    setContracts(res.data);
  };

  useEffect(() => { load(); }, [statusFilter, q]);

  const submit = async (e) => {
    e.preventDefault();
    const inputError = validateInput(form.title, form.counterparty);
    setErrors({ ...errors, title: inputError });
    if (inputError) return;
    const res = await axios.post(`${API}/contracts`, form);
    setForm({ title: "", counterparty: "", status: "Draft" });
    load();
  };

  const downloadCSV = () => {
    const headers = ["ID", "Title", "Counterparty", "Status", "End Date"];
    const rows = contracts.map(c => [c.id, c.title, c.counterparty, c.status, c.end_date]);

    let csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + rows.map(r => r.map(field => String(field)).join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");

    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "contracts.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const setStatus = async (id, status) => {
    if (status === 'Delete') {
      const res = await axios.delete(`${API}/contracts/${id}`, { status });
    } else {
      await axios.patch(`${API}/contracts/${id}`, { status });
    }
    load();
  };

  return (
    <div style={{ maxWidth: 900, margin: "2rem auto", fontFamily: "system-ui" }}>
      <h1>Contract Mini-Manager</h1>

      <section style={{ margin: "1rem 0", padding: "1rem", border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>Create Contract</h2>
        <form onSubmit={submit} style={{ display: "grid", gap: 8, gridTemplateColumns: "3fr 3fr 1fr 1fr 1fr auto" }}>
          <input placeholder="Title*" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Counterparty*" value={form.counterparty}
            onChange={(e) => setForm({ ...form, counterparty: e.target.value })} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
          </select>
          <p style={{ textAlign: "right", margin: "0px", fontSize: "14px" }}>End Date</p>
          <input type="date" value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            min="2025-01-01"
            max="2100-12-31" />

          <button type="submit">Add</button>
        </form>
        {<p id="inputValidationMessage" style={{ color: "red" }}>{errors.title}</p>}
      </section>


      <section style={{ margin: "1rem 0", display: "flex", gap: 8, alignItems: "center" }}>
        <strong>Tools:</strong>
        <button onClick={downloadCSV}>Export Table to CSV</button>
      </section >

      <section style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <strong>Filter:</strong>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All</option>
          <option value="Draft">Draft</option>
          <option value="Active">Active</option>
          <option value="Expired">Expired</option>
          <option value="Unarchived">All unarchived</option>
          <option value="Archived">Archived</option>
        </select>
        <input placeholder="Search title or counterparty…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1 }} />
      </section>

      <table width="100%" cellPadding="8" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8f8f8" }}>
            <th align="left">ID</th>
            <th align="left">Title</th>
            <th align="left">Counterparty</th>
            <th align="left">Status</th>
            <th align="left">End Date</th>
            <th align="left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {contracts.map(c => (
            <tr key={c.id} style={{ borderTop: "1px solid #eee" }}>
              <td>{c.id}</td>
              <td>{c.title}</td>
              <td>{c.counterparty}</td>
              <td>{c.status}</td>
              <td>{c.end_date}</td>
              <td>
                <button onClick={() => setStatus(c.id, "Active")}>Set Active</button>{" "}
                <button onClick={() => setStatus(c.id, "Expired")}>Set Expired</button>{" "}
                <button onClick={() => setStatus(c.id, "Archived")}>Archive</button>{" "}
                <button onClick={() => setStatus(c.id, "Delete")}>Delete</button>
              </td>
            </tr>
          ))}
          {contracts.length === 0 && (
            <tr><td colSpan="4" style={{ color: "#666" }}>No contracts found.</td></tr>
          )}
        </tbody>
      </table>


    </div >
  );
}
