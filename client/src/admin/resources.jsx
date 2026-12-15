import SimpleCrud from './SimpleCrud.jsx'

export function AdminCategories() {
  return (
    <SimpleCrud
      title="Catégories"
      itemName="Catégorie"
      endpoint="/admin/categories"
      fields={[
        { name: 'name', label: 'Nom', required: true, maxLength: 80 },
        { name: 'position', label: 'Ordre d’affichage', type: 'number', default: 0 },
      ]}
      columns={[
        { key: 'name', label: 'Nom' },
        { key: 'slug', label: 'Identifiant URL' },
        { key: 'position', label: 'Ordre' },
      ]}
    />
  )
}

export function AdminLabels() {
  return (
    <SimpleCrud
      title="Labels"
      itemName="Label"
      endpoint="/admin/labels"
      fields={[
        { name: 'name', label: 'Nom', required: true, maxLength: 60, hint: 'Ex. : React, Figma, MySQL…' },
        { name: 'color', label: 'Couleur', type: 'color', default: '#7c8cff' },
      ]}
      columns={[
        {
          key: 'name',
          label: 'Nom',
          render: (item) => (
            <>
              <span className="swatch" style={{ background: item.color }} />
              {item.name}
            </>
          ),
        },
        { key: 'color', label: 'Couleur' },
      ]}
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
        { name: 'name', label: 'Nom', required: true, maxLength: 80 },
        { name: 'group', label: 'Groupe', maxLength: 60, default: 'Général', hint: 'Ex. : Front-end, Back-end, Outils' },
        { name: 'level', label: 'Niveau (0 à 100)', type: 'number', min: 0, max: 100, default: 50 },
        { name: 'position', label: 'Ordre d’affichage', type: 'number', default: 0 },
      ]}
      columns={[
        { key: 'name', label: 'Nom' },
        { key: 'group', label: 'Groupe' },
        { key: 'level', label: 'Niveau', render: (item) => `${item.level} %` },
        { key: 'position', label: 'Ordre' },
      ]}
    />
  )
}
