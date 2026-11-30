// Simple sidebar used by all three dashboards
// items = [{ id: "overview", label: "Overview" }, ...]
function Sidebar({ title, items, active, onChange }) {
  return (
    <aside className="sidebar">
      <h3>{title}</h3>
      {items.map((item) => (
        <button
          key={item.id}
          className={active === item.id ? "side-item active" : "side-item"}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </aside>
  );
}

export default Sidebar;
