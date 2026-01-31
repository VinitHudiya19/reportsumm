export default function Modal({
  title,
  onClose,
  children
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000
    }}>
      <div style={{
        background: "var(--card)",
        padding: "20px",
        borderRadius: "10px",
        width: "500px",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "10px"
        }}>
          <h3>{title}</h3>
          <button onClick={onClose}>✕</button>
        </div>

        {children}
      </div>
    </div>
  );
}
