import { getOwner, listCategories, listSkills, toPublicProfile } from './utilisateur.js'
import { getProject, getSiblings, listProjects } from './projects.js'

export async function portfolioPayload() {
  const [owner, skills, categories, projects] = await Promise.all([
    getOwner(),
    listSkills(),
    listCategories(),
    listProjects(),
  ])
  return {
    profile: toPublicProfile(owner),
    skills,
    categories,
    latestProjects: projects.slice(0, 3),
    projectCount: projects.length,
  }
}

export async function projectsPayload() {
  const [projects, categories] = await Promise.all([listProjects(), listCategories()])
  return { projects, categories }
}

export async function projectPayload(id) {
  const project = await getProject(id)
  if (!project) return null
  return { project, ...(await getSiblings(id)) }
}
