import React from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Scan,
  ShoppingCart,
  Newspaper,
  TrendingUp,
  Leaf,
} from "lucide-react";

const services = [
  {
    icon: Brain,
    title: "Crop Yield Prediction",
    description:
      "AI-powered predictions to help you plan and maximize your agricultural output.",
    link: "/dashboard/predictions",
  },
  {
    icon: Scan,
    title: "Disease Detection",
    description:
      "Upload plant images and get instant AI diagnosis with treatment recommendations.",
    link: "/dashboard/diseases",
  },
  {
    icon: ShoppingCart,
    title: "Agricultural Products",
    description:
      "Organic vegetables, fruits, and grains directly from farmers to your table.",
    link: "/marketplace",
  },
  {
    icon: TrendingUp,
    title: "Consulting Advisory",
    description:
      "Expert advice for maximizing yield and sustainability of your farming operations.",
    link: "/register",
  },
  {
    icon: Newspaper,
    title: "Agricultural News",
    description:
      "Stay updated with the latest trends, tips, and insights in modern agriculture.",
    link: "/news",
  },
  {
    icon: Leaf,
    title: "Eco-Friendly Solutions",
    description:
      "Sustainable farming practices that protect the environment and boost productivity.",
    link: "/register",
  },
];

const Services = () => {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-900 font-serif">
            Our Services
          </h2>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            We Are Dedicated To Sustainable Farming, Innovative Technology, And
            Empowering Local Farmers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, i) => (
            <Link
              key={i}
              to={service.link}
              className="group bg-cream-50 rounded-2xl p-8 hover:bg-primary-800 transition-all duration-300 border border-cream-200 hover:border-primary-800"
            >
              <div className="w-14 h-14 rounded-xl bg-primary-100 group-hover:bg-white/20 flex items-center justify-center mb-5 transition-colors">
                <service.icon className="h-7 w-7 text-primary-800 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-primary-900 group-hover:text-white transition-colors mb-2">
                {service.title}
              </h3>
              <p className="text-sm text-gray-600 group-hover:text-gray-300 transition-colors leading-relaxed">
                {service.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
