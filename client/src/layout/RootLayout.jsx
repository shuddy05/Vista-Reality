import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../Components/Navbar";
import ScrollToTop from "../utils/ScrollToTop";
import Footer from "../Pages/Footer";

const RootLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <div key={pathname} className="flex-1 animate-fade-in">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

export default RootLayout;
