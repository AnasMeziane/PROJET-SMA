import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80"
          alt="Farm landscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/80 via-primary-950/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight font-serif">
            Smart farming for a greener tomorrow
          </h1>
          <p className="mt-6 text-lg text-gray-300 leading-relaxed max-w-lg">
            Experience the power of AI-driven agriculture. Predict crop yields,
            detect plant diseases, and connect with buyers through our smart
            platform.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-primary-900 bg-white rounded-full hover:bg-gray-100 transition-colors"
            >
              Explore Our Solutions
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white border-2 border-white/30 rounded-full hover:bg-white/10 transition-colors"
            >
              Get Free Consultation
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="flex gap-2">
          <div className="w-8 h-1 rounded-full bg-white/80" />
          <div className="w-8 h-1 rounded-full bg-white/30" />
          <div className="w-8 h-1 rounded-full bg-white/30" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
