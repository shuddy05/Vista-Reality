import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import HeroSection from "../Components/HeroSection";
import FeaturesProperties from "../Components/FeaturesProperties";
import HomeComponents from "../Components/HomeComponents";

const Home = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [hash]);

  return (
    <main>
      <HeroSection />
      <FeaturesProperties />
      <HomeComponents />
    </main>
  );
};

export default Home;
