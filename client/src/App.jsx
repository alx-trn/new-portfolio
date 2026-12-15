import { BrowserRouter, Outlet, Route, Routes } from 'react-router'
import AdminActivities from './admin/AdminActivities.jsx'
import AdminImages from './admin/AdminImages.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import AdminMessages from './admin/AdminMessages.jsx'
import AdminProfile from './admin/AdminProfile.jsx'
import AdminProjects from './admin/AdminProjects.jsx'
import Dashboard from './admin/Dashboard.jsx'
import Login from './admin/Login.jsx'
import ProjectForm from './admin/ProjectForm.jsx'
import { AdminCategories, AdminLabels, AdminSkills } from './admin/resources.jsx'
import PublicLayout from './components/PublicLayout.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Contact from './pages/Contact.jsx'
import Cv from './pages/Cv.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import Projects from './pages/Projects.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="projets" element={<Projects />} />
            <Route path="projets/:id" element={<ProjectDetail />} />
            <Route path="cv" element={<Cv />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* La session n'est vérifiée que dans l'espace d'administration. */}
          <Route
            element={
              <AuthProvider>
                <Outlet />
              </AuthProvider>
            }
          >
            <Route path="admin/connexion" element={<Login />} />
            <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="projets" element={<AdminProjects />} />
            <Route path="projets/nouveau" element={<ProjectForm />} />
            <Route path="projets/:id" element={<ProjectForm key="edit" />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="labels" element={<AdminLabels />} />
            <Route path="competences" element={<AdminSkills />} />
            <Route path="images" element={<AdminImages />} />
            <Route path="activites" element={<AdminActivities />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="profil" element={<AdminProfile />} />
            </Route>
          </Route>
        </Routes>
    </BrowserRouter>
  )
}
