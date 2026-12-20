export const Field = ({ label, children }) => (
  <label>
    {label}
    {children}
  </label>
);

export const Msg = ({ m }) => (m ? <div className={"msg " + m.t} role="status">{m.s}</div> : null);

export const Empty = ({ cols, text }) => (
  <tr>
    <td colSpan={cols} className="empty">{text}</td>
  </tr>
);

export const Stat = ({ label, value }) => (
  <div className="stat">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);
