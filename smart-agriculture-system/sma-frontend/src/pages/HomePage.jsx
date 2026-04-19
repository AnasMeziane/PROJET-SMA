import React from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/home/Hero";
import Solutions from "../components/home/Solutions";
import Testimonials from "../components/home/Testimonials";
import AboutUs from "../components/home/AboutUs";
import Achievements from "../components/home/Achievements";
import Services from "../components/home/Services";
import LatestInsights from "../components/home/LatestInsights";

const HomePage = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Solutions />
      <Testimonials />
      <AboutUs />
      <Achievements />
      <Services />
      <LatestInsights />
      <Footer />
    </div>
  );
};

export default HomePage;
