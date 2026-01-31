import { useState } from "react";
import Card from "./components/Card";
import PrescriptionsTab from "./PrescriptionsTab";
import ReportsTab from "./ReportsTab";

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
}

interface User {
  role: "ADMIN" | "DOCTOR";
  username: string;
}

interface Props {
  patient: Patient;
  user: User;
}

type Tab = "OVERVIEW" | "PRESCRIPTIONS" | "REPORTS";

export default function PatientDetails({ patient, user }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("OVERVIEW");

  // Overview state
  const [name, setName] = useState(patient.name);
  const [age, setAge] = useState(patient.age);
  const [gender, setGender] = useState(patient.gender);

  const canEditOverview = user.role === "ADMIN";

  const saveProfile = () => {
    fetch(`http://localhost:8000/patients/${patient.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, age, gender })
    }).then(() => {
      alert("Patient profile updated successfully");
    });
  };

  return (
    <Card>
      <h2>Patient Profile</h2>

      {/* ---------- TABS ---------- */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <TabButton
          label="Overview"
          active={activeTab === "OVERVIEW"}
          onClick={() => setActiveTab("OVERVIEW")}
        />
        <TabButton
          label="Prescriptions"
          active={activeTab === "PRESCRIPTIONS"}
          onClick={() => setActiveTab("PRESCRIPTIONS")}
        />
        <TabButton
          label="Reports"
          active={activeTab === "REPORTS"}
          onClick={() => setActiveTab("REPORTS")}
        />
      </div>

      {/* ---------- OVERVIEW ---------- */}
      {activeTab === "OVERVIEW" && (
        <div>
          <h4>Basic Information</h4>

          <label>Name</label><br />
          <input
            value={name}
            disabled={!canEditOverview}
            onChange={e => setName(e.target.value)}
          /><br /><br />

          <label>Age</label><br />
          <input
            type="number"
            value={age}
            disabled={!canEditOverview}
            onChange={e => setAge(Number(e.target.value))}
          /><br /><br />

          <label>Gender</label><br />
          <input
            value={gender}
            disabled={!canEditOverview}
            onChange={e => setGender(e.target.value)}
          /><br /><br />

          {canEditOverview && (
            <button onClick={saveProfile}>
              Save Changes (Admin only)
            </button>
          )}

          {!canEditOverview && (
            <p style={{ color: "var(--muted)" }}>
              Only admin can edit patient basic details
            </p>
          )}
        </div>
      )}

      {/* ---------- PRESCRIPTIONS ---------- */}
      {activeTab === "PRESCRIPTIONS" && (
        <PrescriptionsTab
          patientId={patient.id}
          user={user}
        />
      )}

      {/* ---------- REPORTS ---------- */}
      {activeTab === "REPORTS" && (
        <ReportsTab
          patientId={patient.id}
          user={user}
        />
      )}
    </Card>
  );
}

/* ---------- TAB BUTTON ---------- */
function TabButton({
  label,
  active,
  onClick
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "8px 16px",
        border: "1px solid var(--border)",
        background: active ? "var(--primary)" : "var(--card)",
        color: active ? "white" : "var(--text)",
        cursor: "pointer",
        borderRadius: "6px"
      }}
    >
      {label}
    </button>
  );
}
