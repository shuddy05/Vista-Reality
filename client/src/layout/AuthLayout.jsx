import { Outlet, useLocation } from "react-router-dom";
import ScrollToTop from "../utils/ScrollToTop";

const AuthLayout = () => {
  const { pathname } = useLocation();

  return (
    <>
      <ScrollToTop />
      <div key={pathname} className="animate-fade-in">
        <Outlet />
      </div>
    </>
  );
};

export default AuthLayout;
