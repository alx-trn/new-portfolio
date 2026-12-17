import SimpleCrud from './SimpleCrud.jsx'

export function AdminCategories() {
  return (
    <SimpleCrud
      title="Catégories"
      itemName="Catégorie"
      endpoint="/admin/categories"
      fields={[{ name: 'name', label: 'Nom', required: true, maxLength: 100, hint: 'Ex. : Web, Mobile, Design' }]}
      columns={[{ key: 'name', label: 'Nom' }]}
    />
  )
}

export function AdminLabels() {
  return (
    <SimpleCrud
      title="Labels"
      itemName="Label"
      endpoint="/admin/labels"
      fields={[{ name: 'name', label: 'Nom', required: true, maxLength: 100, hint: 'Ex. : Application web, API REST, Responsive…' }]}
      columns={[{ key: 'name', label: 'Nom' }]}
    />
  )
}

export function AdminSkills() {
  return (
    <SimpleCrud
      title="Compétences"
      itemName="Compétence"
      endpoint="/admin/skills"
      fields={[
        { name: 'name', label: 'Nom', required: true, maxLength: 100 },
        { name: 'level', label: 'Niveau', optional: true, maxLength: 50, hint: 'Ex. : Notions, Intermédiaire, Avancé' },
      ]}
      columns={[
        { key: 'name', label: 'Nom' },
        { key: 'level', label: 'Niveau', render: (item) => item.level || '—' },
      ]}
    />
  )
}
