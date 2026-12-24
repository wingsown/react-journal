import "./index.css"
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom"
import Header from "./components/Header"
import Footer from "./components/Footer"
import List from "./components/List"
import Home from "./components/Home"
import Journal from "./components/Journal"
import Photos from "./components/Photos"
import Archives from "./components/Archives"
import Country from "./components/Country"
import Region from "./components/Region"
import CountryRoute from "./components/CountryRoute"

function PhotosRoute() {
  const location = useLocation()

  const isPhotosRoute = /^\/(photos|film)(-\d{4})?$/.test(location.pathname)

  return isPhotosRoute ? <Photos /> : <Navigate to="/" replace />
}

function AppLayout() {
  const location = useLocation()
  const isPhotosPage = /^\/(photos|film)(-\d{4})?$/.test(location.pathname)

  return (
    <>
      <Header />
      <div className={isPhotosPage ? "main" : "main container"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/archives" element={<Archives />} />
          <Route path="/archives/:year" element={<List />} />
          <Route path="/archives/blogs/:id" element={<Journal />} />
          <Route path="/archives/:year/blogs/:id" element={<Journal />} />

          <Route path="/country" element={<Country />} />
          <Route path="/country/:country" element={<CountryRoute />} /> 
          <Route path="/country/:country/region/:region" element={<List />} />

          <Route path="/blogs/:id" element={<Journal />} />

          <Route path="/photos" element={<Photos />} />
          <Route path="/film" element={<Photos />} />
          
           <Route path="*" element={<PhotosRoute />} />
          
        </Routes>
      </div>
      <Footer />
    </>
  )
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  )
}

export default App
