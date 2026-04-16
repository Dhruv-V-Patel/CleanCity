import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import About from './pages/AboutUs.jsx';
import Home from './pages/Home.jsx';
import Contact from './pages/Contact.jsx';
import Blog from './pages/Blog.jsx';
import RegComplaint from './pages/RegComplaint.jsx';
import Instruction from './pages/Instruction.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Profile from './pages/Profile.jsx';
import ComplaintTracking from './pages/ComplaintTracking.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminComplaints from './pages/AdminComplaints.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import StaffUsers from './pages/StaffUsers.jsx';
import RegisterOfficials from './pages/RegisterOfficials.jsx';
import ManageComplaintByStaff from './pages/ManageComplaintByStaff.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import StaffDashboard from './pages/StaffDashboard.jsx';
import {createBrowserRouter, RouterProvider} from 'react-router-dom'

function App() {
  const router = createBrowserRouter([
    { path: '/', element: <> <Navbar /><Home /> <Footer /> </> },
    { path: '/About', element: <> <Navbar /><About /> <Footer /> </> },
    { path: '/Contact', element: <> <Navbar /><Contact /> <Footer /> </> },
    { path: '/Blog', element: <> <Navbar /><Blog /> <Footer /> </> },
    { path: '/RegComplaint', element: <> <Navbar /><RegComplaint /> <Footer /> </> },
    { path: '/ComplaintTracking', element: <> <Navbar /><ComplaintTracking /> <Footer /> </> },
    { path: '/InstructiontoComplaint', element: <> <Navbar /> <Instruction /> <Footer /> </> },
    { path: '/Login', element: <> <Navbar /> <Login /></> },
    { path: '/Signup', element: <> <Navbar /> <Signup /></> },
    { path: '/Profile', element: <> <Navbar /> <Profile /> <Footer /> </> },
    { path: '/Admin', element: <AdminDashboard /> },
    { path: '/MunicipalStaff', element: <StaffDashboard /> },
    { path: '/Admin/Complaints', element: <AdminComplaints /> },
    { path: '/Admin/Users', element: <AdminUsers /> },
    { path: '/Staff/Users', element: <StaffUsers /> },
    { path: '/Admin/RegisterOfficials', element: <RegisterOfficials /> },
    { path: '/ManageComplaints', element: <ManageComplaintByStaff /> },
    { path: '/ForgotPassword', element: <> <Navbar /> <ForgotPassword /> </> },
    { path: '/ResetPassword', element: <> <Navbar /> <ResetPassword /> </> },
  ])
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
