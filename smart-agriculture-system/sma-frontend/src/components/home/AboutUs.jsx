import React from "react";
import { Link } from "react-router-dom";

const AboutUs = () => {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left - Images & Stats */}
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-6">
              About Us
            </p>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&q=80"
                alt="Smart farming"
                className="rounded-2xl w-full h-80 object-cover"
              />
              <div className="absolute -bottom-4 -right-4 bg-primary-800 text-white rounded-xl p-4 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🌱</span>
                  <span className="text-xs font-medium">CO₂ Reduced</span>
                </div>
              </div>
            </div>
            <div className="flex gap-12 mt-10">
              <div>
                <p className="text-3xl font-bold text-primary-800">193k+</p>
                <p className="text-sm text-gray-500 mt-1">
                  Customers satisfaction in 2024
                </p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary-800">90%</p>
                <p className="text-sm text-gray-500 mt-1">
                  Customer satisfaction
                </p>
              </div>
            </div>
          </div>

          {/* Right - Text */}
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-900 font-serif leading-tight">
              We're shaping the future of farming with smart and eco-friendly
              technology.
            </h2>
            <p className="mt-6 text-gray-600 leading-relaxed">
              Precision farming, also known as precision agriculture, involves
              the use of technology to optimize crop production by precisely
              managing inputs such as water, fertilizers, and pesticides.
            </p>
            <div className="mt-8 flex items-center gap-6">
              <Link
                to="/register"
                className="px-6 py-3 text-sm font-semibold text-white bg-primary-800 rounded-full hover:bg-primary-900 transition-colors"
              >
                About Us
              </Link>
              <img
                src="https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c10?w=200&q=80"
                alt="Farmer"
                className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
