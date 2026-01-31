import { useEffect, useState } from "react";
import { Search, Filter, Plus, Eye, Pencil } from "lucide-react";
import PatientDetails from "./PatientDetails";
import Login from "./Login";
import "./App.css";

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
  blood_group?: string;
  contact?: string;
  last_visit?: string;
}

interface User {
  role: "ADMIN" | "DOCTOR";
  username: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // 🔍 Search
  const [search, setSearch] = useState("");

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    String(p.id).includes(search)
  );

  const loadPatients = () => {
    fetch("http://localhost:8000/patients")
      .then(res => res.json())
      .then(data => {
        setPatients(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (user) loadPatients();
  }, [user]);

  const logout = () => {
    setUser(null);
    setSelectedPatient(null);
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div style={{ padding: "32px", maxWidth: "1100px", margin: "auto" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <h1>Doctor PMS</h1>
        <div>
          <strong>{user.username}</strong> ({user.role})
          <button onClick={logout} style={{ marginLeft: "12px" }}>
            Logout
          </button>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search by Name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="toolbar-actions">
          <button className="btn-outline">
            <Filter size={16} /> Filter
          </button>

          {user.role === "ADMIN" && (
            <button className="btn-primary">
              <Plus size={16} /> Add Patient
            </button>
          )}
        </div>
      </div>

      {/* TABLE */}
      {loading && <p>Loading patients...</p>}

      {!loading && (
        <div className="table-card">
          <table className="patient-table">
            <thead>
              <tr>
                <th>PATIENT ID</th>
                <th>NAME</th>
                <th>AGE / GENDER</th>
                <th>BLOOD GROUP</th>
                <th>CONTACT</th>
                <th>LAST VISIT</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map(p => (
                <tr
                  key={p.id}
                  className={selectedPatient?.id === p.id ? "active-row" : ""}
                  onClick={() => setSelectedPatient(p)}
                >
                  <td className="pid">P-{p.id}</td>
                  <td className="name">{p.name}</td>
                  <td>{p.age} / {p.gender}</td>
                  <td>
                    <span className="blood">{p.blood_group ?? "O+"}</span>
                  </td>
                  <td>{p.contact ?? "+91 XXXXX XXXXX"}</td>
                  <td>{p.last_visit ?? "—"}</td>
                  <td className="actions">
                    {user.role === "ADMIN" && (
                      <button className="icon-btn">
                        <Pencil size={16} /> Edit
                      </button>
                    )}
                    <button className="icon-btn">
                      <Eye size={16} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PATIENT DETAILS */}
      {selectedPatient && (
        <PatientDetails patient={selectedPatient} user={user} />
      )}
    </div>
  );
}

export default App;
