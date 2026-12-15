export default function Tag({ label }) {
  return (
    <li className="tag" style={{ '--tag-color': label.color }}>
      {label.name}
    </li>
  )
}
